// >>> rust-anything: modrinth-rs is on. `rust-anything disable ../rust/modrinth-rs` removes this block.
// @ts-ignore
const __rustAnything_modrinth_rs = ((p) => p && p.env.RUST_ANYTHING_MODE !== 'old' && p.env.RUST_ANYTHING_UNIT_MODRINTH !== 'original' && (() => { try { const m = p.getBuiltinModule('node:module'); const at = p.getBuiltinModule('node:path').join(import.meta.dirname, "../rust/modrinth-rs/index.cjs"); return m.createRequire(at)(at) } catch (e) { if (p.env.RUST_ANYTHING_MODE === 'new') throw e } })())(globalThis.process)
// @ts-ignore
if (__rustAnything_modrinth_rs) { normalizeSearchHit = __rustAnything_modrinth_rs.normalizeSearchHit; markdownToPlain = __rustAnything_modrinth_rs.markdownToPlain; normalizeProject = __rustAnything_modrinth_rs.normalizeProject; primaryFile = __rustAnything_modrinth_rs.primaryFile; normalizeVersion = __rustAnything_modrinth_rs.normalizeVersion; isVersionCompatible = __rustAnything_modrinth_rs.isVersionCompatible; listCompatibleVersions = __rustAnything_modrinth_rs.listCompatibleVersions; pickLatestCompatible = __rustAnything_modrinth_rs.pickLatestCompatible; buildSearchFacets = __rustAnything_modrinth_rs.buildSearchFacets; buildVersionFilters = __rustAnything_modrinth_rs.buildVersionFilters }
// <<< rust-anything: modrinth-rs
/** Modrinth API client and compatibility helpers used by both UI and agent operations. */

import { MODRINTH_BASE, USER_AGENT, KIND_META } from './constants.js';
import { PclBoxError } from './errors.js';

const RETRYABLE_STATUS = new Set([408, 425, 429, 500, 502, 503, 504]);
const SORT_VALUES = new Set(['relevance', 'downloads', 'follows', 'newest', 'updated']);

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new PclBoxError('ABORTED', '操作已取消。', { status: 499 }));
      return;
    }
    const timer = setTimeout(() => {
      cleanup();
      resolve();
    }, ms);
    const onAbort = () => {
      cleanup();
      reject(new PclBoxError('ABORTED', '操作已取消。', { status: 499 }));
    };
    const cleanup = () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function linkedSignal(signal, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('timeout')), timeoutMs);
  const onAbort = () => controller.abort(signal.reason);
  if (signal) {
    if (signal.aborted) controller.abort(signal.reason);
    else signal.addEventListener('abort', onAbort, { once: true });
  }
  return {
    signal: controller.signal,
    cleanup() {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
    },
  };
}

/** Thin Modrinth v2 client with timeout, retry, and structured failures. */
export class ModrinthClient {
  /**
   * @param {{ fetchImpl?: typeof fetch, baseUrl?: string, userAgent?: string, timeoutMs?: number,
   *   retries?: number, retryBaseMs?: number }} [options]
   */
  constructor(options = {}) {
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch;
    this.baseUrl = (options.baseUrl ?? MODRINTH_BASE).replace(/\/+$/u, '');
    this.userAgent = options.userAgent ?? USER_AGENT;
    this.timeoutMs = options.timeoutMs ?? 20000;
    this.retries = options.retries ?? 2;
    this.retryBaseMs = options.retryBaseMs ?? 500;
  }

  async request(path, options = {}) {
    const { method = 'GET', query, body, signal, timeoutMs = this.timeoutMs, retries = this.retries } = options;
    const url = new URL(`${this.baseUrl}${path}`);
    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value === undefined || value === null) continue;
        url.searchParams.set(key, Array.isArray(value) || typeof value === 'object' ? JSON.stringify(value) : String(value));
      }
    }
    let lastError;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      const linked = linkedSignal(signal, timeoutMs);
      let response;
      let responseBody;
      try {
        response = await this.fetchImpl(url, {
          method,
          headers: {
            Accept: 'application/json',
            'User-Agent': this.userAgent,
            ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
          },
          body: body === undefined ? undefined : JSON.stringify(body),
          signal: linked.signal,
        });
        if (response.ok) {
          try {
            return await response.json();
          } catch {
            throw new PclBoxError('BAD_UPSTREAM_RESPONSE', 'Modrinth 返回了无法解析的数据。', { status: 502 });
          }
        }
        let detail = '';
        try {
          const parsed = await response.json();
          detail = typeof parsed?.detail === 'string' ? parsed.detail : typeof parsed?.description === 'string' ? parsed.description : '';
        } catch {
          // A non-JSON error page adds no detail; status and endpoint remain enough to diagnose it.
        }
        if (response.status === 404) {
          lastError = new PclBoxError('NOT_FOUND', '在 Modrinth 上找不到这个项目、版本或文件。', { status: 404 });
        } else if (response.status === 429) {
          lastError = new PclBoxError('RATE_LIMITED', 'Modrinth 请求过于频繁，请稍后再试。', {
            status: 429,
            details: { retryAfter: response.headers.get('Retry-After') ?? null },
          });
        } else {
          lastError = new PclBoxError(
            'UPSTREAM_ERROR',
            `Modrinth 请求失败（HTTP ${response.status}）${detail ? `：${detail}` : ''}`,
            { status: 502, details: { upstreamStatus: response.status } },
          );
        }
        if (!RETRYABLE_STATUS.has(response.status)) throw lastError;
        if (attempt === retries) break;
        const retryAfter = Number(response.headers.get('Retry-After'));
        const delay = Number.isFinite(retryAfter) && retryAfter >= 0
          ? Math.min(retryAfter * 1000, 10000)
          : this.retryBaseMs * 2 ** attempt;
        await sleep(delay, signal);
      } catch (error) {
        if (error instanceof PclBoxError) {
          if (error.code !== 'RATE_LIMITED' && error.code !== 'UPSTREAM_ERROR' && error.code !== 'BAD_UPSTREAM_RESPONSE') throw error;
          lastError = error;
        } else if (signal?.aborted) {
          throw new PclBoxError('ABORTED', '操作已取消。', { status: 499 });
        } else {
          lastError = new PclBoxError('NETWORK_ERROR', '无法连接 Modrinth，请检查网络后重试。', {
            status: 502,
            details: { cause: error instanceof Error ? error.message : String(error) },
          });
        }
        if (attempt === retries) break;
        await sleep(this.retryBaseMs * 2 ** attempt, signal);
      } finally {
        linked.cleanup();
      }
    }
    throw lastError ?? new PclBoxError('UPSTREAM_ERROR', 'Modrinth 请求失败。', { status: 502 });
  }

  search({ query = '', facets, index = 0, limit = 18, sort = 'relevance' }, signal) {
    return this.request('/search', {
      signal,
      query: {
        query,
        facets: facets ?? undefined,
        offset: index,
        limit,
        index: SORT_VALUES.has(sort) ? sort : 'relevance',
      },
    });
  }

  getProject(id, signal) {
    return this.request(`/project/${encodeURIComponent(id)}`, { signal });
  }

  getProjects(ids, signal) {
    if (!ids?.length) return Promise.resolve([]);
    return this.request('/projects', { signal, query: { ids } });
  }

  getProjectVersions(id, filters = {}, signal) {
    return this.request(`/project/${encodeURIComponent(id)}/version`, {
      signal,
      query: {
        loaders: filters.loaders?.length ? filters.loaders : undefined,
        game_versions: filters.gameVersions?.length ? filters.gameVersions : undefined,
      },
    });
  }

  getVersion(id, signal) {
    return this.request(`/version/${encodeURIComponent(id)}`, { signal });
  }

  getVersions(ids, signal) {
    if (!ids?.length) return Promise.resolve([]);
    return this.request('/versions', { signal, query: { ids } });
  }

  getVersionByHash(hash, algorithm = 'sha1', signal) {
    return this.request(`/version_file/${encodeURIComponent(hash)}`, { signal, query: { algorithm } });
  }

  getVersionsByHashes(hashes, algorithm = 'sha1', signal) {
    if (!hashes?.length) return Promise.resolve({});
    return this.request('/version_files', { method: 'POST', body: { hashes, algorithm }, signal });
  }

  /** Batch-checks latest versions for up to 100 file hashes in a single Modrinth API call. */
  getLatestVersionsByHashes(hashes, options = {}, signal) {
    if (!hashes?.length) return Promise.resolve({});
    const { algorithm = 'sha1', loaders = [], gameVersions = [] } = options ?? {};
    return this.request('/version_files/update', {
      method: 'POST',
      retries: 0,
      body: {
        hashes,
        algorithm,
        loaders: Array.isArray(loaders) ? loaders : [],
        game_versions: Array.isArray(gameVersions) ? gameVersions : [],
      },
      signal,
    });
  }
}

/** Reduces a search hit to the fields the web UI uses. */
export function normalizeSearchHit(hit) {
  return {
    id: hit.project_id,
    slug: hit.slug,
    title: hit.title,
    description: hit.description,
    author: hit.author,
    categories: hit.display_categories ?? hit.categories ?? [],
    downloads: hit.downloads ?? 0,
    follows: hit.follows ?? 0,
    iconUrl: hit.icon_url ?? null,
    dateModified: hit.date_modified ?? null,
    latestVersion: hit.latest_version ?? null,
    color: typeof hit.color === 'number' ? hit.color : null,
    projectType: hit.project_type ?? null,
    source: hit.source_id ?? 'modrinth',
    sourceLabel: hit.source_label ?? 'Modrinth',
    sourceVia: hit.source_via ?? null,
  };
}

/** Turns the common Markdown used in project bodies into clean text for a plain-text preview. */
export function markdownToPlain(markdown) {
  return String(markdown)
    .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/gu, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/gu, '')
    .replace(/\[\]\([^)]*\)/gu, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/gu, '$1')
    .replace(/<[^>]+>/gu, '')
    .replace(/```[^\n]*\n?/gu, '')
    .replace(/`([^`]+)`/gu, '$1')
    .replace(/\*\*([^*\n]+)\*\*/gu, '$1')
    .replace(/__([^_\n]+)__/gu, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gmu, '')
    .replace(/^\s*>\s?/gmu, '')
    .replace(/^\s*[-*_]{3,}\s*$/gmu, '')
    .replace(/\n{3,}/gu, '\n\n')
    .trim();
}

/** Reduces a project response to the fields the web UI uses. */
export function normalizeProject(project) {
  return {
    id: project.id,
    slug: project.slug,
    title: project.title,
    description: project.description ?? '',
    body: typeof project.body === 'string' ? markdownToPlain(project.body).slice(0, 7000) : '',
    projectType: project.project_type,
    categories: project.display_categories ?? project.categories ?? [],
    downloads: project.downloads ?? 0,
    followers: project.followers ?? project.follows ?? 0,
    iconUrl: project.icon_url ?? null,
    gallery: Array.isArray(project.gallery)
      ? project.gallery
        .map((image) => (typeof image === 'string' ? image : image?.url))
        .filter((url) => typeof url === 'string' && url)
        .slice(0, 8)
      : [],
    publishedAt: project.published ?? null,
    updatedAt: project.updated ?? null,
    license: project.license?.id ?? project.license?.name ?? null,
    clientSide: project.client_side ?? null,
    serverSide: project.server_side ?? null,
    webpageUrl: project.webpage_url ?? `https://modrinth.com/${project.project_type}/${project.slug}`,
    sourceUrl: project.source_url ?? null,
    issuesUrl: project.issues_url ?? null,
    wikiUrl: project.wiki_url ?? null,
    source: project.source_id ?? 'modrinth',
    sourceLabel: project.source_label ?? 'Modrinth',
    sourceVia: project.source_via ?? null,
    allowModDistribution: project.allow_mod_distribution ?? true,
  };
}

/** Picks the downloadable file Modrinth marks as primary. */
export function primaryFile(version) {
  const files = Array.isArray(version?.files) ? version.files : [];
  return files.find((file) => file.primary && file.url) ?? files.find((file) => file.url) ?? null;
}

/** Reduces a version response to fields safe for the browser. */
export function normalizeVersion(version) {
  return {
    id: version.id,
    projectId: version.project_id,
    name: version.name,
    versionNumber: version.version_number,
    versionType: version.version_type,
    gameVersions: version.game_versions ?? [],
    loaders: version.loaders ?? [],
    datePublished: version.date_published ?? null,
    downloads: version.downloads ?? 0,
    changelog: typeof version.changelog === 'string' ? version.changelog.slice(0, 800) : '',
    dependencies: (version.dependencies ?? []).map((dep) => ({
      projectId: dep.project_id ?? null,
      versionId: dep.version_id ?? null,
      dependencyType: dep.dependency_type,
    })),
    files: (version.files ?? []).map((file) => ({
      filename: file.filename,
      primary: Boolean(file.primary),
      size: file.size ?? null,
      sha1: file.hashes?.sha1 ?? null,
      sha512: file.hashes?.sha512 ?? null,
    })),
  };
}

/** Returns true when a version is compatible with the selected Minecraft instance. */
export function isVersionCompatible(version, target, kind) {
  if (!version || !target?.valid) return false;
  if (!version.game_versions?.includes(target.minecraftVersion)) return false;
  if (kind === 'mod' || kind === 'modpack') {
    if (!target.loader || target.loader === 'vanilla') return false;
    if (!version.loaders?.includes(target.loader)) return false;
  }
  if (kind === 'shader' && target.shaderLoaders?.length) {
    const declared = (version.loaders ?? []).filter((loader) => ['iris', 'optifine', 'canvas', 'vanilla'].includes(String(loader).toLowerCase()));
    if (declared.length > 0 && !declared.some((loader) => target.shaderLoaders.includes(loader))) return false;
  }
  return Boolean(primaryFile(version));
}

/** Lists compatible versions ordered newest-first while respecting the release/pre-release channel. */
export function listCompatibleVersions(versions, target, kind, { allowBeta = false, preferBeta = false } = {}) {
  const byPublishedDesc = (left, right) => (Date.parse(right.date_published ?? '') || 0) - (Date.parse(left.date_published ?? '') || 0);
  const compatible = (versions ?? []).filter((version) => isVersionCompatible(version, target, kind));
  const stable = compatible.filter((version) => version.version_type === 'release').sort(byPublishedDesc);
  const prerelease = compatible.filter((version) => version.version_type !== 'release').sort(byPublishedDesc);
  if (preferBeta) return [...prerelease, ...stable];
  if (allowBeta) return [...compatible].sort(byPublishedDesc);
  return stable;
}

/** Selects the newest compatible version; preferBeta prefers the newest pre-release over stable. */
export function pickLatestCompatible(versions, target, kind, options = {}) {
  return listCompatibleVersions(versions, target, kind, options)[0] ?? null;
}

/** Builds search facets aligned with the target's game version and loader. */
export function buildSearchFacets(kind, target) {
  const meta = KIND_META[kind];
  if (!meta?.projectType) return null;
  const facets = [[`project_type:${meta.projectType}`]];
  if (target?.valid) {
    if (target.minecraftVersion) facets.push([`versions:${target.minecraftVersion}`]);
    if ((kind === 'mod' || kind === 'modpack') && target.loader && target.loader !== 'vanilla') {
      facets.push([`categories:${target.loader}`]);
    }
    if (kind === 'shader' && target.shaderLoaders?.length) {
      facets.push(target.shaderLoaders.map((loader) => `categories:${loader}`));
    }
    if (kind === 'resourcepack') {
      facets.push(['categories:minecraft']);
    }
  }
  return JSON.stringify(facets);
}

/** Builds version-list filters aligned with the target. */
export function buildVersionFilters(kind, target) {
  if (!target?.valid) return {};
  const filters = { gameVersions: target.minecraftVersion ? [target.minecraftVersion] : [] };
  if (kind === 'mod' || kind === 'modpack') {
    filters.loaders = target.loader && target.loader !== 'vanilla' ? [target.loader] : [];
  } else if (kind === 'shader' && target.shaderLoaders?.length) {
    filters.loaders = [...target.shaderLoaders];
  }
  return filters;
}

export { SORT_VALUES };
