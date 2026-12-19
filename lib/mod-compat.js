// >>> rust-anything: mod-compat-rs is on. `rust-anything disable ../rust/mod-compat-rs` removes this block.
// @ts-ignore
const __rustAnything_mod_compat_rs = ((p) => p && p.env.RUST_ANYTHING_MODE !== 'old' && p.env.RUST_ANYTHING_UNIT_MOD_COMPAT !== 'original' && (() => { try { const m = p.getBuiltinModule('node:module'); const at = p.getBuiltinModule('node:path').join(import.meta.dirname, "../rust/mod-compat-rs/index.cjs"); return m.createRequire(at)(at) } catch (e) { if (p.env.RUST_ANYTHING_MODE === 'new') throw e } })())(globalThis.process)
// @ts-ignore
if (__rustAnything_mod_compat_rs) { parseForgeModsToml = __rustAnything_mod_compat_rs.parseForgeModsToml; compareModVersions = __rustAnything_mod_compat_rs.compareModVersions; evaluateFabricPredicate = __rustAnything_mod_compat_rs.evaluateFabricPredicate; evaluateVersionRange = __rustAnything_mod_compat_rs.evaluateVersionRange; collectModCompatibilityIssues = __rustAnything_mod_compat_rs.collectModCompatibilityIssues; newModCompatibilityIssues = __rustAnything_mod_compat_rs.newModCompatibilityIssues; annotationIssues = __rustAnything_mod_compat_rs.annotationIssues }
// <<< rust-anything: mod-compat-rs
/** Reads Forge-family jar metadata and checks whether a planned mod set is loadable. */

import { listZipEntries, readZipEntry } from './zip.js';

const FORGE_MOD_DESCRIPTORS = [
  'Lnet/minecraftforge/fml/common/Mod;',
  'Lnet/neoforged/fml/common/Mod;',
];
const MAX_METADATA_BYTES = 4 * 1024 * 1024;
const MAX_ANNOTATION_SCAN_BYTES = 96 * 1024 * 1024;
const ENVIRONMENT_MOD_IDS = new Set([
  'minecraft', 'forge', 'neoforge', 'fabric', 'fabricloader', 'fabric-loader',
  'quilt_loader', 'quilt-loader', 'java',
]);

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
    const length = classU4(buffer, state);
    state.offset += length;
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
const MAX_TOTAL_NESTED_JAR_BYTES = 128 * 1024 * 1024;

export function readModJarInfo(buffer, fileName = '', options = {}) {
  const nested = Boolean(options.nested);
  const depth = Number(options.depth) || 0;
  const budget = options.budget ?? { remainingBytes: MAX_TOTAL_NESTED_JAR_BYTES };
  const info = { fileName, readable: false, mods: [], dependencies: [], annotationMismatches: [] };
  let entries;
  try {
    entries = listZipEntries(buffer);
  } catch {
    return info;
  }
  const findEntry = (name) => entries.find((entry) => !entry.isDirectory && entry.name.toLowerCase() === name);
  const neoforgeTomlEntry = findEntry('meta-inf/neoforge.mods.toml');
  const tomlEntry = neoforgeTomlEntry ?? findEntry('meta-inf/mods.toml');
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
        .map((dependency) => {
          const depType = String(dependency.type ?? '').trim().toLowerCase();
          const rangeStr = String(dependency.versionRange ?? '');
          const isNeoIncompatible = depType === 'incompatible';
          const isLegacyNotCompat = rangeStr.includes('NOT-COMPATIBLE');
          const conflict = isNeoIncompatible || isLegacyNotCompat;
          const mandatory = depType
            ? depType === 'required'
            : (!conflict && dependency.mandatory !== false);
          return {
            owner: String(dependency.owner),
            modId: String(dependency.modId),
            mandatory,
            versionRange: rangeStr,
            ecosystem: neoforgeTomlEntry ? 'neoforge' : 'forge',
            conflict,
            conflictType: isNeoIncompatible ? 'neoforge-incompatible' : (isLegacyNotCompat ? 'forge-not-compatible' : null),
          };
        });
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
      const owner = info.mods[0]?.id;
      if (owner) {
        const addPredicates = (mapping, conflict) => {
          if (!mapping || typeof mapping !== 'object' || Array.isArray(mapping)) return;
          for (const [modId, rawPredicate] of Object.entries(mapping)) {
            const predicates = (Array.isArray(rawPredicate) ? rawPredicate : [rawPredicate])
              .filter((predicate) => typeof predicate === 'string' && predicate.trim().length > 0)
              .map((predicate) => predicate.trim());
            if (predicates.length === 0) continue;
            info.dependencies.push({
              owner,
              modId: String(modId),
              mandatory: !conflict,
              versionRange: predicates.join(' || '),
              ecosystem: 'fabric',
              conflict,
            });
          }
        };
        addPredicates(parsed.depends, false);
        addPredicates(parsed.breaks, true);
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
    if (hybridEntry && hybridEntry.uncompressedSize <= 96 * 1024 * 1024 && hybridEntry.uncompressedSize <= budget.remainingBytes) {
      budget.remainingBytes -= hybridEntry.uncompressedSize;
      try {
        merge(readModJarInfo(readZipEntry(buffer, hybridEntry, { maxEntryBytes: 96 * 1024 * 1024 }), fileName, { depth: depth + 1, nested, budget }), nested);
      } catch {
        // Leave the wrapper unreadable when its inner jar cannot be parsed.
      }
    }
    let nestedCount = 0;
    for (const entry of entries) {
      if (nestedCount >= 48) break;
      if (entry.isDirectory || !/^meta-inf\/(?:jarjar|jars)\/.+\.jar$/iu.test(entry.name)) continue;
      if (entry.uncompressedSize > 64 * 1024 * 1024 || entry.uncompressedSize > budget.remainingBytes) continue;
      nestedCount += 1;
      budget.remainingBytes -= entry.uncompressedSize;
      try {
        merge(readModJarInfo(readZipEntry(buffer, entry, { maxEntryBytes: 64 * 1024 * 1024 }), fileName, { depth: depth + 1, nested: true, budget }), true);
      } catch {
        // A malformed nested jar is ignored by this conservative preflight reader.
      }
    }
  }
  return info;
}

const PRERELEASE_QUALIFIERS = new Set([
  'alpha', 'beta', 'milestone', 'rc', 'snapshot', 'pre', 'preview', 'dev',
]);
const QUALIFIER_ORDER = new Map([
  ['alpha', 0], ['beta', 1], ['milestone', 2], ['rc', 3], ['snapshot', 4],
  ['pre', 4], ['preview', 4], ['dev', 5], ['ga', 8], ['final', 8], ['release', 8], ['sp', 10],
]);

// Forge uses Maven-style versions. Version strings in the wild also include MC
// prefixed builds such as 1.20.1-1.4.12 and hotfix qualifiers, so compare
// digit and word runs instead of requiring one narrow numeric grammar.
function versionTokens(value) {
  const text = String(value ?? '').trim().toLowerCase().replace(/\+.*$/u, '').replace(/^v(?=\d)/u, '');
  if (!text) return null;
  const tokens = text.match(/\d+|[a-z]+/gu);
  if (!tokens || !tokens.some((token) => /^\d+$/u.test(token))) return null;
  return tokens.map((token) => (/^\d+$/u.test(token) ? Number(token) : token));
}

function compareQualifier(left, right) {
  const leftRank = QUALIFIER_ORDER.get(left);
  const rightRank = QUALIFIER_ORDER.get(right);
  if (leftRank !== undefined && rightRank !== undefined) return leftRank - rightRank;
  if (leftRank !== undefined) return -1;
  if (rightRank !== undefined) return 1;
  return left < right ? -1 : left > right ? 1 : 0;
}

function compareVersionTokens(left, right) {
  const length = Math.max(left.length, right.length);
  for (let index = 0; index < length; index += 1) {
    const a = left[index];
    const b = right[index];
    if (a === undefined && b === undefined) return 0;
    if (typeof a === 'number' && typeof b === 'number') {
      if (a !== b) return a - b;
      continue;
    }
    if (a === undefined) {
      if (typeof b === 'number') {
        if (b !== 0) return -1;
        continue;
      }
      return PRERELEASE_QUALIFIERS.has(b) ? 1 : -1;
    }
    if (b === undefined) {
      if (typeof a === 'number') {
        if (a !== 0) return 1;
        continue;
      }
      return PRERELEASE_QUALIFIERS.has(a) ? -1 : 1;
    }
    if (typeof a === 'number') {
      return PRERELEASE_QUALIFIERS.has(b) ? 1 : -1;
    }
    if (typeof b === 'number') {
      return PRERELEASE_QUALIFIERS.has(a) ? -1 : 1;
    }
    if (a !== b) return compareQualifier(a, b);
  }
  return 0;
}

function compareVersions(left, right) {
  return compareVersionTokens(left, right);
}

/**
 * Compares two mod version strings using Forge/Maven-style tokenization.
 * Returns -1, 0, or 1 when both strings contain comparable numeric version tokens;
 * returns null when either string cannot be reliably tokenized or compared.
 */
export function compareModVersions(left, right) {
  const leftTokens = versionTokens(left);
  const rightTokens = versionTokens(right);
  if (!leftTokens || !rightTokens) return null;
  const diff = compareVersionTokens(leftTokens, rightTokens);
  return diff < 0 ? -1 : diff > 0 ? 1 : 0;
}

function startsWithTokens(tokens, prefix) {
  if (prefix.length > tokens.length) return false;
  for (let index = 0; index < prefix.length; index += 1) {
    if (tokens[index] !== prefix[index]) return false;
  }
  return true;
}

function caretUpperBound(boundRaw) {
  const clean = String(boundRaw ?? '').trim().replace(/\+.*$/u, '').replace(/^v(?=\d)/iu, '');
  const numericHead = clean.match(/^(\d+)(?:\.(\d+))?(?:\.(\d+))?/u);
  if (!numericHead) return null;
  const major = Number(numericHead[1]);
  const minor = numericHead[2] !== undefined ? Number(numericHead[2]) : null;
  const patch = numericHead[3] !== undefined ? Number(numericHead[3]) : null;
  if (major > 0 || minor === null) return [major + 1, 0, 0];
  if (minor > 0 || patch === null) return [0, minor + 1, 0];
  return [0, 0, patch + 1];
}

function tildeUpperBound(boundRaw) {
  const clean = String(boundRaw ?? '').trim().replace(/\+.*$/u, '').replace(/^v(?=\d)/iu, '');
  const numericHead = clean.match(/^(\d+)(?:\.(\d+))?/u);
  if (!numericHead) return null;
  const major = Number(numericHead[1]);
  const minor = numericHead[2] !== undefined ? Number(numericHead[2]) : null;
  if (minor === null) return [major + 1, 0, 0];
  return [major, minor + 1, 0];
}

function evaluateFabricClause(clause, actual) {
  const raw = String(clause ?? '').trim();
  if (!raw || raw === '*') return 'ok';
  let unknown = false;
  for (const term of raw.split(/\s+/u)) {
    if (term === '*') continue;
    const match = term.match(/^(>=|<=|>|<|=|\^|~)?(.+)$/u);
    if (!match) {
      unknown = true;
      continue;
    }
    const operator = match[1] ?? '=';
    const boundRaw = match[2];
    if (!match[1] && /^[^0-9v]/iu.test(boundRaw)) {
      unknown = true;
      continue;
    }
    if (/[xX*]/u.test(boundRaw)) {
      if (operator !== '=') {
        unknown = true;
        continue;
      }
      const prefix = versionTokens(boundRaw.replace(/[xX*]+/gu, ''));
      if (!prefix) {
        unknown = true;
        continue;
      }
      if (!startsWithTokens(actual, prefix)) return 'incompatible';
      continue;
    }
    const bound = versionTokens(boundRaw);
    if (!bound) {
      unknown = true;
      continue;
    }
    if (operator === '^') {
      const upper = caretUpperBound(boundRaw);
      if (!upper) {
        unknown = true;
        continue;
      }
      if (compareVersions(actual, bound) < 0 || compareVersions(actual, upper) >= 0) return 'incompatible';
      continue;
    }
    if (operator === '~') {
      const upper = tildeUpperBound(boundRaw);
      if (!upper) {
        unknown = true;
        continue;
      }
      if (compareVersions(actual, bound) < 0 || compareVersions(actual, upper) >= 0) return 'incompatible';
      continue;
    }
    const comparison = compareVersions(actual, bound);
    let matches = true;
    if (operator === '>=') matches = comparison >= 0;
    else if (operator === '<=') matches = comparison <= 0;
    else if (operator === '>') matches = comparison > 0;
    else if (operator === '<') matches = comparison < 0;
    else if (operator === '=') matches = comparison === 0;
    else {
      unknown = true;
      continue;
    }
    if (!matches) return 'incompatible';
  }
  return unknown ? 'unknown' : 'ok';
}

/**
 * Evaluates the comparator subset used by Fabric depends/breaks predicates,
 * including ^, ~, wildcards, space-separated AND terms, and || OR clauses.
 * Unsupported syntax returns "unknown" instead of producing a false block.
 */
export function evaluateFabricPredicate(predicate, version) {
  const actual = versionTokens(version);
  if (!actual) return 'unknown';
  const raw = String(predicate ?? '').trim();
  if (!raw || raw === '*') return 'ok';
  const clauses = raw.split(/\s*\|\|\s*/u).filter(Boolean);
  if (clauses.length === 0) return 'ok';
  let sawUnknown = false;
  for (const clause of clauses) {
    const result = evaluateFabricClause(clause, actual);
    if (result === 'ok') return 'ok';
    if (result === 'unknown') sawUnknown = true;
  }
  return sawUnknown ? 'unknown' : 'incompatible';
}

/**
 * Evaluates the common Forge/Maven interval syntax. Returns "unknown" for
 * syntax outside the numeric intervals this preflight can judge confidently.
 */
export function evaluateVersionRange(range, version) {
  const raw = String(range ?? '').trim();
  if (!raw || raw === '*') return 'ok';
  if (raw.includes('NOT-COMPATIBLE')) return 'incompatible';
  const versionParts = versionTokens(version);
  if (!versionParts) return 'unknown';
  const normalized = raw.replace(/\s+/gu, '');
  if (normalized[0] !== '[' && normalized[0] !== '(') {
    const exact = versionTokens(normalized);
    if (!exact) return 'unknown';
    return compareVersions(versionParts, exact) === 0 ? 'ok' : 'incompatible';
  }
  const ranges = [];
  let position = 0;
  while (position < normalized.length) {
    if (normalized[position] === ',') {
      position += 1;
      continue;
    }
    const open = normalized[position];
    if (open !== '[' && open !== '(') return 'unknown';
    let end = position + 1;
    while (end < normalized.length && normalized[end] !== ')' && normalized[end] !== ']') end += 1;
    if (end >= normalized.length) return 'unknown';
    const content = normalized.slice(position + 1, end);
    if (/[[\]()]/u.test(content)) return 'unknown';
    ranges.push({ open, close: normalized[end], content });
    position = end + 1;
  }
  if (ranges.length === 0) return 'unknown';
  let unknown = false;
  for (const interval of ranges) {
    const parts = interval.content.split(',');
    if (parts.length === 1) {
      const exact = versionTokens(parts[0]);
      if (!exact) {
        unknown = true;
        continue;
      }
      if (interval.open === '[' && interval.close === ']' && compareVersions(versionParts, exact) === 0) return 'ok';
      continue;
    }
    if (parts.length !== 2) {
      unknown = true;
      continue;
    }
    const [lowerRaw, upperRaw] = parts.map((part) => part.trim());
    const lower = lowerRaw ? versionTokens(lowerRaw) : null;
    const upper = upperRaw ? versionTokens(upperRaw) : null;
    if ((lowerRaw && !lower) || (upperRaw && !upper)) {
      unknown = true;
      continue;
    }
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
  return unknown ? 'unknown' : 'incompatible';
}

function isConflictDependency(dependency) {
  return Boolean(dependency.conflict) || String(dependency.versionRange ?? '').includes('NOT-COMPATIBLE');
}

function dependencyEvaluation(dependency, version) {
  if (dependency.ecosystem === 'fabric') {
    const result = evaluateFabricPredicate(dependency.versionRange, version);
    if (dependency.conflict) return result === 'ok' ? 'incompatible' : 'ok';
    return result;
  }
  if (isConflictDependency(dependency)) {
    if (dependency.conflictType === 'neoforge-incompatible') {
      const range = String(dependency.versionRange ?? '').trim();
      if (!range || range === '*') return 'incompatible';
      const evalRes = evaluateVersionRange(range, version);
      if (evalRes === 'ok') return 'incompatible';
      if (evalRes === 'incompatible') return 'ok';
      return 'unknown';
    }
    return evaluateVersionRange(dependency.versionRange, version) === 'incompatible' ? 'incompatible' : 'unknown';
  }
  return evaluateVersionRange(dependency.versionRange, version);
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
      if (!owners.has(dependency.owner)) continue;
      const installed = byId.get(dependency.modId);
      if (!installed) {
        if (!dependency.mandatory || isConflictDependency(dependency) || ENVIRONMENT_MOD_IDS.has(dependency.modId)) continue;
        issues.push({
          kind: 'missing-dependency',
          requester: dependency.owner,
          requesterVersion: info.mods.find((mod) => mod.id === dependency.owner)?.version ?? '',
          dependency: dependency.modId,
          requiredRange: dependency.versionRange,
          signature: `missing|${dependency.owner}|${dependency.modId}|${dependency.ecosystem ?? 'forge'}|${dependency.versionRange}`,
        });
        continue;
      }
      const isConflict = isConflictDependency(dependency);
      const evaluated = installed.map((actual) => ({ actual, result: dependencyEvaluation(dependency, actual.version) }));
      if (!isConflict) {
        // When both a top-level mod and a nested JarJar copy exist, the dependency is satisfied if any copy matches.
        if (evaluated.some((item) => item.result === 'ok' || item.result === 'unknown')) continue;
        const primary = evaluated.find((item) => !item.actual.nested) ?? evaluated[0];
        if (!primary || primary.result !== 'incompatible') continue;
        issues.push({
          kind: 'dependency',
          requester: dependency.owner,
          requesterVersion: info.mods.find((mod) => mod.id === dependency.owner)?.version ?? '',
          dependency: dependency.modId,
          actualVersion: primary.actual.version,
          requiredRange: dependency.versionRange,
          installedFile: primary.actual.fileName,
          signature: `dependency|${dependency.owner}|${dependency.modId}|${dependency.ecosystem ?? 'forge'}|${dependency.versionRange}`,
        });
      } else {
        const hit = evaluated.find((item) => item.result === 'incompatible' && !item.actual.nested)
          ?? evaluated.find((item) => item.result === 'incompatible');
        if (!hit) continue;
        issues.push({
          kind: 'conflict',
          requester: dependency.owner,
          requesterVersion: info.mods.find((mod) => mod.id === dependency.owner)?.version ?? '',
          dependency: dependency.modId,
          actualVersion: hit.actual.version,
          requiredRange: dependency.versionRange,
          installedFile: hit.actual.fileName,
          signature: `conflict|${dependency.owner}|${dependency.modId}|${dependency.ecosystem ?? 'forge'}|${dependency.versionRange}`,
        });
      }
    }
  }
  return issues;
}

/** Evaluates all duplicate, missing-dependency, version-mismatch, and declared-conflict issues across mod jar infos. */
export function collectModCompatibilityIssues(infos) {
  return collectIssues(infos);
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
