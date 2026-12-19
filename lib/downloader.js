/**
 * Bounded parallel downloader, URL allowlist validator, hash verifier,
 * and proxy-aware curl / fetch transfer helpers.
 */

import { spawn } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, open, readFile, rm, stat } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { USER_AGENT } from './constants.js';
import { PclBoxError, asPclBoxError } from './errors.js';
import { hashFile } from './fs-utils.js';
import { resolveCurlExecutable, resolveProxyUrl } from './proxy.js';

function linkAbort(parentSignal, timeoutMs) {
  const controller = new AbortController();
  let timedOut = false;
  const onParentAbort = () => controller.abort(parentSignal.reason);
  if (parentSignal) {
    if (parentSignal.aborted) controller.abort(parentSignal.reason);
    else parentSignal.addEventListener('abort', onParentAbort, { once: true });
  }
  const timer = timeoutMs > 0
    ? setTimeout(() => {
      timedOut = true;
      controller.abort(new Error('timeout'));
    }, timeoutMs)
    : null;
  if (timer?.unref) timer.unref();
  return {
    signal: controller.signal,
    timedOut: () => timedOut,
    cleanup() {
      if (timer) clearTimeout(timer);
      if (parentSignal) parentSignal.removeEventListener('abort', onParentAbort);
    },
  };
}

export function isTrustedResourceHost(host, allowForgeCdn = false) {
  const normalized = String(host ?? '').toLowerCase();
  if (normalized === 'modrinth.com' || normalized.endsWith('.modrinth.com')) return true;
  if (!allowForgeCdn) return false;
  return normalized === 'mod.mcimirror.top'
    || normalized === 'curseforge.com'
    || normalized.endsWith('.curseforge.com')
    || normalized.endsWith('.forgecdn.net');
}

export function validateDownloadUrl(rawUrl, { allowUserUrl = false, allowForgeCdn = false } = {}) {
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new PclBoxError('BAD_DOWNLOAD_URL', '下载地址不是有效的 URL。');
  }
  if (url.username || url.password) throw new PclBoxError('BAD_DOWNLOAD_URL', '下载地址不能包含用户名或密码。');
  if (!allowUserUrl) {
    const host = url.hostname.toLowerCase();
    if (url.protocol !== 'https:' || (url.port && url.port !== '443') || !isTrustedResourceHost(host, allowForgeCdn)) {
      throw new PclBoxError('UNTRUSTED_DOWNLOAD_URL', '资源下载地址不在受信任的 Modrinth / CurseForge 下载源上，已拒绝下载。');
    }
  } else if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new PclBoxError('BAD_DOWNLOAD_URL', '地图链接只支持 HTTP 或 HTTPS。');
  }
  return url;
}

export function verifyFileHashes(file, hashes, { requireAny = true } = {}) {
  const expectedSha1 = hashes?.sha1?.toLowerCase() ?? null;
  const expectedSha512 = hashes?.sha512?.toLowerCase() ?? null;
  const label = typeof file === 'string' ? file : (file?.fileName ?? (file?.tempFile ? basename(file.tempFile) : 'file'));
  if (requireAny && !expectedSha1 && !expectedSha512) {
    throw new PclBoxError('MISSING_HASH', `下载源没有提供可校验的哈希：${label}`);
  }
  if (expectedSha1 && file.sha1 !== expectedSha1) {
    throw new PclBoxError('HASH_MISMATCH', `文件 SHA-1 校验失败：${label}`, { details: { expected: expectedSha1, actual: file.sha1 } });
  }
  if (expectedSha512 && file.sha512 !== expectedSha512) {
    throw new PclBoxError('HASH_MISMATCH', `文件 SHA-512 校验失败：${label}`, { details: { expected: expectedSha512, actual: file.sha512 } });
  }
}

export function combineSignals(lifecycleSignal, externalSignal) {
  if (!externalSignal) return { signal: lifecycleSignal, cleanup() {} };
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.any === 'function') {
    return { signal: AbortSignal.any([externalSignal, lifecycleSignal]), cleanup() {} };
  }
  const controller = new AbortController();
  const onExternal = () => controller.abort(externalSignal.reason);
  const onLifecycle = () => controller.abort(lifecycleSignal.reason);
  if (externalSignal.aborted) controller.abort(externalSignal.reason);
  else if (lifecycleSignal.aborted) controller.abort(lifecycleSignal.reason);
  else {
    externalSignal.addEventListener('abort', onExternal, { once: true });
    lifecycleSignal.addEventListener('abort', onLifecycle, { once: true });
  }
  return {
    signal: controller.signal,
    cleanup() {
      externalSignal.removeEventListener('abort', onExternal);
      lifecycleSignal.removeEventListener('abort', onLifecycle);
    },
  };
}

/** Runs bounded workers and returns every result (ok or error) after all workers finish. */
export async function runPool(items, limit, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;
  const workerCount = Math.min(items.length, Math.max(1, Number(limit) || 1));
  await Promise.all(Array.from({ length: workerCount }, async () => {
    while (true) {
      const index = nextIndex++;
      if (index >= items.length) return;
      try {
        results[index] = { ok: true, value: await worker(items[index], index) };
      } catch (error) {
        results[index] = { ok: false, error };
      }
    }
  }));
  return results;
}

/** Proxy-aware download through the system curl executable, with live progress from the temp file. */
export async function downloadOnceCurl(ctx, rawUrl, options = {}, { proxyUrl, curlPath } = {}) {
  const { signal, allowUserUrl = false, allowForgeCdn = false, httpsOnly = false, onBytes = null, timeoutMs = 15 * 60_000 } = options;
  const parsed = validateDownloadUrl(rawUrl, { allowUserUrl, allowForgeCdn });
  if (allowUserUrl && httpsOnly && parsed.protocol !== 'https:') {
    throw new PclBoxError('BAD_DOWNLOAD_URL', '这个下载地址必须使用 HTTPS。');
  }
  const tempDir = join(ctx.dataDir, 'tmp');
  await mkdir(tempDir, { recursive: true });
  const tempFile = join(tempDir, `${randomUUID()}.part`);
  const headerFile = `${tempFile}.headers`;
  const cfClient = ctx.catalog?.curseforge;
  const cfKey = cfClient?.mode === 'official' && cfClient.apiKey && parsed.hostname.endsWith('.forgecdn.net') ? cfClient.apiKey : null;
  const httpsOnlyDownload = !allowUserUrl || httpsOnly;
  const args = [
    '--location', '--silent', '--show-error', '--fail-with-body', '--max-redirs', '5', '--connect-timeout', '25',
    '--max-filesize', String(ctx.maxDownloadBytes),
    '--output', tempFile, '--dump-header', headerFile,
    '--write-out', '\n%{http_code}\t%{url_effective}\t%{size_download}',
    '--proxy', proxyUrl, '--user-agent', USER_AGENT, '--header', 'Accept: */*',
  ];
  if (httpsOnlyDownload) args.push('--proto', '=https', '--proto-redir', '=https');
  else args.push('--proto', '=http,https', '--proto-redir', '=http,https');
  if (cfKey) args.push('--header', `x-api-key: ${cfKey}`);
  args.push('--url', parsed.toString());
  const linked = linkAbort(signal, timeoutMs);
  return await new Promise((resolve, reject) => {
    let settled = false;
    let stdout = '';
    let stderr = '';
    const child = spawn(curlPath, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    let polling = false;
    const poll = setInterval(async () => {
      if (settled || polling) return;
      polling = true;
      try {
        const info = await stat(tempFile);
        if (info.size > ctx.maxDownloadBytes) {
          child.kill();
          finish(new PclBoxError('FILE_TOO_LARGE', '文件大小超过当前下载上限。'));
        } else if (info.size > 0) {
          onBytes?.(info.size);
        }
      } catch {
        // The temp file may not exist yet; the next poll picks it up.
      } finally {
        polling = false;
      }
    }, 200);
    if (poll.unref) poll.unref();
    const finish = (error, value) => {
      if (settled) return;
      settled = true;
      clearInterval(poll);
      linked.cleanup();
      (async () => {
        await rm(headerFile, { force: true }).catch(() => {});
        if (error) {
          await rm(tempFile, { force: true }).catch(() => {});
          reject(error);
        } else resolve(value);
      })();
    };
    linked.signal.addEventListener('abort', () => {
      child.kill();
      finish(signal?.aborted
        ? new PclBoxError('ABORTED', '操作已取消。', { status: 499 })
        : new PclBoxError('DOWNLOAD_TIMEOUT', '下载超时，请检查网络后重试。', { status: 504 }));
    }, { once: true });
    if (linked.signal.aborted) {
      child.kill();
      finish(signal?.aborted
        ? new PclBoxError('ABORTED', '操作已取消。', { status: 499 })
        : new PclBoxError('DOWNLOAD_TIMEOUT', '下载超时，请检查网络后重试。', { status: 504 }));
    }
    child.stdout.on('data', (chunk) => { stdout += chunk.toString('utf8'); });
    child.stderr.on('data', (chunk) => { stderr = (stderr + chunk.toString('utf8')).slice(-2000); });
    child.on('error', (error) => finish(new PclBoxError('DOWNLOAD_FAILED', '无法启动系统下载工具。', { status: 502, details: { cause: error.message } })));
    child.on('close', (code) => {
      if (settled) return;
      clearInterval(poll);
      (async () => {
        if (linked.signal.aborted) return;
        const lastLine = stdout.trim().split(/\r?\n/u).pop() ?? '';
        const [statusText, effectiveUrl, sizeText] = lastLine.split('\t');
        const httpStatus = Number(statusText);
        if (code !== 0 || !Number.isFinite(httpStatus) || httpStatus < 200 || httpStatus >= 300) {
          return finish(new PclBoxError('DOWNLOAD_FAILED', `下载失败${Number.isFinite(httpStatus) ? `（HTTP ${httpStatus}）` : ''}。`, {
            status: 502,
            details: { cause: stderr || `curl exit ${code}`, reportedSize: sizeText ?? null },
          }));
        }
        let finalUrl;
        try {
          finalUrl = validateDownloadUrl(effectiveUrl, { allowUserUrl, allowForgeCdn });
        } catch (error) {
          return finish(error);
        }
        const info = await stat(tempFile);
        if (info.size > ctx.maxDownloadBytes) return finish(new PclBoxError('FILE_TOO_LARGE', '文件大小超过当前下载上限。'));
        const hashes = await hashFile(tempFile);
        const headerText = await readFile(headerFile, 'utf8').catch(() => '');
        const headerBlock = headerText.split(/\r?\n\r?\n/u).filter((block) => /^HTTP\//iu.test(block.trim())).pop() ?? '';
        const etag = headerBlock.match(/^etag:\s*(.+)$/imu)?.[1]?.trim() ?? null;
        const lastModified = headerBlock.match(/^last-modified:\s*(.+)$/imu)?.[1]?.trim() ?? null;
        finish(null, {
          tempFile,
          bytes: info.size,
          sha1: hashes.sha1,
          sha512: hashes.sha512,
          etag,
          lastModified,
          finalUrl: finalUrl.toString(),
        });
      })().catch((error) => finish(asPclBoxError(error)));
    });
  });
}

export async function downloadOnce(ctx, rawUrl, { signal, allowUserUrl = false, allowForgeCdn = false, httpsOnly = false, onBytes = null, timeoutMs = 15 * 60_000 } = {}) {
  if (ctx.useProxyDownloads) {
    const proxyUrl = await resolveProxyUrl(ctx.env);
    if (proxyUrl) {
      const curlPath = await resolveCurlExecutable();
      if (curlPath) {
        return downloadOnceCurl(ctx, rawUrl, { signal, allowUserUrl, allowForgeCdn, httpsOnly, onBytes, timeoutMs }, { proxyUrl, curlPath });
      }
    }
  }
  const parsed = validateDownloadUrl(rawUrl, { allowUserUrl, allowForgeCdn });
  const cfClient = ctx.catalog?.curseforge;
  const cfKey = cfClient?.mode === 'official' && cfClient.apiKey && parsed.hostname.endsWith('.forgecdn.net') ? cfClient.apiKey : null;
  if (allowUserUrl && httpsOnly && parsed.protocol !== 'https:') {
    throw new PclBoxError('BAD_DOWNLOAD_URL', '这个下载地址必须使用 HTTPS。');
  }
  const tempDir = join(ctx.dataDir, 'tmp');
  await mkdir(tempDir, { recursive: true });
  const tempFile = join(tempDir, `${randomUUID()}.part`);
  const linked = linkAbort(signal, timeoutMs);
  let handle;
  try {
    let currentUrl = parsed;
    let response = null;
    for (let hop = 0; hop <= 5; hop += 1) {
      const hopCfKey = cfKey && currentUrl.hostname.toLowerCase().endsWith('.forgecdn.net') ? cfKey : null;
      try {
        response = await ctx.fetchImpl(currentUrl, {
          method: 'GET',
          redirect: 'manual',
          headers: { 'User-Agent': USER_AGENT, Accept: '*/*', ...(hopCfKey ? { 'x-api-key': hopCfKey } : {}) },
          signal: linked.signal,
        });
      } catch (error) {
        if (signal?.aborted) throw new PclBoxError('ABORTED', '操作已取消。', { status: 499 });
        if (linked.timedOut()) throw new PclBoxError('DOWNLOAD_TIMEOUT', '下载超时，请检查网络后重试。', { status: 504 });
        throw new PclBoxError('DOWNLOAD_FAILED', '下载失败，请检查网络后重试。', {
          status: 502,
          details: { cause: error instanceof Error ? error.message : String(error) },
        });
      }
      if ([301, 302, 303, 307, 308].includes(response.status)) {
        await response.body?.cancel?.().catch(() => {});
        const location = response.headers?.get?.('location');
        if (!location) throw new PclBoxError('BAD_REDIRECT', '下载重定向缺少目标地址。', { status: 502 });
        if (hop === 5) throw new PclBoxError('TOO_MANY_REDIRECTS', '下载重定向次数超过安全上限。', { status: 502 });
        let nextUrl;
        try {
          nextUrl = new URL(location, currentUrl);
        } catch {
          throw new PclBoxError('BAD_REDIRECT', '下载重定向地址无效。', { status: 502 });
        }
        const validatedNext = validateDownloadUrl(nextUrl.toString(), { allowUserUrl, allowForgeCdn });
        if (allowUserUrl && httpsOnly && validatedNext.protocol !== 'https:') {
          throw new PclBoxError('BAD_DOWNLOAD_URL', '下载被重定向到了非 HTTPS 地址，已拒绝。');
        }
        currentUrl = validatedNext;
        continue;
      }
      break;
    }
    if (!response.ok) {
      await response.body?.cancel?.().catch(() => {});
      throw new PclBoxError('DOWNLOAD_FAILED', `下载失败（HTTP ${response.status}）。`, { status: 502 });
    }
    if (!response.body) throw new PclBoxError('DOWNLOAD_FAILED', '下载源没有返回文件内容。', { status: 502 });
    const finalUrl = response.url ? validateDownloadUrl(response.url, { allowUserUrl, allowForgeCdn }) : currentUrl;
    if (allowUserUrl && httpsOnly && finalUrl.protocol !== 'https:') {
      await response.body?.cancel?.().catch(() => {});
      throw new PclBoxError('BAD_DOWNLOAD_URL', '下载被重定向到了非 HTTPS 地址，已拒绝。');
    }
    if (!allowUserUrl && !isTrustedResourceHost(finalUrl.hostname, allowForgeCdn)) {
      await response.body?.cancel?.().catch(() => {});
      throw new PclBoxError('UNTRUSTED_DOWNLOAD_URL', '下载被重定向到了不受信任的地址。');
    }
    const contentLength = Number(response.headers.get('content-length') ?? '0');
    if (Number.isFinite(contentLength) && contentLength > ctx.maxDownloadBytes) {
      await response.body?.cancel?.().catch(() => {});
      throw new PclBoxError('FILE_TOO_LARGE', '文件大小超过当前下载上限。');
    }
    handle = await open(tempFile, 'wx');
    const sha1 = createHash('sha1');
    const sha512 = createHash('sha512');
    let bytes = 0;
    let pending = [];
    let pendingBytes = 0;
    const flush = async () => {
      if (pendingBytes === 0) return;
      const block = pending.length === 1 ? pending[0] : Buffer.concat(pending, pendingBytes);
      pending = [];
      pendingBytes = 0;
      await handle.write(block);
    };
    for await (const chunk of response.body) {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      bytes += buffer.length;
      if (bytes > ctx.maxDownloadBytes) {
        await response.body?.cancel?.().catch(() => {});
        throw new PclBoxError('FILE_TOO_LARGE', '文件大小超过当前下载上限。');
      }
      sha1.update(buffer);
      sha512.update(buffer);
      pending.push(buffer);
      pendingBytes += buffer.length;
      if (pendingBytes >= 1024 * 1024) await flush();
      onBytes?.(bytes);
    }
    if (Number.isFinite(contentLength) && contentLength > 0 && !response.headers.get('content-encoding') && bytes < contentLength) {
      throw new PclBoxError('DOWNLOAD_FAILED', '下载不完整，连接已提前中断。', {
        status: 502,
        details: { expectedBytes: contentLength, actualBytes: bytes },
      });
    }
    await flush();
    await handle.close();
    handle = null;
    return {
      tempFile,
      bytes,
      sha1: sha1.digest('hex'),
      sha512: sha512.digest('hex'),
      etag: response.headers.get('etag'),
      lastModified: response.headers.get('last-modified'),
      finalUrl: finalUrl.toString(),
    };
  } catch (error) {
    if (handle) await handle.close().catch(() => {});
    await rm(tempFile, { force: true }).catch(() => {});
    if (error instanceof PclBoxError) throw error;
    if (signal?.aborted) throw new PclBoxError('ABORTED', '操作已取消。', { status: 499 });
    if (linked.timedOut()) throw new PclBoxError('DOWNLOAD_TIMEOUT', '下载超时，请检查网络后重试。', { status: 504 });
    throw new PclBoxError('DOWNLOAD_FAILED', '下载中断或写入失败。', {
      status: 502,
      details: { cause: error instanceof Error ? error.message : String(error) },
    });
  } finally {
    linked.cleanup();
  }
}

export async function downloadToTemp(ctx, rawUrl, options = {}) {
  const attempts = Math.max(1, options.attempts ?? 3);
  const combined = combineSignals(ctx.lifecycle.signal, options.signal);
  const downloadOptions = { ...options, signal: combined.signal };
  let lastError;
  try {
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      try {
        return await downloadOnce(ctx, rawUrl, downloadOptions);
      } catch (error) {
        lastError = error;
        const retryable = error instanceof PclBoxError && (error.code === 'DOWNLOAD_FAILED' || error.code === 'DOWNLOAD_TIMEOUT');
        if (!retryable || attempt + 1 >= attempts || combined.signal.aborted) throw error;
        await new Promise((resolvePromise, rejectPromise) => {
          const onAbort = () => {
            clearTimeout(timer);
            rejectPromise(new PclBoxError('ABORTED', '操作已取消。', { status: 499 }));
          };
          const timer = setTimeout(() => {
            combined.signal.removeEventListener('abort', onAbort);
            resolvePromise();
          }, 350 * (attempt + 1));
          if (combined.signal.aborted) {
            clearTimeout(timer);
            rejectPromise(new PclBoxError('ABORTED', '操作已取消。', { status: 499 }));
            return;
          }
          combined.signal.addEventListener('abort', onAbort, { once: true });
        });
      }
    }
    throw lastError;
  } finally {
    combined.cleanup();
  }
}
