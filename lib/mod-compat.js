/** Reads Forge-family jar metadata and checks whether a planned mod set is loadable. */

import { listZipEntries, readZipEntry } from './zip.js';

const FORGE_MOD_DESCRIPTORS = [
  'Lnet/minecraftforge/fml/common/Mod;',
  'Lnet/neoforged/fml/common/Mod;',
];
const MAX_METADATA_BYTES = 4 * 1024 * 1024;
const MAX_ANNOTATION_SCAN_BYTES = 96 * 1024 * 1024;

function stripInlineComment(line) {
  let quote = null;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (quote) {
      if (char === '\\' && quote === '"') index += 1;
      else if (char === quote) quote = null;
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === '#') {
      return line.slice(0, index);
    }
  }
  return line;
}

function stripTomlQuotes(value) {
  const text = String(value ?? '').trim();
  if (text.length >= 2 && text.startsWith('"') && text.endsWith('"')) {
    try {
      return JSON.parse(text);
    } catch {
      return text.slice(1, -1);
    }
  }
  if (text.length >= 2 && text.startsWith("'") && text.endsWith("'")) return text.slice(1, -1);
  return text;
}

function parseTomlScalar(raw) {
  const text = String(raw ?? '').trim();
  if (text === 'true') return true;
  if (text === 'false') return false;
  if (text.startsWith('"') || text.startsWith("'")) return stripTomlQuotes(text);
  const numeric = Number(text);
  return Number.isFinite(numeric) && text !== '' ? numeric : text;
}

/** Extracts [[mods]] and [[dependencies.<owner>]] entries from a Forge mods.toml. */
export function parseForgeModsToml(text) {
  const result = { modLoader: '', loaderVersion: '', mods: [], dependencies: [] };
  let block = null;
  let multilineDelimiter = null;
  for (const rawLine of String(text ?? '').replace(/^\uFEFF/u, '').split(/\r?\n/u)) {
    let line = rawLine;
    if (multilineDelimiter) {
      const close = line.indexOf(multilineDelimiter);
      if (close < 0) continue;
      line = line.slice(close + multilineDelimiter.length);
      multilineDelimiter = null;
    }
    line = line.trim();
    if (!line || line.startsWith('#')) continue;
    if (line.startsWith('[[')) line = stripInlineComment(line).trim();
    if (line.startsWith('[[') && line.endsWith(']]')) {
      const section = line.slice(2, -2).trim();
      block = null;
      if (section === 'mods') {
        block = { type: 'mod', value: {} };
        result.mods.push(block.value);
      } else if (section.startsWith('dependencies.')) {
        block = { type: 'dep', value: { owner: stripTomlQuotes(section.slice('dependencies.'.length)) } };
        result.dependencies.push(block.value);
      }
      continue;
    }
    if (line.startsWith('[')) {
      block = null;
      continue;
    }
    const equals = line.indexOf('=');
    if (equals < 0) continue;
    const key = line.slice(0, equals).trim();
    let valueRaw = line.slice(equals + 1).trim();
    if (valueRaw.startsWith("'''") || valueRaw.startsWith('"""')) {
      const delimiter = valueRaw.slice(0, 3);
      const rest = valueRaw.slice(3);
      const close = rest.indexOf(delimiter);
      if (close >= 0) valueRaw = rest.slice(0, close);
      else {
        valueRaw = rest;
        multilineDelimiter = delimiter;
      }
    } else {
      valueRaw = stripInlineComment(valueRaw).trim();
    }
    const value = parseTomlScalar(valueRaw);
    if (!block) {
      if (key === 'modLoader') result.modLoader = String(value);
      else if (key === 'loaderVersion') result.loaderVersion = String(value);
    } else {
      block.value[key] = value;
    }
  }
  return result;
}

function manifestValue(text, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
  const match = String(text ?? '').match(new RegExp(`^${escaped}\\s*:\\s*(.+)$`, 'imu'));
  return match?.[1]?.trim() ?? null;
}

function classU2(buffer, state) {
  const value = buffer.readUInt16BE(state.offset);
  state.offset += 2;
  return value;
}

function classU4(buffer, state) {
  const value = buffer.readUInt32BE(state.offset);
  state.offset += 4;
  return value;
}

function skipClassMember(buffer, state) {
  state.offset += 6;
  const attributes = classU2(buffer, state);
  for (let index = 0; index < attributes; index += 1) {
    state.offset += 2;
    state.offset += classU4(buffer, state) + 4;
  }
}

function readElementValue(buffer, state, constantPool) {
  const tag = String.fromCharCode(buffer[state.offset]);
  state.offset += 1;
  if (tag === 's') return constantPool[classU2(buffer, state)]?.value ?? null;
  if (tag === 'c') { classU2(buffer, state); return null; }
  if (tag === 'e') { classU2(buffer, state); classU2(buffer, state); return null; }
  if (tag === '@') { readAnnotation(buffer, state, constantPool, null); return null; }
  if (tag === '[') {
    const count = classU2(buffer, state);
    for (let index = 0; index < count; index += 1) readElementValue(buffer, state, constantPool);
    return null;
  }
  state.offset += 2;
  return null;
}

function readAnnotation(buffer, state, constantPool, collected) {
  const type = constantPool[classU2(buffer, state)]?.value ?? '';
  const pairs = classU2(buffer, state);
  let value = null;
  for (let index = 0; index < pairs; index += 1) {
    const name = constantPool[classU2(buffer, state)]?.value ?? '';
    const element = readElementValue(buffer, state, constantPool);
    if (name === 'value' && typeof element === 'string') value = element;
  }
  if (collected && FORGE_MOD_DESCRIPTORS.includes(type) && value) collected.push(value);
}

/** Finds @Mod annotation values used by classes in a jar. */
export function findModAnnotationValues(buffer) {
  let entries;
  try {
    entries = listZipEntries(buffer);
  } catch {
    return [];
  }
  const found = [];
  let scanned = 0;
  for (const entry of entries) {
    if (entry.isDirectory || !entry.name.toLowerCase().endsWith('.class')) continue;
    if (scanned + entry.uncompressedSize > MAX_ANNOTATION_SCAN_BYTES) continue;
    let bytes;
    try {
      bytes = readZipEntry(buffer, entry, { maxEntryBytes: MAX_METADATA_BYTES });
    } catch {
      continue;
    }
    scanned += bytes.length;
    if (!FORGE_MOD_DESCRIPTORS.some((descriptor) => bytes.includes(descriptor))) continue;
    try {
      const state = { offset: 0 };
      if (classU4(bytes, state) !== 0xcafebabe) continue;
      state.offset += 4;
      const count = classU2(bytes, state);
      const constantPool = [null];
      for (let index = 1; index < count; index += 1) {
        const tag = bytes[state.offset];
        state.offset += 1;
        if (tag === 1) {
          const length = classU2(bytes, state);
          constantPool.push({ value: bytes.toString('utf8', state.offset, state.offset + length) });
          state.offset += length;
        } else if (tag === 3 || tag === 4) {
          state.offset += 4;
          constantPool.push(null);
        } else if (tag === 5 || tag === 6) {
          state.offset += 8;
          constantPool.push(null, null);
          index += 1;
        } else if (tag === 7 || tag === 8 || tag === 16 || tag === 19 || tag === 20) {
          classU2(bytes, state);
          constantPool.push(null);
        } else if (tag === 9 || tag === 10 || tag === 11 || tag === 12 || tag === 17 || tag === 18) {
          state.offset += 4;
          constantPool.push(null);
        } else if (tag === 15) {
          state.offset += 3;
          constantPool.push(null);
        } else {
          throw new Error('unsupported constant pool tag');
        }
      }
      state.offset += 6;
      const interfaces = classU2(bytes, state);
      state.offset += interfaces * 2;
      const fields = classU2(bytes, state);
      for (let index = 0; index < fields; index += 1) skipClassMember(bytes, state);
      const methods = classU2(bytes, state);
      for (let index = 0; index < methods; index += 1) skipClassMember(bytes, state);
      const attributes = classU2(bytes, state);
      for (let index = 0; index < attributes; index += 1) {
        const name = constantPool[classU2(bytes, state)]?.value;
        const length = classU4(bytes, state);
        const end = state.offset + length;
        if (name === 'RuntimeVisibleAnnotations') {
          const annotations = classU2(bytes, state);
          for (let annotation = 0; annotation < annotations; annotation += 1) readAnnotation(bytes, state, constantPool, found);
        }
        state.offset = end;
      }
    } catch {
      // A malformed or newer class format is skipped; the validator remains conservative.
    }
  }
  return [...new Set(found)];
}

/**
 * Reads mod ids, versions, dependencies, and @Mod mismatches from one jar buffer.
 * Loader-hybrid jars wrap the real mod in META-INF/mod.jar; Forge JarJar jars carry
 * libraries under META-INF/jarjar (or META-INF/jars). Both are followed recursively.
 */
export function readModJarInfo(buffer, fileName = '', options = {}) {
  const nested = Boolean(options.nested);
  const depth = Number(options.depth) || 0;
  const info = { fileName, readable: false, mods: [], dependencies: [], annotationMismatches: [] };
  let entries;
  try {
    entries = listZipEntries(buffer);
  } catch {
    return info;
  }
  const findEntry = (name) => entries.find((entry) => !entry.isDirectory && entry.name.toLowerCase() === name);
  const tomlEntry = findEntry('meta-inf/mods.toml');
  const fabricEntry = tomlEntry ? null : findEntry('fabric.mod.json');
  if (tomlEntry) {
    let parsed = null;
    let manifestVersion = null;
    try {
      parsed = parseForgeModsToml(readZipEntry(buffer, tomlEntry, { maxEntryBytes: MAX_METADATA_BYTES }).toString('utf8'));
      const manifestEntry = findEntry('meta-inf/manifest.mf');
      if (manifestEntry) manifestVersion = manifestValue(readZipEntry(buffer, manifestEntry, { maxEntryBytes: MAX_METADATA_BYTES }).toString('utf8'), 'Implementation-Version');
    } catch {
      parsed = null;
    }
    if (parsed) {
      info.mods = parsed.mods
        .filter((mod) => mod.modId)
        .map((mod) => ({
          id: String(mod.modId),
          name: String(mod.displayName ?? mod.modId),
          version: String(mod.version ?? '').replace('${file.jarVersion}', manifestVersion ?? '').trim(),
          nested,
        }));
      info.dependencies = parsed.dependencies
        .filter((dependency) => dependency.owner && dependency.modId)
        .map((dependency) => ({
          owner: String(dependency.owner),
          modId: String(dependency.modId),
          mandatory: dependency.mandatory !== false,
          versionRange: String(dependency.versionRange ?? ''),
        }));
    }
  } else if (fabricEntry) {
    try {
      const manifestEntry = findEntry('meta-inf/manifest.mf');
      const manifest = manifestEntry ? readZipEntry(buffer, manifestEntry, { maxEntryBytes: MAX_METADATA_BYTES }).toString('utf8') : '';
      const parsed = JSON.parse(readZipEntry(buffer, fabricEntry, { maxEntryBytes: MAX_METADATA_BYTES }).toString('utf8'));
      const manifestVersion = manifestValue(manifest, 'Implementation-Version');
      if (typeof parsed?.id === 'string' && parsed.id) {
        info.mods = [{
          id: parsed.id,
          name: String(parsed.name ?? parsed.id),
          version: String(parsed.version ?? '').replace('${version}', manifestVersion ?? '').trim(),
          nested,
        }];
      }
    } catch {
      // Malformed Fabric metadata is left for the loader to report.
    }
  }
  if (info.mods.length > 0 && tomlEntry) {
    const declared = new Set(info.mods.map((mod) => mod.id));
    for (const annotationId of findModAnnotationValues(buffer)) {
      if (!declared.has(annotationId)) {
        info.annotationMismatches.push({ annotationId, declaredIds: [...declared], fileName });
      }
    }
  }
  info.readable = info.mods.length > 0;
  if (depth < 2) {
    const merge = (child, childNested) => {
      for (const mod of child.mods) {
        info.mods.push({ ...mod, nested: childNested || mod.nested });
      }
      info.dependencies.push(...child.dependencies);
      info.annotationMismatches.push(...child.annotationMismatches);
      if (child.readable) info.readable = true;
    };
    // A loader-hybrid wrapper represents one mod; its inner mod stays top-level for duplicate checks.
    const hybridEntry = findEntry('meta-inf/mod.jar');
    if (hybridEntry && hybridEntry.uncompressedSize <= 96 * 1024 * 1024) {
      try {
        merge(readModJarInfo(readZipEntry(buffer, hybridEntry, { maxEntryBytes: 96 * 1024 * 1024 }), fileName, { depth: depth + 1, nested }), nested);
      } catch {
        // Leave the wrapper unreadable when its inner jar cannot be parsed.
      }
    }
    let nestedCount = 0;
    for (const entry of entries) {
      if (nestedCount >= 48) break;
      if (entry.isDirectory || !/^meta-inf\/(?:jarjar|jars)\/.+\.jar$/iu.test(entry.name)) continue;
      if (entry.uncompressedSize > 64 * 1024 * 1024) continue;
      nestedCount += 1;
      try {
        merge(readModJarInfo(readZipEntry(buffer, entry, { maxEntryBytes: 64 * 1024 * 1024 }), fileName, { depth: depth + 1, nested: true }), true);
      } catch {
        // A malformed nested jar is ignored by this conservative preflight reader.
      }
    }
  }
  return info;
}

function comparableVersion(value) {
  const match = String(value ?? '').trim().match(/^(\d+(?:\.\d+)*)(?:[-._+]([A-Za-z][A-Za-z0-9._-]*))?$/u);
  if (!match) return null;
  const qualifier = (match[2] ?? '').toLowerCase();
  const qualifierRank = !qualifier ? 0 : /^(?:alpha|beta|milestone|rc|snapshot|pre|preview|dev)/u.test(qualifier) ? -1 : 1;
  return { numbers: match[1].split('.').map(Number), qualifierRank };
}

function compareVersions(left, right) {
  const length = Math.max(left.numbers.length, right.numbers.length);
  for (let index = 0; index < length; index += 1) {
    const a = left.numbers[index] ?? 0;
    const b = right.numbers[index] ?? 0;
    if (a !== b) return a - b;
  }
  return left.qualifierRank - right.qualifierRank;
}

/**
 * Evaluates the common Forge/Maven interval syntax. Returns "unknown" for
 * syntax outside the numeric intervals this preflight can judge confidently.
 */
export function evaluateVersionRange(range, version) {
  const raw = String(range ?? '').trim();
  if (!raw || raw === '*') return 'ok';
  if (raw.includes('NOT-COMPATIBLE')) return 'incompatible';
  const normalized = raw.replace(/\s+/gu, '');
  const versionParts = comparableVersion(version);
  if (!versionParts) return 'unknown';
  const ranges = [];
  const pattern = /[[(]([^[\]()]*)[\])]/gu;
  let match;
  let consumed = 0;
  while ((match = pattern.exec(normalized))) {
    if (match.index !== consumed) return 'unknown';
    consumed = pattern.lastIndex;
    ranges.push({ open: normalized[match.index], close: normalized[match.index + match[0].length - 1], content: match[1] });
  }
  if (consumed !== normalized.length || ranges.length === 0) return 'unknown';
  for (const interval of ranges) {
    const parts = interval.content.split(',');
    if (parts.length === 1) {
      const exact = comparableVersion(parts[0]);
      if (exact && interval.open === '[' && interval.close === ']' && compareVersions(versionParts, exact) === 0) return 'ok';
      continue;
    }
    if (parts.length !== 2) return 'unknown';
    const [lowerRaw, upperRaw] = parts.map((part) => part.trim());
    const lower = lowerRaw ? comparableVersion(lowerRaw) : null;
    const upper = upperRaw ? comparableVersion(upperRaw) : null;
    if ((lowerRaw && !lower) || (upperRaw && !upper)) return 'unknown';
    let inside = true;
    if (lower) {
      const comparison = compareVersions(versionParts, lower);
      if (comparison < 0 || (comparison === 0 && interval.open === '(')) inside = false;
    }
    if (inside && upper) {
      const comparison = compareVersions(versionParts, upper);
      if (comparison > 0 || (comparison === 0 && interval.close === ')')) inside = false;
    }
    if (inside) return 'ok';
  }
  return 'incompatible';
}

function collectIssues(infos) {
  const issues = [];
  const byId = new Map();
  for (const info of infos) {
    for (const mod of info.mods) {
      if (!byId.has(mod.id)) byId.set(mod.id, []);
      byId.get(mod.id).push({ ...mod, fileName: info.fileName });
    }
  }
  for (const [modId, versions] of byId) {
    const topLevel = versions.filter((item) => !item.nested);
    if (topLevel.length > 1) {
      issues.push({ kind: 'duplicate', modId, files: topLevel.map((item) => item.fileName), signature: `duplicate|${modId}` });
    }
  }
  for (const info of infos) {
    const owners = new Set(info.mods.map((mod) => mod.id));
    for (const dependency of info.dependencies) {
      if (!owners.has(dependency.owner) || !byId.has(dependency.modId)) continue;
      const installed = byId.get(dependency.modId);
      for (const actual of installed) {
        const result = evaluateVersionRange(dependency.versionRange, actual.version);
        if (result !== 'incompatible') continue;
        issues.push({
          kind: dependency.versionRange.includes('NOT-COMPATIBLE') ? 'conflict' : 'dependency',
          requester: dependency.owner,
          requesterVersion: info.mods.find((mod) => mod.id === dependency.owner)?.version ?? '',
          dependency: dependency.modId,
          actualVersion: actual.version,
          requiredRange: dependency.versionRange,
          installedFile: actual.fileName,
          signature: `${dependency.versionRange.includes('NOT-COMPATIBLE') ? 'conflict' : 'dependency'}|${dependency.owner}|${dependency.modId}|${dependency.versionRange}`,
        });
      }
    }
  }
  return issues;
}

/** Returns only compatibility issues introduced by a proposed mod-set change. */
export function newModCompatibilityIssues(beforeInfos, afterInfos) {
  const before = new Set(collectIssues(beforeInfos).map((issue) => issue.signature));
  return collectIssues(afterInfos).filter((issue) => !before.has(issue.signature));
}

/** Human-readable release-blocking annotations found in candidate jars. */
export function annotationIssues(modInfos) {
  return modInfos.flatMap((info) => info.annotationMismatches.map((mismatch) => ({
    kind: 'annotation',
    fileName: info.fileName,
    annotationId: mismatch.annotationId,
    declaredIds: mismatch.declaredIds,
    signature: `annotation|${info.fileName}|${mismatch.annotationId}`,
  })));
}
