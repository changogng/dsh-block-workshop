const BASE = '/api/pclbox';

export class ApiError extends Error {
  constructor(code, message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details ?? {};
  }
}

export async function api(path, { method = 'GET', body, signal } = {}) {
  let response;
  try {
    response = await fetch(`${BASE}${path}`, {
      method,
      credentials: 'same-origin',
      signal,
      headers: {
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw new ApiError('NETWORK_ERROR', error instanceof Error ? error.message : String(error), 0, {});
  }
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError('BAD_RESPONSE', `HTTP ${response.status}`, response.status, {});
  }
  if (!response.ok || !payload?.ok) {
    const info = payload?.error ?? {};
    throw new ApiError(info.code ?? 'HTTP_ERROR', info.message ?? `HTTP ${response.status}`, response.status, info.details ?? {});
  }
  return payload.data;
}

export function proxyImage(rawUrl) {
  return rawUrl ? `${BASE}/image?src=${encodeURIComponent(rawUrl)}` : null;
}

export function safeExternalUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function kindLabel(t, kind) {
  return t(`kind.${kind}`);
}

export const LOADER_NAMES = {
  fabric: 'Fabric',
  forge: 'Forge',
  neoforge: 'NeoForge',
  quilt: 'Quilt',
  vanilla: 'Vanilla',
  iris: 'Iris',
  optifine: 'OptiFine',
  minecraft: 'Minecraft',
};

export function loaderLabel(loader) {
  return LOADER_NAMES[loader] ?? String(loader ?? '').replace(/^./, (char) => char.toUpperCase());
}

export function channelLabel(t, channel) {
  if (channel === 'beta') return t('detail.beta');
  if (channel === 'alpha') return t('detail.alpha');
  return t('detail.stable');
}

export function formatNumber(value) {
  const number = Number(value) || 0;
  if (number >= 1_000_000_000) return `${(number / 1_000_000_000).toFixed(1)}B`;
  if (number >= 1_000_000) return `${(number / 1_000_000).toFixed(1)}M`;
  if (number >= 1_000) return `${(number / 1_000).toFixed(number >= 10_000 ? 0 : 1)}K`;
  return String(number);
}

export function formatBytes(value) {
  const number = Number(value) || 0;
  if (number >= 1024 * 1024 * 1024) return `${(number / 1024 / 1024 / 1024).toFixed(1)} GB`;
  if (number >= 1024 * 1024) return `${(number / 1024 / 1024).toFixed(1)} MB`;
  if (number >= 1024) return `${(number / 1024).toFixed(1)} KB`;
  return `${number} B`;
}

export function formatDate(value, locale) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  try {
    return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en', { year: 'numeric', month: 'short', day: 'numeric' }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}
