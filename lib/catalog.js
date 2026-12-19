/** Multi-source catalog: Modrinth plus CurseForge through the official API or the MCIM mirror. */

import {
  CURSEFORGE_API,
  CURSEFORGE_CLASS_IDS,
  CURSEFORGE_KIND_BY_CLASS,
  CURSEFORGE_LOADER_TYPES,
  CURSEFORGE_SOURCE_KINDS,
  KIND_META,
  MCIM_BASE,
  USER_AGENT,
} from './constants.js';
import { ModrinthClient, buildSearchFacets, normalizeSearchHit } from './modrinth.js';
import { PclBoxError } from './errors.js';

const MC_VERSION_RE = /^(?:\d+\.\d+(?:\.\d+)?(?:-(?:pre|rc|snapshot)\d*)?|\d{2}w\d{2}[a-z])$/i;
const CF_LOADER_NAME = Object.freeze({
  fabric: 'fabric',
  forge: 'forge',
  neoforge: 'neoforge',
  quilt: 'quilt',
  iris: 'iris',
  optifine: 'optifine',
  canvas: 'canvas',
  vanilla: 'vanilla',
});
const CF_SORT_FIELDS = Object.freeze({ relevance: 2, downloads: 6, follows: 2, newest: 3, updated: 3 });
const CF_STATS_TTL_MS = 5 * 60 * 1000;

/**
 * CurseForge uses "favorites" for the count shown next to a project. Search
 * results expose it as favoriteCount while the project endpoint may only
 * carry thumbsUpCount (often 0 on MCIM), which caused detail numbers to
 * collapse to zero. Prefer the favorite count and fall back to thumbs-up.
 */
function cfFavoriteCount(item) {
  const favorite = Number(item?.favoriteCount);
  const thumbs = Number(item?.thumbsUpCount);
  if (Number.isFinite(favorite) && favorite > 0) return favorite;
  if (Number.isFinite(thumbs) && thumbs > 0) return thumbs;
  if (Number.isFinite(favorite)) return favorite;
  if (Number.isFinite(thumbs)) return thumbs;
  return 0;
}

/** True when the value contains CJK characters. */
export function containsCjk(text) {
  return /[\u3400-\u9fff\uf900-\ufaff]/u.test(String(text ?? ''));
}

/** Splits a cross-source project or version reference into source and local id. */
export function splitRef(ref) {
  const value = String(ref ?? '');
  if (value.startsWith('curseforge:')) return { source: 'curseforge', local: value.slice('curseforge:'.length) };
  if (value.startsWith('modrinth:')) return { source: 'modrinth', local: value.slice('modrinth:'.length) };
  return { source: 'modrinth', local: value };
}

/** The stable cross-source reference for a project. */
export function projectKey(source, localId) {
  return source === 'modrinth' ? String(localId) : `${source}:${localId}`;
}

function htmlToPlain(html) {
  return String(html ?? '')
    .replace(/<br\s*\/?>/giu, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/giu, '\n')
    .replace(/<li[^>]*>/giu, '• ')
    .replace(/<[^>]+>/gu, '')
    .replace(/&nbsp;/giu, ' ')
    .replace(/&amp;/giu, '&')
    .replace(/&lt;/giu, '<')
    .replace(/&gt;/giu, '>')
    .replace(/&quot;/giu, '"')
    .replace(/&#39;/giu, "'")
    .replace(/\n{3,}/gu, '\n\n')
    .trim();
}

function parseCfLoaders(gameVersions) {
  const mcVersions = [];
  const loaders = [];
  for (const raw of gameVersions ?? []) {
    const value = String(raw);
    const lower = value.toLowerCase();
    if (CF_LOADER_NAME[lower]) loaders.push(CF_LOADER_NAME[lower]);
    else if (MC_VERSION_RE.test(value)) mcVersions.push(value);
  }
  return { mcVersions, loaders };
}

function versionTypeFromRelease(releaseType) {
  if (releaseType === 2) return 'beta';
  if (releaseType === 3) return 'alpha';
  return 'release';
}

function cfDependencyType(relationType) {
  if (relationType === 3) return 'required';
  if (relationType === 2) return 'optional';
  if (relationType === 5) return 'incompatible';
  return 'embedded';
}

/** Modrinth adapter with the shared provider surface. */
export class ModrinthSource {
  constructor({ client } = {}) {
    this.id = 'modrinth';
    this.label = 'Modrinth';
    this.kinds = ['mod', 'shader', 'resourcepack', 'modpack'];
    this.client = client ?? new ModrinthClient();
  }

  supports(kind) {
    return this.kinds.includes(kind);
  }

  async search({ kind, query, target, offset, limit, sort, signal }) {
    const facets = buildSearchFacets(kind, target);
    const result = await this.client.search({ query, facets, index: offset, limit: Math.min(limit + 6, 30), sort }, signal);
    const hits = (result.hits ?? [])
      .filter((hit) => hit.project_type === KIND_META[kind].projectType)
      .slice(0, limit)
      .map((hit) => normalizeSearchHit(hit));
    return { hits, total_hits: result.total_hits ?? hits.length };
  }

  async getProject(ref, signal) {
    const { local } = splitRef(ref);
    const raw = await this.client.getProject(local, signal);
    return { ...raw, source_id: 'modrinth', source_label: 'Modrinth' };
  }

  async getProjectVersions(ref, filters, signal) {
    const { local } = splitRef(ref);
    return this.client.getProjectVersions(local, filters, signal);
  }

  async getVersion(ref, signal) {
    const { local } = splitRef(ref);
    return this.client.getVersion(local, signal);
  }

  async getProjects(refs, signal) {
    if (!refs.length) return [];
    const locals = refs.map((ref) => splitRef(ref).local);
    return this.client.getProjects(locals, signal);
  }

  async getVersionsByHashes(hashes, algorithm, signal) {
    return this.client.getVersionsByHashes(hashes, algorithm, signal);
  }

  async getLatestVersionsByHashes(hashes, options, signal) {
    if (typeof this.client.getLatestVersionsByHashes !== 'function') return {};
    return this.client.getLatestVersionsByHashes(hashes, options, signal);
  }
}

/** CurseForge adapter supporting the official API (user key) and the keyless MCIM mirror. */
export class CurseForgeSource {
  /**
   * @param {{ fetchImpl?: typeof fetch, mode?: 'mcim'|'official', apiKey?: string|null,
   *   userAgent?: string, timeoutMs?: number, retries?: number }} [options]
   */
  constructor(options = {}) {
    this.id = 'curseforge';
    this.label = 'CurseForge';
    this.kinds = [...CURSEFORGE_SOURCE_KINDS];
    this.mode = options.mode === 'official' ? 'official' : 'mcim';
    this.apiKey = this.mode === 'official' ? (options.apiKey ?? null) : null;
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch;
    this.userAgent = options.userAgent ?? USER_AGENT;
    this.timeoutMs = options.timeoutMs ?? 60000;
    this.retries = options.retries ?? 2;
    this.baseUrl = this.mode === 'official' ? CURSEFORGE_API : `${MCIM_BASE}/curseforge/v1`;
    this.sourceVia = this.mode === 'mcim' ? 'MCIM' : null;
    this.statsCache = new Map();
  }

  _rememberStats(item) {
    if (!item?.id) return;
    this.statsCache.set(projectKey('curseforge', item.id), {
      followers: cfFavoriteCount(item),
      downloads: Number(item.downloadCount) || 0,
      at: Date.now(),
    });
    if (this.statsCache.size > 200) this.statsCache.delete(this.statsCache.keys().next().value);
  }

  /**
   * Merges the authoritative favorite/download counts from the search endpoint
   * into a project detail. Results are cached briefly to avoid extra calls.
   */
  async enrichProjectStats(project, signal) {
    if (!project?.id) return project;
    const cached = this.statsCache.get(project.id);
    const now = Date.now();
    if (cached && now - cached.at < CF_STATS_TTL_MS) {
      return { ...project, followers: cached.followers, downloads: cached.downloads || project.downloads };
    }
    try {
      const kind = project.projectType === 'modpack' ? 'modpack'
        : project.projectType === 'shader' ? 'shader'
          : project.projectType === 'resourcepack' ? 'resourcepack' : 'mod';
      const classId = CURSEFORGE_CLASS_IDS[kind];
      if (!classId) return project;
      // The MCIM mirror supports CurseForge's `slug` filter, which returns the
      // exact project (unlike full-text title search, which can miss it).
      const queries = [];
      if (project.slug) queries.push({ gameId: 432, classId, slug: project.slug, pageSize: 20 });
      queries.push({ gameId: 432, classId, searchFilter: project.title, pageSize: 20 });
      let item = null;
      for (const query of queries) {
        const result = await this._request('/mods/search', { query, signal, retries: 0 });
        item = (result.data ?? []).find((entry) => projectKey('curseforge', entry.id) === project.id) ?? null;
        if (item) break;
      }
      if (!item) return project;
      this._rememberStats(item);
      return {
        ...project,
        followers: cfFavoriteCount(item),
        downloads: Number(item.downloadCount) || project.downloads,
      };
    } catch {
      // Search enrichment is best-effort; detail still returns the project.
      return project;
    }
  }

  supports(kind) {
    return this.kinds.includes(kind);
  }

  async _request(path, options = {}) {
    const { query, method = 'GET', body, signal, timeoutMs = this.timeoutMs, retries = this.retries } = options;
    const url = new URL(`${this.baseUrl}${path}`);
    for (const [key, value] of Object.entries(query ?? {})) {
      if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
    }
    const waitBackoff = (ms) => new Promise((resolvePromise, rejectPromise) => {
      if (signal?.aborted) {
        rejectPromise(new PclBoxError('ABORTED', '操作已取消。', { status: 499 }));
        return;
      }
      const onBackoffAbort = () => {
        clearTimeout(backoffTimer);
        rejectPromise(new PclBoxError('ABORTED', '操作已取消。', { status: 499 }));
      };
      const backoffTimer = setTimeout(() => {
        signal?.removeEventListener('abort', onBackoffAbort);
        resolvePromise();
      }, ms);
      backoffTimer.unref?.();
      signal?.addEventListener('abort', onBackoffAbort, { once: true });
    });
    let lastError;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(new Error('timeout')), timeoutMs);
      timer.unref?.();
      const onAbort = () => controller.abort(signal.reason);
      if (signal) {
        if (signal.aborted) controller.abort(signal.reason);
        else signal.addEventListener('abort', onAbort, { once: true });
      }
      try {
        const response = await this.fetchImpl(url, {
          method,
          headers: {
            Accept: 'application/json',
            'User-Agent': this.userAgent,
            ...(this.apiKey ? { 'x-api-key': this.apiKey } : {}),
            ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
          },
          body: body === undefined ? undefined : JSON.stringify(body),
          signal: controller.signal,
        });
        if (response.ok) {
          try {
            return await response.json();
          } catch {
            throw new PclBoxError('BAD_UPSTREAM_RESPONSE', 'CurseForge 返回了无法解析的数据。', { status: 502 });
          }
        }
        await response.body?.cancel?.().catch(() => {});
        if (response.status === 404) throw new PclBoxError('NOT_FOUND', '在 CurseForge 上找不到这个项目或版本。', { status: 404 });
        if (response.status === 403) throw new PclBoxError('CF_FORBIDDEN', 'CurseForge 拒绝了请求；请检查 API Key 或镜像访问规则。', { status: 502 });
        const message = `CurseForge 请求失败（HTTP ${response.status}）。`;
        if (![408, 425, 429, 500, 502, 503, 504].includes(response.status)) {
          throw new PclBoxError('UPSTREAM_ERROR', message, { status: 502, details: { upstreamStatus: response.status } });
        }
        lastError = new PclBoxError('UPSTREAM_ERROR', message, { status: 502, details: { upstreamStatus: response.status } });
      } catch (error) {
        if (error instanceof PclBoxError && !['UPSTREAM_ERROR', 'BAD_UPSTREAM_RESPONSE'].includes(error.code)) throw error;
        if (signal?.aborted) throw new PclBoxError('ABORTED', '操作已取消。', { status: 499 });
        lastError = error instanceof PclBoxError
          ? error
          : new PclBoxError('NETWORK_ERROR', '无法连接 CurseForge 数据源，请检查网络后重试。', {
            status: 502,
            details: { cause: error instanceof Error ? error.message : String(error) },
          });
        if (attempt === retries) break;
        await waitBackoff(500 * (attempt + 1));
        continue;
      } finally {
        clearTimeout(timer);
        signal?.removeEventListener('abort', onAbort);
      }
      if (attempt < retries) await waitBackoff(650 * (attempt + 1));
    }
    throw lastError ?? new PclBoxError('UPSTREAM_ERROR', 'CurseForge 请求失败。', { status: 502 });
  }

  _rewriteDownloadUrl(url) {
    if (!url) return null;
    if (this.mode !== 'mcim') return url;
    try {
      const parsed = new URL(url);
      if (parsed.hostname === 'edge.forgecdn.net') return `${MCIM_BASE}${parsed.pathname}${parsed.search}`;
      return parsed.toString();
    } catch {
      return null;
    }
  }

  _mapHit(item, kind) {
    return {
      id: projectKey('curseforge', item.id),
      slug: item.slug ?? `curseforge-${item.id}`,
      title: item.name,
      description: item.summary ?? '',
      author: item.authors?.[0]?.name ?? '',
      categories: (item.categories ?? []).map((category) => String(category.slug ?? category.name ?? '').toLowerCase()).filter(Boolean),
      downloads: item.downloadCount ?? 0,
      follows: cfFavoriteCount(item),
      iconUrl: item.logo?.thumbnailUrl ?? item.logo?.url ?? null,
      dateModified: item.dateModified ?? null,
      latestVersion: null,
      color: null,
      projectType: kind ?? CURSEFORGE_KIND_BY_CLASS[item.classId] ?? null,
      source: 'curseforge',
      sourceLabel: 'CurseForge',
      sourceVia: this.sourceVia,
    };
  }

  _mapProject(item) {
    const kind = CURSEFORGE_KIND_BY_CLASS[item.classId] ?? 'mod';
    const website = item.links?.websiteUrl ?? `https://www.curseforge.com/minecraft/${kind === 'modpack' ? 'modpacks' : kind === 'resourcepack' ? 'texture-packs' : kind === 'shader' ? 'shaders' : 'mc-mods'}/${item.slug ?? item.id}`;
    return {
      id: projectKey('curseforge', item.id),
      slug: item.slug ?? `curseforge-${item.id}`,
      title: item.name,
      description: item.summary ?? '',
      body: htmlToPlain(item.description ?? ''),
      project_type: kind,
      categories: (item.categories ?? []).map((category) => String(category.slug ?? category.name ?? '').toLowerCase()).filter(Boolean),
      display_categories: (item.categories ?? []).map((category) => String(category.name ?? category.slug ?? '').toLowerCase()).filter(Boolean),
      downloads: item.downloadCount ?? 0,
      followers: cfFavoriteCount(item),
      icon_url: item.logo?.thumbnailUrl ?? item.logo?.url ?? null,
      gallery: (item.screenshots ?? []).map((shot) => shot.url).filter(Boolean).slice(0, 8),
      license: null,
      published: item.dateCreated ?? null,
      updated: item.dateModified ?? null,
      client_side: 'unknown',
      server_side: 'unknown',
      webpage_url: website,
      source_url: item.links?.sourceUrl ?? null,
      issues_url: item.links?.issuesUrl ?? null,
      wiki_url: item.links?.wikiUrl || null,
      source_id: 'curseforge',
      source_label: 'CurseForge',
      source_via: this.sourceVia,
      allow_mod_distribution: item.allowModDistribution ?? true,
    };
  }

  _mapFile(file, modId) {
    const { mcVersions, loaders } = parseCfLoaders(file.gameVersions);
    const sha1 = file.hashes?.find((hash) => hash.algo === 1)?.value?.toLowerCase() ?? null;
    const downloadUrl = this._rewriteDownloadUrl(file.downloadUrl);
    return {
      id: `curseforge:${modId}:${file.id}`,
      project_id: projectKey('curseforge', modId),
      name: file.displayName ?? file.fileName,
      version_number: file.displayName ?? file.fileName,
      version_type: versionTypeFromRelease(file.releaseType),
      game_versions: mcVersions,
      loaders,
      date_published: file.fileDate ?? null,
      downloads: file.downloadCount ?? 0,
      changelog: typeof file.changelog === 'string' ? file.changelog : '',
      dependencies: (file.dependencies ?? []).map((dependency) => ({
        project_id: dependency.modId ? projectKey('curseforge', dependency.modId) : null,
        version_id: null,
        dependency_type: cfDependencyType(dependency.relationType),
      })),
      files: [{
        id: file.id,
        filename: file.fileName,
        url: downloadUrl ?? '',
        primary: true,
        size: file.fileLength ?? null,
        hashes: { sha1, sha512: null },
      }],
      source: 'curseforge',
      sourceVia: this.sourceVia,
    };
  }

  async search({ kind, query, target, offset, limit, sort, signal }) {
    const classId = CURSEFORGE_CLASS_IDS[kind];
    if (!classId) return { hits: [], total_hits: 0 };
    const queryParams = {
      gameId: 432,
      classId,
      searchFilter: query || undefined,
      gameVersion: target?.valid && kind !== 'world' ? target.minecraftVersion : undefined,
      index: offset,
      pageSize: Math.min(Math.max(limit, 1), 50),
      sortField: CF_SORT_FIELDS[sort] ?? CF_SORT_FIELDS.relevance,
      sortOrder: 'desc',
    };
    if ((kind === 'mod' || kind === 'modpack') && target?.loader && CURSEFORGE_LOADER_TYPES[target.loader]) {
      queryParams.modLoaderType = CURSEFORGE_LOADER_TYPES[target.loader];
    }
    const result = await this._request('/mods/search', { query: queryParams, signal });
    const items = (result.data ?? []).filter((item) => item.classId === classId);
    for (const item of items) this._rememberStats(item);
    const hits = items.map((item) => this._mapHit(item, kind));
    return { hits, total_hits: result.pagination?.totalCount ?? hits.length };
  }

  async getProject(ref, signal) {
    const { local } = splitRef(ref);
    const result = await this._request(`/mods/${encodeURIComponent(local)}`, { signal });
    if (!result?.data) throw new PclBoxError('NOT_FOUND', '在 CurseForge 上找不到这个项目。', { status: 404 });
    return this._mapProject(result.data);
  }

  async getProjectVersions(ref, filters = {}, signal) {
    const { local } = splitRef(ref);
    const modId = local.split(':')[0];
    const queryParams = { index: 0, pageSize: 50 };
    if (filters.gameVersions?.length === 1) queryParams.gameVersion = filters.gameVersions[0];
    const loader = (filters.loaders ?? []).find((item) => CURSEFORGE_LOADER_TYPES[item]);
    if (loader) queryParams.modLoaderType = CURSEFORGE_LOADER_TYPES[loader];
    const files = [];
    for (let page = 0; page < 2; page += 1) {
      queryParams.index = page * 50;
      const result = await this._request(`/mods/${encodeURIComponent(modId)}/files`, { query: queryParams, signal });
      files.push(...(result.data ?? []));
      if ((result.data ?? []).length < 50) break;
    }
    const versions = files.map((file) => this._mapFile(file, modId));
    versions.sort((left, right) => (Date.parse(right.date_published ?? '') || 0) - (Date.parse(left.date_published ?? '') || 0));
    return versions;
  }

  async getVersion(ref, signal) {
    const { local } = splitRef(ref);
    const [modId, fileId] = local.split(':');
    if (!modId || !fileId) throw new PclBoxError('NOT_FOUND', 'CurseForge 版本 ID 无效。', { status: 404 });
    const result = await this._request(`/mods/${encodeURIComponent(modId)}/files/${encodeURIComponent(fileId)}`, { signal });
    if (!result?.data) throw new PclBoxError('NOT_FOUND', '在 CurseForge 上找不到这个版本。', { status: 404 });
    return this._mapFile(result.data, modId);
  }

  async getProjects(refs, signal) {
    if (!refs?.length) return [];
    const results = new Array(refs.length).fill(null);
    let cursor = 0;
    const workers = Array.from({ length: Math.min(6, refs.length) }, async () => {
      while (cursor < refs.length) {
        const index = cursor;
        cursor += 1;
        const { local } = splitRef(refs[index]);
        const result = await this._request(`/mods/${encodeURIComponent(local.split(':')[0])}`, { signal });
        if (result?.data) results[index] = this._mapProject(result.data);
      }
    });
    await Promise.all(workers);
    return results.filter(Boolean);
  }

  async getVersionsByHashes() {
    return {};
  }
}

/** Routes calls to the correct source and merges search results without duplicates. */
export class Catalog {
  constructor(options = {}) {
    const fetchImpl = options.fetchImpl ?? globalThis.fetch;
    const modrinthClient = options.modrinth ?? new ModrinthClient({ fetchImpl, userAgent: options.userAgent });
    this.modrinth = new ModrinthSource({ client: modrinthClient });
    let cfConfig = options.curseForge;
    if (cfConfig === undefined) {
      const key = options.env?.CURSEFORGE_API_KEY?.trim();
      if (key) cfConfig = { mode: 'official', apiKey: key };
      else cfConfig = null;
    }
    this.curseforge = cfConfig && cfConfig !== false
      ? new CurseForgeSource({ fetchImpl, ...cfConfig, userAgent: options.userAgent })
      : null;
    this.providers = [this.modrinth, ...(this.curseforge ? [this.curseforge] : [])];
  }

  sourceInfo() {
    return [
      { id: 'modrinth', label: 'Modrinth', enabled: true, mode: 'official', via: null, kinds: [...this.modrinth.kinds] },
      {
        id: 'curseforge',
        label: 'CurseForge',
        enabled: Boolean(this.curseforge),
        mode: this.curseforge?.mode ?? null,
        via: this.curseforge?.sourceVia ?? null,
        kinds: this.curseforge ? [...this.curseforge.kinds] : [],
      },
    ];
  }

  _route(ref) {
    const { source } = splitRef(ref);
    const provider = source === 'curseforge' ? this.curseforge : this.modrinth;
    if (!provider) throw new PclBoxError('SOURCE_UNAVAILABLE', '这个资源来自未启用的下载源。', { status: 400 });
    return provider;
  }

  async search(params, signal) {
    const { kind, query = '', target = null, offset = 0, limit = 18, sort = 'relevance', sources } = params;
    const available = this.providers.filter((provider) => provider.supports(kind));
    const selected = sources?.length ? available.filter((provider) => sources.includes(provider.id)) : available;
    if (selected.length === 0) {
      throw new PclBoxError('NO_SOURCE', '当前资源类型没有启用的下载源。可以在设置中启用或切换来源。', { status: 400 });
    }
    const settled = await Promise.allSettled(selected.map((provider) => provider.search({ kind, query, target, offset, limit, sort, signal })));
    const lists = [];
    const sourceErrors = [];
    for (let index = 0; index < settled.length; index += 1) {
      const item = settled[index];
      if (item.status === 'fulfilled') lists.push(item.value);
      else sourceErrors.push({ source: selected[index].id, code: item.reason?.code ?? 'UPSTREAM_ERROR', message: item.reason?.message ?? String(item.reason) });
    }
    if (lists.length === 0) {
      const first = settled.find((item) => item.status === 'rejected')?.reason;
      if (first instanceof PclBoxError) throw first;
      throw new PclBoxError('UPSTREAM_ERROR', sourceErrors[0]?.message ?? '所有下载源都请求失败。', { status: 502 });
    }
    const seen = new Map();
    const merged = [];
    const maxHits = Math.max(0, ...lists.map((list) => list.hits.length));
    for (let index = 0; index < maxHits; index += 1) {
      for (const list of lists) {
        const hit = list.hits[index];
        if (!hit) continue;
        const compactKey = String(hit.slug || hit.title || hit.id).toLowerCase().replace(/[^a-z0-9]/g, '');
        const dedupeKey = compactKey || String(hit.id);
        const existing = seen.get(dedupeKey);
        const sourceEntry = { id: hit.source, label: hit.sourceLabel, via: hit.sourceVia ?? null };
        if (existing) {
          if (!existing.sources.some((entry) => entry.id === sourceEntry.id)) existing.sources.push(sourceEntry);
          continue;
        }
        const entry = { ...hit, sources: [sourceEntry] };
        seen.set(dedupeKey, entry);
        merged.push(entry);
      }
    }
    return {
      hits: merged.slice(0, limit),
      total_hits: lists.reduce((sum, list) => sum + (list.total_hits ?? list.hits.length), 0),
      sourceErrors,
      sourcesUsed: selected.map((provider) => provider.id),
    };
  }

  getProject(ref, signal) {
    return this._route(ref).getProject(ref, signal);
  }

  /**
   * Enriches a normalized project with source-specific stats so the detail
   * view matches search-card numbers scale-for-scale. Currently CurseForge
   * details need favorite counts fetched from search.
   */
  async enrichProjectStats(project, signal) {
    if (!project || project.source !== 'curseforge' || !this.curseforge?.enrichProjectStats) return project;
    try {
      return await this.curseforge.enrichProjectStats(project, signal);
    } catch {
      return project;
    }
  }

  getProjectVersions(ref, filters, signal) {
    return this._route(ref).getProjectVersions(ref, filters, signal);
  }

  getVersion(ref, signal) {
    return this._route(ref).getVersion(ref, signal);
  }

  async getProjects(refs, signal) {
    const groups = new Map();
    for (const ref of refs) {
      const { source } = splitRef(ref);
      if (!groups.has(source)) groups.set(source, []);
      groups.get(source).push(ref);
    }
    const result = [];
    for (const [source, items] of groups) {
      const provider = source === 'curseforge' ? this.curseforge : this.modrinth;
      if (!provider) continue;
      result.push(...await provider.getProjects(items, signal));
    }
    return result;
  }

  getVersionsByHashes(hashes, algorithm, signal) {
    return this.modrinth.getVersionsByHashes(hashes, algorithm, signal);
  }

  async getLatestVersionsByHashes(hashes, options = {}, signal) {
    if (!hashes?.length) return {};
    const unique = [...new Set(hashes.map((hash) => String(hash ?? '').toLowerCase()).filter(Boolean))];
    if (unique.length === 0) return {};
    if (unique.length <= 100) {
      return this.modrinth.getLatestVersionsByHashes(unique, options, signal);
    }
    const chunks = [];
    for (let index = 0; index < unique.length; index += 100) {
      chunks.push(unique.slice(index, index + 100));
    }
    const merged = {};
    let cursor = 0;
    const workers = Array.from({ length: Math.min(4, chunks.length) }, async () => {
      while (cursor < chunks.length) {
        const chunk = chunks[cursor];
        cursor += 1;
        const part = await this.modrinth.getLatestVersionsByHashes(chunk, options, signal);
        if (part && typeof part === 'object') Object.assign(merged, part);
      }
    });
    await Promise.all(workers);
    return merged;
  }
}
