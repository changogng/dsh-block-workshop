// >>> rust-anything: github-releases-rs is on. `rust-anything disable ../rust/github-releases-rs` removes this block.
// @ts-ignore
const __rustAnything_github_releases_rs = ((p) => p && p.env.RUST_ANYTHING_MODE !== 'old' && p.env.RUST_ANYTHING_UNIT_GITHUB_RELEASES !== 'original' && (() => { try { const m = p.getBuiltinModule('node:module'); const at = p.getBuiltinModule('node:path').join(import.meta.dirname, "../rust/github-releases-rs/index.cjs"); return m.createRequire(at)(at) } catch (e) { if (p.env.RUST_ANYTHING_MODE === 'new') throw e } })())(globalThis.process)
// @ts-ignore
if (__rustAnything_github_releases_rs) { isAllowedGitHubHost = __rustAnything_github_releases_rs.isAllowedGitHubHost; matchAssetGlob = __rustAnything_github_releases_rs.matchAssetGlob; isEligibleModJarAsset = __rustAnything_github_releases_rs.isEligibleModJarAsset; extractVersionFromRelease = __rustAnything_github_releases_rs.extractVersionFromRelease; resolveAssetIntegrity = __rustAnything_github_releases_rs.resolveAssetIntegrity; matchCandidatesFromReleases = __rustAnything_github_releases_rs.matchCandidatesFromReleases; parseGitHubRepoUrl = __rustAnything_github_releases_rs.parseGitHubRepoUrl }
// <<< rust-anything: github-releases-rs
/**
 * Explicit GitHub Releases source for local mods + reliable JAR metadata hint discovery.
 *
 * Security & reliability invariants:
 * - No user-supplied regexes (ReDoS-proof bounded glob / prefix matching only).
 * - Hop-by-hop redirect allowlist covering github.com, objects.githubusercontent.com,
 *   and release-assets.githubusercontent.com (blocking non-HTTPS / private IPs).
 * - ETag caching + explicit GITHUB_RATE_LIMITED error on 403/429 (never masquerades as up-to-date).
 * - Prefers asset `digest` (SHA-256) or `.sha256`/`.sha1` sidecar; marks missing hashes
 *   explicitly as `unverified-upstream-hash` rather than conflating modId checks with integrity.
 */

import { PclBoxError } from './errors.js';
import { USER_AGENT } from './constants.js';
import { listZipEntries, readZipEntry } from './zip.js';

export const GITHUB_ALLOWED_HOSTS = Object.freeze([
  'github.com',
  'api.github.com',
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com',
]);

const MAX_GLOB_LENGTH = 128;
const MAX_GLOB_WILDCARDS = 8;
const MAX_REDIRECT_HOPS = 5;
const EXCLUDED_JAR_SUFFIXES = ['-sources.jar', '-dev.jar', '-javadoc.jar', '-api.jar'];

export function isAllowedGitHubHost(hostname) {
  const host = String(hostname ?? '').toLowerCase();
  return GITHUB_ALLOWED_HOSTS.includes(host);
}

export function validateGitHubUrl(rawUrl) {
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new PclBoxError('BAD_GITHUB_URL', 'GitHub 下载或接口地址无效。');
  }
  if (url.protocol !== 'https:') {
    throw new PclBoxError('UNTRUSTED_GITHUB_URL', 'GitHub 来源仅允许 HTTPS 地址。');
  }
  if (url.username || url.password) {
    throw new PclBoxError('UNTRUSTED_GITHUB_URL', 'GitHub 地址不能包含用户名或密码。');
  }
  if (url.port && url.port !== '443') {
    throw new PclBoxError('UNTRUSTED_GITHUB_URL', 'GitHub 地址不允许使用非标准端口。');
  }
  if (!isAllowedGitHubHost(url.hostname)) {
    throw new PclBoxError('UNTRUSTED_GITHUB_URL', `拒绝访问非受信任的 GitHub 主机：${url.hostname}`);
  }
  return url;
}

/**
 * Validates and normalizes a user-provided GitHub Release binding.
 * Uses bounded glob syntax (`*`, `?`) rather than raw regex to prevent ReDoS.
 */
export function validateGitHubBinding(binding) {
  const owner = String(binding?.owner ?? '').trim();
  const repo = String(binding?.repo ?? '').trim();
  const assetGlob = String(binding?.assetGlob ?? '*.jar').trim();
  const versionPrefix = String(binding?.versionPrefix ?? '').trim().slice(0, 40);
  if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/u.test(owner)) {
    throw new PclBoxError('INVALID_GITHUB_BINDING', 'GitHub 仓库所有者格式无效。');
  }
  if (!/^[a-zA-Z0-9._-]{1,100}$/u.test(repo) || repo === '.' || repo === '..') {
    throw new PclBoxError('INVALID_GITHUB_BINDING', 'GitHub 仓库名格式无效。');
  }
  if (!assetGlob || assetGlob.length > MAX_GLOB_LENGTH) {
    throw new PclBoxError('INVALID_GITHUB_BINDING', `资产匹配规则长度必须在 1 到 ${MAX_GLOB_LENGTH} 个字符之间。`);
  }
  const wildcardCount = (assetGlob.match(/[*?]/gu) ?? []).length;
  if (wildcardCount > MAX_GLOB_WILDCARDS) {
    throw new PclBoxError('INVALID_GITHUB_BINDING', `资产匹配规则最多允许 ${MAX_GLOB_WILDCARDS} 个通配符。`);
  }
  return {
    type: 'github-release',
    owner,
    repo,
    assetGlob,
    versionPrefix,
    includePrerelease: Boolean(binding?.includePrerelease),
  };
}

/**
 * Linear-time glob matcher supporting `*` and `?` (case-insensitive, zero backtracking ReDoS).
 */
export function matchAssetGlob(fileName, globPattern) {
  const text = String(fileName ?? '').toLowerCase();
  const pat = String(globPattern ?? '').toLowerCase();
  let ti = 0;
  let pi = 0;
  let starIdx = -1;
  let matchIdx = 0;
  while (ti < text.length) {
    if (pi < pat.length && (pat[pi] === '?' || pat[pi] === text[ti])) {
      ti += 1;
      pi += 1;
    } else if (pi < pat.length && pat[pi] === '*') {
      starIdx = pi;
      matchIdx = ti;
      pi += 1;
    } else if (starIdx !== -1) {
      pi = starIdx + 1;
      matchIdx += 1;
      ti = matchIdx;
    } else {
      return false;
    }
  }
  while (pi < pat.length && pat[pi] === '*') pi += 1;
  return pi === pat.length;
}

export function isEligibleModJarAsset(assetName) {
  const lower = String(assetName ?? '').toLowerCase();
  if (!lower.endsWith('.jar')) return false;
  return !EXCLUDED_JAR_SUFFIXES.some((suffix) => lower.endsWith(suffix));
}

export function extractVersionFromRelease(release, assetName, { versionPrefix = '' } = {}) {
  const rawTag = String(release?.tag_name ?? '').trim();
  let cleaned = rawTag;
  if (versionPrefix && cleaned.toLowerCase().startsWith(versionPrefix.toLowerCase())) {
    cleaned = cleaned.slice(versionPrefix.length);
  }
  cleaned = cleaned.replace(/^v(?=\d)/iu, '');
  const tagMatch = cleaned.match(/\d+(?:\.\d+){1,3}(?:-[a-zA-Z0-9._-]+)?/u);
  if (tagMatch) return tagMatch[0];
  const fileMatch = String(assetName ?? '').match(/\d+(?:\.\d+){1,3}(?:-[a-zA-Z0-9._-]+)?/u);
  return fileMatch ? fileMatch[0] : (rawTag || String(assetName ?? 'unknown'));
}

/**
 * Resolves integrity metadata for a release asset:
 * 1. Official GitHub `asset.digest` (e.g. `sha256:...`).
 * 2. Matching `.sha256` or `.sha1` sidecar asset in the same release (preferring SHA-256).
 * 3. Explicitly marks `unverified-upstream-hash` if neither exists.
 */
export function resolveAssetIntegrity(asset, allAssets = []) {
  const digest = String(asset?.digest ?? '').trim().toLowerCase();
  const sha256Digest = digest.match(/^sha256:([a-f0-9]{64})$/u);
  if (sha256Digest) {
    return {
      hashVerified: true,
      integrityStatus: 'github-digest',
      algorithm: 'sha256',
      expectedHash: sha256Digest[1],
      sidecarUrl: null,
    };
  }
  const sha1Digest = digest.match(/^sha1:([a-f0-9]{40})$/u);
  if (sha1Digest) {
    return {
      hashVerified: true,
      integrityStatus: 'github-digest',
      algorithm: 'sha1',
      expectedHash: sha1Digest[1],
      sidecarUrl: null,
    };
  }
  const baseName = String(asset?.name ?? '').toLowerCase();
  const sha256Sidecar = allAssets.find((item) => {
    const n = String(item?.name ?? '').toLowerCase();
    return n === `${baseName}.sha256` || n === `${baseName}.sha256sum`;
  });
  if (sha256Sidecar?.browser_download_url) {
    return {
      hashVerified: false,
      integrityStatus: 'sidecar-sha256',
      algorithm: 'sha256',
      expectedHash: null,
      sidecarUrl: sha256Sidecar.browser_download_url,
    };
  }
  const sha1Sidecar = allAssets.find((item) => {
    const n = String(item?.name ?? '').toLowerCase();
    return n === `${baseName}.sha1` || n === `${baseName}.sha1sum`;
  });
  if (sha1Sidecar?.browser_download_url) {
    return {
      hashVerified: false,
      integrityStatus: 'sidecar-sha1',
      algorithm: 'sha1',
      expectedHash: null,
      sidecarUrl: sha1Sidecar.browser_download_url,
    };
  }
  return {
    hashVerified: false,
    integrityStatus: 'unverified-upstream-hash',
    algorithm: null,
    expectedHash: null,
    sidecarUrl: null,
  };
}

/**
 * Performs a GET request while validating EVERY redirect hop against the GitHub host allowlist.
 */
function stripSensitiveHeaders(headers) {
  const cleaned = {};
  for (const [key, value] of Object.entries(headers ?? {})) {
    const lower = key.toLowerCase();
    if (lower === 'authorization' || lower === 'cookie') continue;
    cleaned[key] = value;
  }
  return cleaned;
}

function linkTimeoutSignal(externalSignal, timeoutMs) {
  if (!timeoutMs || timeoutMs <= 0) {
    return { signal: externalSignal, cleanup() {} };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('timeout')), timeoutMs);
  if (timer?.unref) timer.unref();
  const onAbort = () => controller.abort(externalSignal.reason);
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort(externalSignal.reason);
    else externalSignal.addEventListener('abort', onAbort, { once: true });
  }
  return {
    signal: controller.signal,
    cleanup() {
      clearTimeout(timer);
      externalSignal?.removeEventListener('abort', onAbort);
    },
  };
}

export async function fetchGitHubValidated(fetchImpl, rawUrl, { headers = {}, signal } = {}) {
  let currentUrl = validateGitHubUrl(rawUrl);
  let activeHeaders = { ...headers };
  for (let hop = 0; hop <= MAX_REDIRECT_HOPS; hop += 1) {
    const response = await fetchImpl(currentUrl.toString(), {
      method: 'GET',
      redirect: 'manual',
      headers: { 'User-Agent': USER_AGENT, ...activeHeaders },
      signal,
    });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      response.body?.cancel?.().catch(() => {});
      const location = response.headers?.get?.('location');
      if (!location) {
        throw new PclBoxError('BAD_REDIRECT', 'GitHub 重定向响应缺少 Location 头。', { status: 502 });
      }
      let nextUrl;
      try {
        nextUrl = new URL(location, currentUrl);
      } catch {
        throw new PclBoxError('BAD_REDIRECT', 'GitHub 重定向地址无效。', { status: 502 });
      }
      const validatedNext = validateGitHubUrl(nextUrl.toString());
      // Never leak Authorization / Cookie tokens across origins (e.g. github.com -> S3/CDN presigned URLs).
      if (validatedNext.origin !== currentUrl.origin) {
        activeHeaders = stripSensitiveHeaders(activeHeaders);
      }
      currentUrl = validatedNext;
      continue;
    }
    return { response, finalUrl: currentUrl.toString() };
  }
  throw new PclBoxError('TOO_MANY_REDIRECTS', 'GitHub 下载重定向次数超过安全上限。', { status: 502 });
}

/**
 * GitHub Releases API client with ETag caching and explicit rate-limit handling.
 */
export class GitHubReleaseClient {
  constructor({ fetchImpl = globalThis.fetch, token = null } = {}) {
    this.fetchImpl = fetchImpl;
    this.token = token ? String(token).trim() : null;
    this.etagCache = new Map();
  }

  async listReleases(binding, { perPage = 10, signal, timeoutMs = 20000 } = {}) {
    const valid = validateGitHubBinding(binding);
    const effectivePerPage = Math.min(30, Math.max(1, Number(perPage) || 10));
    const cacheKey = `${valid.owner.toLowerCase()}/${valid.repo.toLowerCase()}:${effectivePerPage}`;
    const url = `https://api.github.com/repos/${encodeURIComponent(valid.owner)}/${encodeURIComponent(valid.repo)}/releases?per_page=${effectivePerPage}`;
    const cached = this.etagCache.get(cacheKey);
    const headers = {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    };
    if (this.token) headers.Authorization = `Bearer ${this.token}`;
    if (cached?.etag) headers['If-None-Match'] = cached.etag;

    const linked = linkTimeoutSignal(signal, timeoutMs);
    let response;
    try {
      ({ response } = await fetchGitHubValidated(this.fetchImpl, url, { headers, signal: linked.signal }));
    } finally {
      linked.cleanup();
    }
    if (response.status === 304 && cached) {
      return { releases: cached.releases, fromCache: true };
    }
    if (response.status === 403 || response.status === 429) {
      const remaining = response.headers?.get?.('x-ratelimit-remaining');
      const resetEpoch = Number(response.headers?.get?.('x-ratelimit-reset') ?? '0');
      const retryAfter = Number(response.headers?.get?.('retry-after') ?? '0');
      const resetAt = resetEpoch > 0 ? new Date(resetEpoch * 1000).toISOString() : null;
      throw new PclBoxError(
        'GITHUB_RATE_LIMITED',
        'GitHub API 触发速率限制，无法确认是否有新版本（可配置 GitHub Token 或稍后重试）。',
        {
          status: 429,
          details: {
            httpStatus: response.status,
            remaining: remaining !== null ? Number(remaining) : null,
            resetAt,
            retryAfterSec: Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : null,
          },
        },
      );
    }
    if (response.status === 404) {
      throw new PclBoxError('GITHUB_REPO_NOT_FOUND', `找不到绑定的 GitHub 仓库：${valid.owner}/${valid.repo}`, { status: 404 });
    }
    if (!response.ok) {
      throw new PclBoxError('GITHUB_API_ERROR', `GitHub API 请求失败（HTTP ${response.status}）。`, { status: 502 });
    }
    const releases = await response.json();
    if (!Array.isArray(releases)) {
      throw new PclBoxError('GITHUB_API_ERROR', 'GitHub Releases 响应格式异常。', { status: 502 });
    }
    const etag = response.headers?.get?.('etag') ?? null;
    if (etag) {
      this.etagCache.set(cacheKey, { etag, releases });
      if (this.etagCache.size > 100) {
        this.etagCache.delete(this.etagCache.keys().next().value);
      }
    }
    return { releases, fromCache: false };
  }

  /**
   * Matches eligible release candidates for a binding.
   * Rejects ambiguous releases matching >1 jar asset instead of guessing.
   */
  async listCandidates(binding, options = {}) {
    const valid = validateGitHubBinding(binding);
    const { releases, fromCache } = await this.listReleases(valid, options);
    const { candidates, ambiguous } = matchCandidatesFromReleases(releases, valid);
    return { candidates, ambiguous, fromCache };
  }
}

/**
 * Pure in-memory matcher evaluating a validated binding against fetched releases.
 */
export function matchCandidatesFromReleases(releases, binding) {
  const valid = validateGitHubBinding(binding);
  const candidates = [];
  const ambiguous = [];

  for (const release of Array.isArray(releases) ? releases : []) {
    if (!release || release.draft) continue;
    if (release.prerelease && !valid.includePrerelease) continue;
    const assets = Array.isArray(release.assets) ? release.assets : [];
    const matched = assets.filter((asset) => (
      isEligibleModJarAsset(asset?.name) && matchAssetGlob(asset.name, valid.assetGlob)
    ));
    if (matched.length === 0) continue;
    if (matched.length > 1) {
      ambiguous.push({
        tag: release.tag_name,
        matchedAssets: matched.map((a) => a.name),
      });
      continue;
    }
    const asset = matched[0];
    const integrity = resolveAssetIntegrity(asset, assets);
    candidates.push({
      releaseId: String(release.id ?? release.tag_name),
      tagName: String(release.tag_name ?? ''),
      versionNumber: extractVersionFromRelease(release, asset.name, { versionPrefix: valid.versionPrefix }),
      prerelease: Boolean(release.prerelease),
      publishedAt: release.published_at ?? release.created_at ?? null,
      fileName: asset.name,
      downloadUrl: asset.browser_download_url,
      size: Number(asset.size) || 0,
      integrity,
      htmlUrl: release.html_url ?? null,
    });
  }

  return { candidates, ambiguous };
}

const GITHUB_RESERVED_OWNERS = new Set([
  'about', 'account', 'apps', 'blog', 'collections', 'contact', 'customer-stories',
  'enterprise', 'events', 'explore', 'features', 'gist', 'issues', 'join', 'login',
  'marketplace', 'new', 'notifications', 'organizations', 'orgs', 'pricing', 'pulls',
  'readme', 'search', 'security', 'settings', 'signup', 'site', 'solutions', 'sponsors',
  'topics', 'trending', 'users',
]);

export function parseGitHubRepoUrl(rawUrl) {
  try {
    const url = new URL(String(rawUrl ?? '').trim());
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    if (url.hostname.toLowerCase() !== 'github.com') return null;
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts.length < 2) return null;
    const owner = parts[0];
    const repo = parts[1].replace(/\.git$/iu, '');
    if (GITHUB_RESERVED_OWNERS.has(owner.toLowerCase())) return null;
    if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/u.test(owner)) return null;
    if (!/^[a-zA-Z0-9._-]{1,100}$/u.test(repo) || repo === '.' || repo === '..') return null;
    return { owner, repo, url: `https://github.com/${owner}/${repo}` };
  } catch {
    return null;
  }
}

/**
 * Extracts explicit update / source hints from a local mod JAR's metadata
 * (`META-INF/mods.toml`, `fabric.mod.json`, `META-INF/MANIFEST.MF`).
 * Never guesses a repository from mod name or filename.
 */
export function discoverUpdateHintsFromJar(buffer, fileName = 'mod.jar') {
  const hints = {
    fileName,
    updateJsonUrl: null,
    suggestedGitHubRepo: null,
    links: [],
    found: false,
  };
  let entries;
  try {
    entries = listZipEntries(buffer);
  } catch {
    return hints;
  }
  const addLink = (kind, raw) => {
    const value = String(raw ?? '').trim();
    if (!/^https?:\/\//iu.test(value)) return;
    if (!hints.links.some((item) => item.url === value)) {
      hints.links.push({ kind, url: value });
    }
    if (!hints.suggestedGitHubRepo) {
      const gh = parseGitHubRepoUrl(value);
      if (gh) hints.suggestedGitHubRepo = gh;
    }
  };

  const modsToml = entries.find((e) => !e.isDirectory && e.name.toLowerCase() === 'meta-inf/mods.toml');
  if (modsToml) {
    try {
      const text = readZipEntry(buffer, modsToml, { maxEntryBytes: 512 * 1024 }).toString('utf8');
      const updateMatch = text.match(/^\s*updateJSONURL\s*=\s*["']([^"']+)["']/imu);
      if (updateMatch) {
        hints.updateJsonUrl = updateMatch[1].trim();
        addLink('updateJSONURL', hints.updateJsonUrl);
      }
      const displayMatch = text.match(/^\s*displayURL\s*=\s*["']([^"']+)["']/imu);
      if (displayMatch) addLink('displayURL', displayMatch[1]);
      const issueMatch = text.match(/^\s*issueTrackerURL\s*=\s*["']([^"']+)["']/imu);
      if (issueMatch) addLink('issueTrackerURL', issueMatch[1]);
    } catch {
      // Ignore unreadable mods.toml
    }
  }

  const fabricJson = entries.find((e) => !e.isDirectory && e.name.toLowerCase() === 'fabric.mod.json');
  if (fabricJson) {
    try {
      const parsed = JSON.parse(readZipEntry(buffer, fabricJson, { maxEntryBytes: 512 * 1024 }).toString('utf8'));
      if (parsed?.contact?.sources) addLink('sources', parsed.contact.sources);
      if (parsed?.contact?.issues) addLink('issues', parsed.contact.issues);
      if (parsed?.contact?.homepage) addLink('homepage', parsed.contact.homepage);
    } catch {
      // Ignore unreadable fabric.mod.json
    }
  }

  const manifest = entries.find((e) => !e.isDirectory && e.name.toLowerCase() === 'meta-inf/manifest.mf');
  if (manifest) {
    try {
      const text = readZipEntry(buffer, manifest, { maxEntryBytes: 256 * 1024 }).toString('utf8');
      const implUrl = text.match(/^Implementation-URL:\s*(.+)$/imu);
      if (implUrl) addLink('manifest', implUrl[1]);
    } catch {
      // Ignore unreadable MANIFEST.MF
    }
  }

  hints.found = Boolean(hints.updateJsonUrl || hints.suggestedGitHubRepo || hints.links.length > 0);
  return hints;
}
