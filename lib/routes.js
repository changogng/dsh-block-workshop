/** Same-origin HTTP endpoints for the Web panel. The Host service owns all operations. */

import { ROUTE_PREFIX, USER_AGENT } from './constants.js';
import { PclBoxError, asPclBoxError } from './errors.js';

const MAX_BODY_BYTES = 1024 * 1024;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function sendJson(res, status, payload) {
  if (res.headersSent) return;
  const body = Buffer.from(JSON.stringify(payload), 'utf8');
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  };
  if (status === 413) headers.Connection = 'close';
  res.writeHead(status, headers);
  res.end(body);
}

function sendError(res, error) {
  const normalized = asPclBoxError(error);
  sendJson(res, normalized.status, {
    ok: false,
    error: { code: normalized.code, message: normalized.message, details: normalized.details },
  });
}

async function readJsonBody(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > MAX_BODY_BYTES) {
      throw new PclBoxError('BODY_TOO_LARGE', '请求内容过大。', { status: 413 });
    }
    chunks.push(buf);
  }
  if (chunks.length === 0) return {};
  const text = Buffer.concat(chunks).toString('utf8').replace(/^\uFEFF/u, '').trim();
  if (!text) return {};
  try {
    const value = JSON.parse(text);
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new PclBoxError('BAD_REQUEST', '请求内容必须是 JSON 对象。');
    }
    return value;
  } catch (error) {
    if (error instanceof PclBoxError) throw error;
    throw new PclBoxError('BAD_REQUEST', '请求内容不是有效的 JSON。');
  }
}

function assertSameOrigin(req) {
  const fetchSite = String(req.headers['sec-fetch-site'] ?? '').toLowerCase();
  if (fetchSite === 'cross-site') {
    throw new PclBoxError('BAD_ORIGIN', '只接受来自 DSH 同源页面的请求。', { status: 403 });
  }
  const origin = req.headers.origin;
  if (!origin) return;
  let originHost;
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch {
    throw new PclBoxError('BAD_ORIGIN', '请求来源无效。', { status: 403 });
  }
  const requestHost = String(req.headers.host ?? '').toLowerCase();
  if (!requestHost || originHost !== requestHost) {
    throw new PclBoxError('BAD_ORIGIN', '只接受来自 DSH 同源页面的请求。', { status: 403 });
  }
}

function validateImageSource(raw) {
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new PclBoxError('BAD_IMAGE_URL', '图片地址无效。');
  }
  const host = url.hostname.toLowerCase();
  const allowed = host === 'modrinth.com'
    || host.endsWith('.modrinth.com')
    || host === 'media.forgecdn.net'
    || host === 'mediafilez.forgecdn.net'
    || host === 'mod.mcimirror.top';
  if (url.username || url.password || (url.port && url.port !== '443')) {
    throw new PclBoxError('BAD_IMAGE_URL', '图片地址包含不受支持的凭据或端口。');
  }
  if (url.protocol !== 'https:' || !allowed) {
    throw new PclBoxError('BAD_IMAGE_URL', '只代理受信任的 Modrinth / CurseForge 图片。');
  }
  return url;
}

const ALLOWED_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/bmp',
  'image/x-icon',
  'image/vnd.microsoft.icon',
]);

async function readBoundedResponseBytes(response, maxBytes) {
  const contentLength = Number(response.headers.get('content-length') ?? '0');
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    response.body?.cancel?.().catch(() => {});
    throw new PclBoxError('IMAGE_TOO_LARGE', '图片过大。', { status: 413 });
  }
  if (response.body && typeof response.body[Symbol.asyncIterator] === 'function') {
    const chunks = [];
    let total = 0;
    for await (const chunk of response.body) {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      total += buf.length;
      if (total > maxBytes) {
        response.body?.cancel?.().catch(() => {});
        throw new PclBoxError('IMAGE_TOO_LARGE', '图片过大。', { status: 413 });
      }
      chunks.push(buf);
    }
    return Buffer.concat(chunks, total);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length > maxBytes) throw new PclBoxError('IMAGE_TOO_LARGE', '图片过大。', { status: 413 });
  return bytes;
}

async function proxyImage(url, res, fetchImpl) {
  const linked = new AbortController();
  const timer = setTimeout(() => linked.abort(), 15000);
  timer.unref?.();
  try {
    let currentUrl = url;
    let response;
    for (let hop = 0; hop <= 5; hop += 1) {
      response = await fetchImpl(currentUrl, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'image/avif,image/webp,image/png,image/jpeg,image/gif,*/*;q=0.5' },
        redirect: 'manual',
        signal: linked.signal,
      });
      if (response.status >= 300 && response.status < 400) {
        response.body?.cancel?.().catch(() => {});
        const location = response.headers.get('location');
        if (!location || hop === 5) {
          throw new PclBoxError('IMAGE_FETCH_FAILED', '图片重定向次数过多或地址无效。', { status: 502 });
        }
        let nextUrl;
        try {
          nextUrl = new URL(location, currentUrl).toString();
        } catch {
          throw new PclBoxError('IMAGE_FETCH_FAILED', '图片重定向地址无效。', { status: 502 });
        }
        currentUrl = validateImageSource(nextUrl);
        continue;
      }
      break;
    }
    if (!response?.ok) {
      response?.body?.cancel?.().catch(() => {});
      throw new PclBoxError('IMAGE_FETCH_FAILED', '图片加载失败。', { status: 502 });
    }
    const contentType = response.headers.get('content-type') ?? '';
    const mime = contentType.split(';')[0].trim().toLowerCase();
    if (!ALLOWED_IMAGE_MIMES.has(mime)) {
      response.body?.cancel?.().catch(() => {});
      throw new PclBoxError('IMAGE_FETCH_FAILED', '远端返回的不是受支持的安全图片格式。', { status: 502 });
    }
    const bytes = await readBoundedResponseBytes(response, MAX_IMAGE_BYTES);
    res.writeHead(200, {
      'Content-Type': mime,
      'Content-Length': bytes.length,
      'Cache-Control': 'private, max-age=3600',
      'Content-Security-Policy': "default-src 'none'; sandbox",
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(bytes);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Creates the `/api/pclbox` prefix handler.
 * @param {import('./service.js').PclBoxService} service
 * @param {{ fetchImpl?: typeof fetch }} [options]
 */
export function createRouteHandler(service, options = {}) {
  const fetchImpl = options.fetchImpl ?? service.fetchImpl ?? globalThis.fetch;
  return async function handlePclBoxRequest(req, res) {
    try {
      const url = new URL(req.url ?? '/', 'http://localhost');
      if (url.pathname !== ROUTE_PREFIX && !url.pathname.startsWith(`${ROUTE_PREFIX}/`)) {
        throw new PclBoxError('NOT_FOUND', '找不到请求的接口。', { status: 404 });
      }
      const route = url.pathname.slice(ROUTE_PREFIX.length) || '/';
      const method = (req.method ?? 'GET').toUpperCase();
      if (route === '/image' && method === 'GET') {
        const source = validateImageSource(url.searchParams.get('src') ?? '');
        await proxyImage(source, res, fetchImpl);
        return;
      }
      if (method !== 'GET' && method !== 'POST') {
        res.setHeader('Allow', 'GET, POST');
        throw new PclBoxError('METHOD_NOT_ALLOWED', '不支持这个请求方法。', { status: 405 });
      }
      if (method === 'POST') assertSameOrigin(req);
      let data;
      if (route === '/' && method === 'GET') {
        data = { service: 'dsh-pclbox', endpoints: ['bootstrap', 'inspect', 'choose-directory', 'scan', 'config', 'adopt', 'search', 'ai/search', 'addons/search', 'addons/related', 'addons/install', 'sources/preview', 'sources/apply', 'translate', 'project', 'plan', 'install', 'job', 'jobs', 'jobs/clear', 'uninstall', 'disable', 'enable', 'updates/check', 'updates/apply', 'snapshots/restore', 'maps/import', 'github/preview', 'github/bind', 'github/unbind', 'github/ai-match', 'crash-diagnose', 'studio/audit', 'studio/hardware', 'studio/tune/preview', 'studio/tune/apply', 'studio/pack/preview', 'studio/pack/apply', 'studio/localize/estimate', 'studio/localize/apply', 'studio/repair/preview', 'studio/repair/apply', 'image'] };
      } else if (route === '/bootstrap' && method === 'GET') {
        data = await service.getBootstrap();
      } else if (route === '/inspect' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.inspectPath(body.path);
      } else if (route === '/choose-directory' && method === 'POST') {
        data = await service.chooseDirectory();
      } else if (route === '/scan' && method === 'POST') {
        data = await service.scanGameDirs();
      } else if (route === '/config' && method === 'POST') {
        const body = await readJsonBody(req);
        await service.setSettings(body);
        data = await service.getBootstrap();
      } else if (route === '/adopt' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.adoptExisting(body);
      } else if (route === '/search' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.search(body.kind, body);
      } else if (route === '/ai/search' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.aiSearch(body);
      } else if (route === '/addons/search' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.searchAddons(body);
      } else if (route === '/addons/related' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.relatedAddons(body.projectId, { refresh: Boolean(body.refresh) });
      } else if (route === '/addons/install' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.installAddons(body);
      } else if (route === '/sources/preview' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.previewSourceMatches(body);
      } else if (route === '/sources/apply' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.applySourceMatches(body);
      } else if (route === '/translate' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.translateProject(body.projectId);
      } else if (route === '/project' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.getProjectDetail(body.projectId);
      } else if (route === '/plan' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.previewInstall(body);
      } else if (route === '/install' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.install(body);
      } else if (route === '/job' && method === 'GET') {
        data = service.getJob(url.searchParams.get('id') ?? '');
      } else if (route === '/jobs' && method === 'GET') {
        await service.init();
        data = [...service.jobs.values()]
          .sort((left, right) => String(right.createdAt).localeCompare(String(left.createdAt)))
          .slice(0, 50)
          .map((job) => service._publicJob(job));
      } else if (route === '/jobs/clear' && method === 'POST') {
        await service.init();
        data = { jobs: service.clearFinishedJobs() };
      } else if (route === '/uninstall' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.uninstall(body.entryIds);
      } else if (route === '/disable' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.disableMods(body.entryIds ?? body.entry_ids);
      } else if (route === '/enable' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.enableMods(body.entryIds ?? body.entry_ids);
      } else if (route === '/updates/check' && method === 'POST') {
        data = await service.checkUpdates();
      } else if (route === '/updates/apply' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.update(body);
      } else if (route === '/snapshots/restore' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.restoreSnapshot(body.snapshotId);
      } else if (route === '/maps/import' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.importMap(body);
      } else if (route === '/github/preview' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.previewGitHubBinding(body.entryId, body.binding ?? body);
      } else if (route === '/github/ai-match' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.suggestGitHubBinding(body.entryId);
      } else if (route === '/github/bind' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.setGitHubBinding(body.entryId, body.binding ?? body);
      } else if (route === '/github/unbind' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.clearGitHubSource(body.entryId);
      } else if (route === '/crash-diagnose' && method === 'GET') {
        data = await service.diagnoseCrash();
      } else if (route === '/studio/audit' && method === 'POST') {
        data = await service.auditInstance();
      } else if (route === '/studio/hardware' && method === 'POST') {
        data = await service.detectHardwareProfile();
      } else if (route === '/studio/tune/preview' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.previewSmartTuning(body);
      } else if (route === '/studio/tune/apply' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.applySmartTuning(body);
      } else if (route === '/studio/pack/preview' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.previewPackBuilder(body);
      } else if (route === '/studio/pack/apply' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.applyPackBuilder(body);
      } else if (route === '/studio/localize/estimate' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.estimateLocalizationTokens(body);
      } else if (route === '/studio/localize/apply' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.applyLocalizationPack(body);
      } else if (route === '/studio/repair/preview' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.previewAiRepair(body);
      } else if (route === '/studio/repair/apply' && method === 'POST') {
        const body = await readJsonBody(req);
        data = await service.applyAiRepair(body.planId ?? body.plan_id);
      } else {
        throw new PclBoxError('NOT_FOUND', '找不到请求的接口。', { status: 404 });
      }
      sendJson(res, 200, { ok: true, data });
    } catch (error) {
      sendError(res, error);
    }
  };
}
