// >>> rust-anything: crash-diagnose-rs is on. `rust-anything disable ../rust/crash-diagnose-rs` removes this block.
// @ts-ignore
const __rustAnything_crash_diagnose_rs = ((p) => p && p.env.RUST_ANYTHING_MODE !== 'old' && p.env.RUST_ANYTHING_UNIT_CRASH_DIAGNOSE !== 'original' && (() => { try { const m = p.getBuiltinModule('node:module'); const at = p.getBuiltinModule('node:path').join(import.meta.dirname, "../rust/crash-diagnose-rs/index.cjs"); return m.createRequire(at)(at) } catch (e) { if (p.env.RUST_ANYTHING_MODE === 'new') throw e } })())(globalThis.process)
// @ts-ignore
if (__rustAnything_crash_diagnose_rs) { analyzeCrashText = __rustAnything_crash_diagnose_rs.analyzeCrashText }
// <<< rust-anything: crash-diagnose-rs
/**
 * Strictly read-only Minecraft crash & Mixin conflict diagnostic engine.
 *
 * Design invariants:
 * - Read-only: NEVER modifies files or triggers automatic rollback.
 * - Scoped in time: inspects ONLY crash reports / latest.log modified after `sinceTimestamp`
 *   (e.g. the latest update snapshot's `createdAt`, or `0` for general instance health audits).
 * - Evidence-grounded: every finding reports exact file name, 1-based line number,
 *   verbatim excerpt, explicit confidence (`high` | `medium` | `low`), and actionable remediation.
 */

import { lstat, open, readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const MAX_LOG_TAIL_BYTES = 256 * 1024;
const MAX_CRASH_REPORT_BYTES = 512 * 1024;

const JAVA_CLASS_MAJOR_TO_VERSION = Object.freeze({
  52: 8,
  55: 11,
  60: 16,
  61: 17,
  62: 18,
  63: 19,
  64: 20,
  65: 21,
  66: 22,
  67: 23,
  68: 24,
});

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

function resolveJavaVersionFromClassMajor(major) {
  const num = Number(major);
  if (!Number.isFinite(num)) return null;
  if (JAVA_CLASS_MAJOR_TO_VERSION[num]) return JAVA_CLASS_MAJOR_TO_VERSION[num];
  if (num >= 52 && num <= 80) return num - 44;
  return null;
}

export function analyzeCrashText(fileLabel, text, startLine = 1, recentUpdates = []) {
  const lines = String(text ?? '').split(/\r?\n/u);
  const findings = [];
  const seenKeys = new Set();
  const recentModIds = new Set(
    recentUpdates
      .flatMap((u) => [u?.modId, u?.projectSlug, u?.title])
      .filter(Boolean)
      .map((v) => String(v).toLowerCase()),
  );

  const pushFinding = (finding) => {
    const key = `${finding.kind}|${finding.culpritModId ?? ''}|${finding.mixinConfig ?? ''}|${finding.targetClass ?? ''}|${finding.detailKey ?? ''}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    const { detailKey: _ignored, ...clean } = finding;
    findings.push(clean);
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
        fixIntent: culpritModId ? 'disable-mod' : 'rollback',
        remediationZh: culpritModId
          ? `检测到模组 ${culpritModId} 的 Mixin 注入冲突，建议先在智能改造中临时禁用该模组，或回滚到更新前快照。`
          : '检测到 Mixin 注入冲突，建议排查最近更新的模组或回滚到更新前快照。',
        remediationEn: culpritModId
          ? `Mixin injection conflict involving mod "${culpritModId}". Temporarily disable it or roll back to the pre-update snapshot.`
          : 'Mixin injection conflict detected. Check recently updated mods or roll back to the pre-update snapshot.',
      });
      continue;
    }

    // 2. High-confidence Java Version Mismatch (UnsupportedClassVersionError)
    if (/\bUnsupportedClassVersionError\b/u.test(line)) {
      const windowText = lines.slice(idx, Math.min(lines.length, idx + 3)).join(' ');
      const majorMatch = windowText.match(/class file version\s+(\d+)(?:\.\d+)?/iu);
      const runtimeMatch = windowText.match(/recognizes class file versions up to\s+(\d+)(?:\.\d+)?/iu);
      const requiredJava = resolveJavaVersionFromClassMajor(majorMatch?.[1]);
      const currentJava = resolveJavaVersionFromClassMajor(runtimeMatch?.[1]);
      pushFinding({
        confidence: 'high',
        kind: 'java-version-mismatch',
        culpritModId: null,
        mixinConfig: null,
        targetClass: null,
        detailKey: `${requiredJava ?? ''}-${currentJava ?? ''}`,
        requiredJava,
        currentJava,
        file: fileLabel,
        line: lineNumber,
        excerpt: line.trim().slice(0, 260),
        relatedUpdates: [],
        fixIntent: 'check-java',
        remediationZh: requiredJava
          ? `当前实例需要 Java ${requiredJava}${currentJava ? `（当前运行环境为 Java ${currentJava}）` : ''}，请在启动器版本设置中切换至 Java ${requiredJava}。`
          : 'Java 运行时版本过低，与模组或 Minecraft 版本不匹配，请在启动器中切换到 Java 17 或 Java 21。',
        remediationEn: requiredJava
          ? `This instance requires Java ${requiredJava}${currentJava ? ` (current runtime is Java ${currentJava})` : ''}. Switch the Java runtime in your launcher settings.`
          : 'Java runtime version is too old for the installed mods or Minecraft version. Switch to Java 17 or Java 21 in launcher settings.',
      });
      continue;
    }

    // 3. High-confidence OutOfMemoryError
    if (/\bOutOfMemoryError\b/u.test(line)) {
      const subkind = /Metaspace/iu.test(line)
        ? 'metaspace'
        : /Direct buffer memory/iu.test(line)
          ? 'direct-memory'
          : 'heap';
      pushFinding({
        confidence: 'high',
        kind: 'out-of-memory',
        culpritModId: null,
        mixinConfig: null,
        targetClass: null,
        detailKey: subkind,
        file: fileLabel,
        line: lineNumber,
        excerpt: line.trim().slice(0, 260),
        relatedUpdates: [],
        fixIntent: 'tune-memory',
        remediationZh: subkind === 'metaspace'
          ? 'JVM Metaspace 溢出，建议在启动器中移除过小的 MaxMetaspaceSize 限制并适当提高分配内存。'
          : '游戏内存不足（OutOfMemoryError），建议在启动器中适当提高最大内存分配（推荐 4–8 GB），并降低视距或启用 FerriteCore 优化。',
        remediationEn: subkind === 'metaspace'
          ? 'JVM Metaspace exhausted. Remove restrictive MaxMetaspaceSize flags and increase allocated memory.'
          : 'Minecraft ran out of memory (OutOfMemoryError). Increase max RAM allocation (4–8 GB recommended) and consider installing FerriteCore or lowering render distance.',
      });
      continue;
    }

    // 3b. High-confidence missing Sodium/Embeddium rendering engine class (e.g., Oculus installed without Embeddium)
    if (/(?:Error loading class|ClassNotFoundException|NoClassDefFoundError).*(?:net[/.]caffeinemc[/.]mods[/.]sodium|me[/.]jellysquid[/.]mods[/.]sodium)/iu.test(line)) {
      pushFinding({
        confidence: 'high',
        kind: 'missing-dependency-crash',
        culpritModId: 'embeddium',
        mixinConfig: null,
        targetClass: 'net.caffeinemc.mods.sodium.api.memory.MemoryIntrinsics',
        detailKey: 'missing-sodium-embeddium',
        file: fileLabel,
        line: lineNumber,
        excerpt: line.trim().slice(0, 260),
        relatedUpdates: [],
        fixIntent: 'fix-missing-deps',
        remediationZh: '检测到缺少 Sodium / Embeddium 渲染引擎核心类（常见于 Forge 1.20.1 安装了 Oculus 光影模组但未安装 Embeddium；注意：启动器日志可能会误报为 REI，真正原因是缺少 Embeddium）。请在智能工坊一键“修复缺失前置依赖”安装 Embeddium。',
        remediationEn: 'Missing Sodium/Embeddium rendering engine classes (typically caused by Oculus installed on Forge without Embeddium; launchers may falsely blame REI). Install Embeddium or run "Fix missing dependencies" in Smart Studio.',
      });
      continue;
    }

    // 4. High-confidence Missing Dependency Crash
    if (/\b(?:MissingModsException|ModResolutionException)\b|Mod resolution failed|Missing or unsupported mandatory dependencies/iu.test(line)) {
      const windowText = lines.slice(idx, Math.min(lines.length, idx + 8)).join(' ');
      const depMatch = windowText.match(/Mod ID:\s*['"`]?([a-z0-9_-]{2,40})['"`]?/iu)
        ?? windowText.match(/(?:Requires|needs?)\s+(?:version\s+[^\s]+\s+of\s+)?(?:mod\s+)?['"`]?([a-z0-9_-]{2,40})['"`]?/iu)
        ?? windowText.match(/missing\s+mod\s+['"`]?([a-z0-9_-]{2,40})['"`]?/iu);
      const missingId = depMatch?.[1]?.toLowerCase() ?? null;
      const ignoredWords = new Set(['any', 'or', 'and', 'of', 'version', 'that', 'which', 'mod', 'mods', 'the', 'for', 'missing', 'mandatory', 'dependencies']);
      const culpritModId = missingId && !ignoredWords.has(missingId) ? missingId : null;
      pushFinding({
        confidence: 'high',
        kind: 'missing-dependency-crash',
        culpritModId,
        mixinConfig: null,
        targetClass: null,
        detailKey: culpritModId ?? 'generic',
        file: fileLabel,
        line: lineNumber,
        excerpt: line.trim().slice(0, 260),
        relatedUpdates: [],
        fixIntent: 'fix-missing-deps',
        remediationZh: culpritModId
          ? `缺少必需前置模组或版本不符（疑似 ${culpritModId}），可在智能改造中一键执行“修复缺失前置依赖”。`
          : '存在缺失或版本不兼容的前置依赖，可在智能改造中一键执行“修复缺失前置依赖”。',
        remediationEn: culpritModId
          ? `Missing or incompatible required dependency (suspected: ${culpritModId}). Run "Fix missing dependencies" in Smart Studio.`
          : 'Missing or incompatible required mod dependencies detected. Run "Fix missing dependencies" in Smart Studio.',
      });
      continue;
    }

    // 5. High-confidence Duplicate Mod Crash
    if (/\bDuplicateModsFoundException\b|Duplicate mod IDs?|Found duplicate mod/iu.test(line)) {
      const windowText = lines.slice(idx, Math.min(lines.length, idx + 4)).join(' ');
      const modMatch = windowText.match(/(?:mod\s+id|duplicate mod)[:\s'"]+([a-z0-9_-]{2,40})/iu);
      const culpritModId = modMatch?.[1]?.toLowerCase() ?? null;
      pushFinding({
        confidence: 'high',
        kind: 'duplicate-mod-crash',
        culpritModId,
        mixinConfig: null,
        targetClass: null,
        detailKey: culpritModId ?? 'generic',
        file: fileLabel,
        line: lineNumber,
        excerpt: line.trim().slice(0, 260),
        relatedUpdates: [],
        fixIntent: 'dedupe-mods',
        remediationZh: culpritModId
          ? `检测到重复安装的模组（${culpritModId}），请在实例体检中清理重复 JAR 文件并仅保留最新版本。`
          : '检测到重复的 modId，请检查 mods 目录并删除旧版本的重复 JAR 文件。',
        remediationEn: culpritModId
          ? `Duplicate mod "${culpritModId}" detected. Remove the older duplicate JAR file from the mods folder.`
          : 'Duplicate mod IDs detected. Remove older duplicate JAR files from the mods folder.',
      });
      continue;
    }

    // 6. High-confidence GPU / OpenGL / Native Driver Crash
    if (/GLFW error|Pixel format not accelerated|WGL:\s*The driver does not appear to support OpenGL|(?:nvoglv64|atio6axx|ig9icd64|igxeicd64|amdocl64)\.(?:dll|so)/iu.test(line)) {
      pushFinding({
        confidence: 'high',
        kind: 'gpu-opengl-crash',
        culpritModId: null,
        mixinConfig: null,
        targetClass: null,
        detailKey: 'gpu-opengl',
        file: fileLabel,
        line: lineNumber,
        excerpt: line.trim().slice(0, 260),
        relatedUpdates: [],
        fixIntent: 'tune-gpu',
        remediationZh: '检测到显卡驱动或 OpenGL 上下文崩溃，建议更新独显驱动、确认游戏运行在独立显卡上，并暂时关闭高负载光影包重试。',
        remediationEn: 'GPU driver or OpenGL context crash detected. Update your graphics driver, ensure Minecraft uses the dedicated GPU, and test with shaders disabled.',
      });
      continue;
    }

    // 7. Medium-confidence binary/ABI mismatch (NoSuchMethodError / NoSuchFieldError / IncompatibleClassChangeError)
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
        fixIntent: 'rollback',
        remediationZh: '检测到模组接口版本不匹配（ABI 变更），通常由主模组与其附属/前置版本不同步引起，建议更新对应附属模组或回滚快照。',
        remediationEn: 'Binary/ABI version mismatch detected, usually caused by a mod and its addon or library being out of sync. Update the mismatched addon or roll back the snapshot.',
      });
    }
  }

  return { findings, suspectedMods: parseSuspectedMods(lines) };
}

/**
 * Inspects crash reports and `latest.log` generated AFTER `sinceTimestamp`
 * to attribute Mixin, ABI, Java, OOM, Dependency, Duplicate-Mod, or GPU crashes
 * without modifying any files.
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
    const parsed = analyzeCrashText(relLabel, read.text, read.startLine, recentUpdates);
    findings.push(...parsed.findings);
    for (const mod of parsed.suspectedMods) suspectedMods.add(mod);
  }

  // 2. Check logs/latest.log tail if newer than sinceTimestamp.
  const latestLogPath = join(installRoot, 'logs', 'latest.log');
  const latestLog = await readTailWithLineOffset(latestLogPath, MAX_LOG_TAIL_BYTES);
  if (latestLog && latestLog.mtimeMs >= effectiveSinceMs) {
    reportsChecked.push({ file: 'logs/latest.log', mtimeAt: new Date(latestLog.mtimeMs).toISOString() });
    const parsed = analyzeCrashText('logs/latest.log', latestLog.text, latestLog.startLine, recentUpdates);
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
