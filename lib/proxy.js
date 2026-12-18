/** Resolves the environment's system HTTP proxy for faster, proxy-aware downloads. */

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { access } from 'node:fs/promises';
import { join } from 'node:path';

const execFileAsync = promisify(execFile);
let cached = { at: 0, value: null };

function normalizeProxy(value) {
  let text = String(value ?? '').trim();
  if (!text) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//iu.test(text)) text = `http://${text}`;
  try {
    const parsed = new URL(text);
    if (!['http:', 'https:', 'socks:', 'socks5:', 'socks5h:'].includes(parsed.protocol)) return null;
    return parsed.toString().replace(/\/$/u, '');
  } catch {
    return null;
  }
}

/** Prefers explicit proxy environment variables, then the Windows Internet Settings proxy. */
export async function resolveProxyUrl(env = process.env) {
  for (const key of ['HTTPS_PROXY', 'https_proxy', 'HTTP_PROXY', 'http_proxy', 'ALL_PROXY', 'all_proxy']) {
    const value = normalizeProxy(env?.[key]);
    if (value) return value;
  }
  if (process.platform !== 'win32') return null;
  if (Date.now() - cached.at < 60_000) return cached.value;
  try {
    const command = "$p = Get-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings'; [Console]::Out.Write('' + $p.ProxyEnable + '|' + $p.ProxyServer + '|' + $p.ProxyOverride)";
    const { stdout } = await execFileAsync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', command], {
      windowsHide: true, timeout: 8000, encoding: 'utf8',
    });
    const [enabledText = '', serverRaw = ''] = stdout.split('|');
    const enabled = enabledText.trim() === '1';
    let value = null;
    if (enabled) {
      if (serverRaw.trim()) {
        let server = serverRaw.trim();
        if (server.includes('=')) {
          const parts = Object.fromEntries(server.split(';').map((part) => part.split('=')).filter((part) => part.length === 2));
          server = parts.https || parts.http || Object.values(parts)[0] || '';
        }
        value = normalizeProxy(server);
      }
    }
    cached = { at: Date.now(), value };
    return value;
  } catch {
    cached = { at: Date.now(), value: null };
    return null;
  }
}

/** Returns an existing curl executable, or null when proxy download cannot be used. */
export async function resolveCurlExecutable() {
  const candidates = process.platform === 'win32'
    ? [join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'curl.exe'), 'curl.exe']
    : ['/usr/bin/curl', '/usr/local/bin/curl', 'curl'];
  for (const candidate of candidates) {
    if (candidate.includes('/') || candidate.includes('\\')) {
      try {
        await access(candidate);
        return candidate;
      } catch {
        continue;
      }
    } else {
      return candidate;
    }
  }
  return null;
}
