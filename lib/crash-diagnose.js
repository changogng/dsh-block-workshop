/**
 * Strictly read-only post-update crash & Mixin conflict diagnostic tool.
 *
 * Design invariants:
 * - Read-only: NEVER modifies files or triggers automatic rollback.
 * - Scoped in time: inspects ONLY crash reports / latest.log modified after `sinceTimestamp`
 *   (e.g. the latest update snapshot's `createdAt`).
 * - Evidence-grounded: every finding reports exact file name, 1-based line number,
 *   verbatim excerpt, and explicit confidence (`high` | `medium` | `low`).
 */

import { lstat, open, readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const MAX_LOG_TAIL_BYTES = 256 * 1024;
const MAX_CRASH_REPORT_BYTES = 512 * 1024;

async function readTailWithLineOffset(filePath, maxBytes) {
  const info = await lstat(filePath).catch(() => null);
  if (!info || info.isSymbolicLink() || !info.isFile()) return null;
  if (info.size <= maxBytes) {
    const text = await readFile(filePath, 'utf8');
    return { text, startLine: 1, mtimeMs: info.mtimeMs };
  }
  const start = info.size - maxBytes;
  const handle = await open(filePath, 'r');
  try {
    // Count newlines before `start` in chunks so line numbers stay accurate.
    let skippedLines = 0;
    const scanChunk = Buffer.alloc(65536);
    let pos = 0;
    while (pos < start) {
      const toRead = Math.min(scanChunk.length, start - pos);
      const { bytesRead } = await handle.read(scanChunk, 0, toRead, pos);
      if (bytesRead <= 0) break;
      for (let i = 0; i < bytesRead; i += 1) {
        if (scanChunk[i] === 10) skippedLines += 1;
      }
      pos += bytesRead;
    }
    const tailBuf = Buffer.alloc(maxBytes);
    const { bytesRead } = await handle.read(tailBuf, 0, maxBytes, start);
    return {
      text: tailBuf.subarray(0, bytesRead).toString('utf8'),
      startLine: skippedLines + 1,
      mtimeMs: info.mtimeMs,
    };
  } finally {
    await handle.close();
  }
}

function parseSuspectedMods(lines) {
  const suspected = new Set();
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const match = line.match(/Suspected Mods?:\s*(.+)$/iu);
    if (match) {
      const body = match[1].trim();
      if (body && !/^none$/iu.test(body)) {
        for (const part of body.split(',')) {
          const cleaned = part.trim();
          if (cleaned) suspected.add(cleaned);
        }
      }
    }
  }
  return [...suspected];
}

function analyzeTextLines(fileLabel, text, startLine, recentUpdates = []) {
  const lines = text.split(/\r?\n/u);
  const findings = [];
  const seenKeys = new Set();
  const recentModIds = new Set(
    recentUpdates
      .flatMap((u) => [u?.modId, u?.projectSlug, u?.title])
      .filter(Boolean)
      .map((v) => String(v).toLowerCase()),
  );

  const pushFinding = (finding) => {
    const key = `${finding.kind}|${finding.culpritModId ?? ''}|${finding.mixinConfig ?? ''}|${finding.targetClass ?? ''}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    findings.push(finding);
  };

  for (let idx = 0; idx < lines.length; idx += 1) {
    const line = lines[idx];
    const lineNumber = startLine + idx;

    // 1. High-confidence MixinApplyError / InvalidInjectionException / MixinTransformerError
    if (/MixinApplyError|InvalidInjectionException|MixinTransformerError|Critical injection failure/u.test(line)) {
      const windowText = lines.slice(idx, Math.min(lines.length, idx + 4)).join(' ');
      const fromModMatch = windowText.match(/from mod\s+([a-z0-9_.-]+)/iu);
      const mixinJsonMatch = windowText.match(/([a-z0-9_.-]*mixins?[a-z0-9_.-]*\.json)/iu)
        ?? windowText.match(/([a-z0-9_.-]+\.mixins\.json)/iu);
      const targetClassMatch = windowText.match(/target(?:ing)?\s+(?:class\s+)?([a-zA-Z0-9_./$]+)/u)
        ?? windowText.match(/on\s+([a-z0-9_]+(?:\.[a-z0-9_]+){2,}\.[A-Z][a-zA-Z0-9_$]*)/u);

      const mixinConfig = mixinJsonMatch?.[1] ?? null;
      let culpritModId = fromModMatch?.[1]?.toLowerCase() ?? null;
      if (!culpritModId && mixinConfig) {
        const inferred = mixinConfig.replace(/^mixins?\./iu, '').replace(/\.mixins?\.json$/iu, '').replace(/\.json$/iu, '');
        if (inferred) culpritModId = inferred.toLowerCase();
      }
      const targetClass = targetClassMatch?.[1] ?? null;
      const relatedUpdates = recentUpdates.filter((u) => {
        const hay = `${u?.modId ?? ''} ${u?.projectSlug ?? ''} ${u?.title ?? ''}`.toLowerCase();
        if (culpritModId && hay.includes(culpritModId)) return true;
        if (targetClass) {
          const pkgTokens = targetClass.toLowerCase().split(/[./$]+/u).filter((t) => t.length >= 3);
          return pkgTokens.some((tok) => recentModIds.has(tok) && hay.includes(tok));
        }
        return false;
      });

      pushFinding({
        confidence: fromModMatch || mixinConfig ? 'high' : 'medium',
        kind: 'mixin-conflict',
        culpritModId,
        mixinConfig,
        targetClass,
        file: fileLabel,
        line: lineNumber,
        excerpt: line.trim().slice(0, 260),
        relatedUpdates: relatedUpdates.map((u) => ({ title: u.title, modId: u.modId ?? null, version: u.versionNumber ?? null })),
      });
      continue;
    }

    // 2. Medium-confidence binary/ABI mismatch (NoSuchMethodError / NoSuchFieldError / IncompatibleClassChangeError)
    if (/\b(?:NoSuchMethodError|NoSuchFieldError|IncompatibleClassChangeError|AbstractMethodError)\b/u.test(line)) {
      const stackWindow = lines.slice(idx + 1, Math.min(lines.length, idx + 8)).join('\n');
      const frameMatch = stackWindow.match(/at\s+([a-z0-9_]+(?:\.[a-z0-9_]+)+\.[A-Z][a-zA-Z0-9_$]*)\./u);
      const targetClass = frameMatch?.[1] ?? null;
      const relatedUpdates = targetClass
        ? recentUpdates.filter((u) => {
          const hay = `${u?.modId ?? ''} ${u?.projectSlug ?? ''} ${u?.title ?? ''}`.toLowerCase();
          const pkgTokens = targetClass.toLowerCase().split(/[./$]+/u).filter((t) => t.length >= 3);
          return pkgTokens.some((tok) => recentModIds.has(tok) && hay.includes(tok));
        })
        : [];
      pushFinding({
        confidence: 'medium',
        kind: 'abi-mismatch',
        culpritModId: null,
        mixinConfig: null,
        targetClass,
        file: fileLabel,
        line: lineNumber,
        excerpt: line.trim().slice(0, 260),
        relatedUpdates: relatedUpdates.map((u) => ({ title: u.title, modId: u.modId ?? null, version: u.versionNumber ?? null })),
      });
    }
  }

  return { findings, suspectedMods: parseSuspectedMods(lines) };
}

/**
 * Inspects crash reports and `latest.log` generated AFTER `sinceTimestamp`
 * to attribute post-update Mixin or ABI crashes without modifying any files.
 *
 * @param {{
 *   installRoot: string,
 *   sinceTimestamp?: string | number | null,
 *   recentUpdates?: Array<{ title?: string, modId?: string, projectSlug?: string, versionNumber?: string }>,
 *   snapshotId?: string | null,
 * }} options
 */
export async function diagnosePostUpdateCrash(options = {}) {
  const installRoot = options.installRoot;
  const sinceMs = options.sinceTimestamp != null
    ? (typeof options.sinceTimestamp === 'number' ? options.sinceTimestamp : Date.parse(String(options.sinceTimestamp)))
    : 0;
  const effectiveSinceMs = Number.isFinite(sinceMs) ? sinceMs : 0;
  const recentUpdates = Array.isArray(options.recentUpdates) ? options.recentUpdates : [];

  const reportsChecked = [];
  const findings = [];
  const suspectedMods = new Set();

  // 1. Check crash-reports/crash-*.txt newer than sinceTimestamp (newest first, up to 3).
  const crashDir = join(installRoot, 'crash-reports');
  const crashEntries = await readdir(crashDir, { withFileTypes: true }).catch(() => []);
  const crashFiles = [];
  for (const entry of crashEntries) {
    if (!entry.isFile() || !/^crash-.*\.txt$/iu.test(entry.name)) continue;
    const fullPath = join(crashDir, entry.name);
    const info = await lstat(fullPath).catch(() => null);
    if (!info || info.isSymbolicLink() || !info.isFile() || info.mtimeMs < effectiveSinceMs) continue;
    crashFiles.push({ name: entry.name, fullPath, mtimeMs: info.mtimeMs });
  }
  crashFiles.sort((a, b) => b.mtimeMs - a.mtimeMs);

  for (const file of crashFiles.slice(0, 3)) {
    const read = await readTailWithLineOffset(file.fullPath, MAX_CRASH_REPORT_BYTES);
    if (!read) continue;
    const relLabel = `crash-reports/${file.name}`;
    reportsChecked.push({ file: relLabel, mtimeAt: new Date(file.mtimeMs).toISOString() });
    const parsed = analyzeTextLines(relLabel, read.text, read.startLine, recentUpdates);
    findings.push(...parsed.findings);
    for (const mod of parsed.suspectedMods) suspectedMods.add(mod);
  }

  // 2. Check logs/latest.log tail if newer than sinceTimestamp.
  const latestLogPath = join(installRoot, 'logs', 'latest.log');
  const latestLog = await readTailWithLineOffset(latestLogPath, MAX_LOG_TAIL_BYTES);
  if (latestLog && latestLog.mtimeMs >= effectiveSinceMs) {
    reportsChecked.push({ file: 'logs/latest.log', mtimeAt: new Date(latestLog.mtimeMs).toISOString() });
    const parsed = analyzeTextLines('logs/latest.log', latestLog.text, latestLog.startLine, recentUpdates);
    findings.push(...parsed.findings);
    for (const mod of parsed.suspectedMods) suspectedMods.add(mod);
  }

  return {
    readOnly: true,
    found: findings.length > 0,
    reportsChecked,
    findings,
    suspectedMods: [...suspectedMods],
    recommendedRollbackSnapshotId: findings.length > 0 ? (options.snapshotId ?? null) : null,
  };
}
