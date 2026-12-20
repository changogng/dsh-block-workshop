// >>> rust-anything: zip-rs is on. `rust-anything disable ../rust/zip-rs` removes this block.
// @ts-ignore
const __rustAnything_zip_rs = ((p) => p && p.env.RUST_ANYTHING_MODE !== 'old' && p.env.RUST_ANYTHING_UNIT_ZIP !== 'original' && (() => { try { const m = p.getBuiltinModule('node:module'); const at = p.getBuiltinModule('node:path').join(import.meta.dirname, "../rust/zip-rs/index.cjs"); return m.createRequire(at)(at) } catch (e) { if (p.env.RUST_ANYTHING_MODE === 'new') throw e } })())(globalThis.process)
// @ts-ignore
if (__rustAnything_zip_rs) { validateZipLimits = __rustAnything_zip_rs.validateZipLimits }
// <<< rust-anything: zip-rs
/** Small ZIP reader for modpack overrides and world archives (store and deflate only). */

import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import { PclBoxError } from './errors.js';
import { assertNotSymlink, assertPathInside, normalizeZipPath, safeFileName } from './fs-utils.js';
import { DEFAULT_MAX_ARCHIVE_ENTRIES, DEFAULT_MAX_ARCHIVE_BYTES } from './constants.js';

const EOCD_SIG = 0x06054b50;
const CENTRAL_SIG = 0x02014b50;
const LOCAL_SIG = 0x04034b50;
const UINT32_MAX = 0xffffffff;

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    table[index] = value >>> 0;
  }
  return table;
})();

/** @param {Uint8Array} data */
export function crc32(data) {
  let value = 0xffffffff;
  for (let index = 0; index < data.length; index += 1) {
    value = CRC_TABLE[(value ^ data[index]) & 0xff] ^ (value >>> 8);
  }
  return (value ^ 0xffffffff) >>> 0;
}

/** Reads the central directory and returns normalized entry metadata. */
export function listZipEntries(buffer) {
  if (!Buffer.isBuffer(buffer)) buffer = Buffer.from(buffer);
  if (buffer.length < 22) throw new PclBoxError('BAD_ARCHIVE', '压缩包太小，不是有效的 ZIP 文件。');
  const minimum = Math.max(0, buffer.length - 65557);
  let eocd = -1;
  let fallbackEocd = -1;
  for (let offset = buffer.length - 22; offset >= minimum; offset -= 1) {
    if (buffer.readUInt32LE(offset) === EOCD_SIG) {
      const commentLength = buffer.readUInt16LE(offset + 20);
      if (offset + 22 + commentLength === buffer.length) {
        if (fallbackEocd < 0) fallbackEocd = offset;
        const candEntries = buffer.readUInt16LE(offset + 10);
        const candSize = buffer.readUInt32LE(offset + 12);
        const candOffset = buffer.readUInt32LE(offset + 16);
        const validCd = candEntries === 0xffff || candSize === UINT32_MAX || candOffset === UINT32_MAX
          || (candOffset + candSize <= offset && (candEntries === 0 || (candOffset + 4 <= offset && buffer.readUInt32LE(candOffset) === CENTRAL_SIG)));
        if (validCd) {
          eocd = offset;
          break;
        }
      }
    }
  }
  if (eocd < 0) eocd = fallbackEocd;
  if (eocd < 0) throw new PclBoxError('BAD_ARCHIVE', '找不到 ZIP 目录记录。');
  const disk = buffer.readUInt16LE(eocd + 4);
  const centralDisk = buffer.readUInt16LE(eocd + 6);
  const diskEntries = buffer.readUInt16LE(eocd + 8);
  const entryCount = buffer.readUInt16LE(eocd + 10);
  const centralSize = buffer.readUInt32LE(eocd + 12);
  const centralOffset = buffer.readUInt32LE(eocd + 16);
  if (disk !== 0 || centralDisk !== 0 || diskEntries !== entryCount) throw new PclBoxError('BAD_ARCHIVE', '不支持分卷 ZIP 压缩包。');
  if (entryCount === 0xffff || centralSize === UINT32_MAX || centralOffset === UINT32_MAX) {
    throw new PclBoxError('ZIP64_UNSUPPORTED', '此 ZIP64 压缩包过大，当前版本暂不支持。');
  }
  if (centralOffset + centralSize > eocd) throw new PclBoxError('BAD_ARCHIVE', 'ZIP 目录记录已损坏。');

  const entries = [];
  let offset = centralOffset;
  for (let index = 0; index < entryCount; index += 1) {
    if (offset + 46 > buffer.length || buffer.readUInt32LE(offset) !== CENTRAL_SIG) {
      throw new PclBoxError('BAD_ARCHIVE', 'ZIP 中央目录条目已损坏。');
    }
    const flags = buffer.readUInt16LE(offset + 8);
    const method = buffer.readUInt16LE(offset + 10);
    const crc = buffer.readUInt32LE(offset + 16);
    const compressedSize = buffer.readUInt32LE(offset + 20);
    const uncompressedSize = buffer.readUInt32LE(offset + 24);
    const nameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const externalAttributes = buffer.readUInt32LE(offset + 38);
    const localHeaderOffset = buffer.readUInt32LE(offset + 42);
    if (compressedSize === UINT32_MAX || uncompressedSize === UINT32_MAX || localHeaderOffset === UINT32_MAX) {
      throw new PclBoxError('ZIP64_UNSUPPORTED', '此 ZIP64 压缩包过大，当前版本暂不支持。');
    }
    if (offset + 46 + nameLength + extraLength + commentLength > buffer.length) {
      throw new PclBoxError('BAD_ARCHIVE', 'ZIP 中央目录名称已损坏。');
    }
    const rawName = buffer.subarray(offset + 46, offset + 46 + nameLength).toString('utf8');
    const unixMode = (externalAttributes >>> 16) & 0xffff;
    const isDirectory = rawName.endsWith('/') || rawName.endsWith('\\');
    entries.push({
      name: normalizeZipPath(rawName),
      rawName,
      flags,
      method,
      crc,
      compressedSize,
      uncompressedSize,
      localHeaderOffset,
      isDirectory,
      isSymlink: (unixMode & 0o170000) === 0o120000,
      unixMode,
    });
    offset += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

/** Checks structural limits before decompressing any entry. */
export function validateZipLimits(entries, options = {}) {
  const maxEntries = options.maxEntries ?? DEFAULT_MAX_ARCHIVE_ENTRIES;
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_ARCHIVE_BYTES;
  if (entries.length > maxEntries) {
    throw new PclBoxError('ARCHIVE_TOO_LARGE', `压缩包条目超过上限（${maxEntries}）。`);
  }
  let total = 0;
  for (const entry of entries) {
    if (entry.flags & 1) throw new PclBoxError('ENCRYPTED_ARCHIVE', '不支持加密 ZIP 压缩包。');
    if (entry.isSymlink) throw new PclBoxError('UNSAFE_ARCHIVE_PATH', `压缩包包含符号链接：${entry.rawName}`);
    if (entry.method !== 0 && entry.method !== 8) {
      throw new PclBoxError('ZIP_UNSUPPORTED_METHOD', `压缩包使用了不支持的压缩算法（${entry.method}）。`);
    }
    total += entry.uncompressedSize;
    if (total > maxBytes) {
      throw new PclBoxError('ARCHIVE_TOO_LARGE', '压缩包解压后的总大小超过上限。');
    }
  }
  return total;
}

/** Decompresses one entry and verifies its size and CRC. */
export function readZipEntry(buffer, entry, options = {}) {
  if (entry.isDirectory) return Buffer.alloc(0);
  if (entry.flags & 1) throw new PclBoxError('ENCRYPTED_ARCHIVE', '不支持加密 ZIP 压缩包。');
  if (entry.isSymlink) throw new PclBoxError('UNSAFE_ARCHIVE_PATH', `压缩包包含符号链接：${entry.rawName}`);
  const maxEntryBytes = options.maxEntryBytes ?? DEFAULT_MAX_ARCHIVE_BYTES;
  if (entry.uncompressedSize > maxEntryBytes) {
    throw new PclBoxError('ARCHIVE_TOO_LARGE', `压缩包中的文件过大：${entry.rawName}`);
  }
  if (entry.method === 0 && entry.compressedSize !== entry.uncompressedSize) {
    throw new PclBoxError('BAD_ARCHIVE', `存储条目的压缩与解压大小不一致：${entry.rawName}`);
  }
  const local = entry.localHeaderOffset;
  if (local + 30 > buffer.length || buffer.readUInt32LE(local) !== LOCAL_SIG) {
    throw new PclBoxError('BAD_ARCHIVE', `ZIP 文件头已损坏：${entry.rawName}`);
  }
  const nameLength = buffer.readUInt16LE(local + 26);
  const extraLength = buffer.readUInt16LE(local + 28);
  const start = local + 30 + nameLength + extraLength;
  const end = start + entry.compressedSize;
  if (end > buffer.length) throw new PclBoxError('BAD_ARCHIVE', `ZIP 文件数据不完整：${entry.rawName}`);
  const compressed = buffer.subarray(start, end);
  let result;
  if (entry.method === 0) {
    result = Buffer.from(compressed);
  } else if (entry.method === 8) {
    try {
      result = inflateRawSync(compressed, { maxOutputLength: Math.max(1, entry.uncompressedSize) });
    } catch (error) {
      throw new PclBoxError('BAD_ARCHIVE', `解压失败：${entry.rawName}`, { details: { cause: String(error) } });
    }
  } else {
    throw new PclBoxError('ZIP_UNSUPPORTED_METHOD', `不支持的 ZIP 压缩算法（${entry.method}）。`);
  }
  if (result.length !== entry.uncompressedSize) {
    throw new PclBoxError('BAD_ARCHIVE', `解压后的大小与目录不一致：${entry.rawName}`);
  }
  if (crc32(result) !== entry.crc) {
    throw new PclBoxError('BAD_ARCHIVE', `CRC 校验失败：${entry.rawName}`);
  }
  return result;
}

/**
 * Extracts selected entries below destination using transformed relative paths.
 * The caller decides whether destination is a staging directory.
 */
export async function extractZipEntries(buffer, entries, destination, transformName, options = {}) {
  const root = resolve(destination);
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_ARCHIVE_BYTES;
  await mkdir(root, { recursive: true });
  let count = 0;
  let bytes = 0;
  for (const entry of entries) {
    if (entry.isDirectory) continue;
    const relative = transformName(entry);
    if (relative == null) continue;
    const target = resolve(root, relative);
    assertPathInside(root, target, 'archive entry');
    const data = readZipEntry(buffer, entry, options);
    if (bytes + data.length > maxBytes) {
      throw new PclBoxError('ARCHIVE_TOO_LARGE', '压缩包解压后的总大小超过上限。');
    }
    await mkdir(dirname(target), { recursive: true });
    await assertNotSymlink(target, 'archive entry');
    if (options.overwrite) await rm(target, { force: true });
    await writeFile(target, data, { flag: options.overwrite ? 'w' : 'wx' });
    count += 1;
    bytes += data.length;
  }
  return { count, bytes };
}

/** Finds the level.dat prefix for a world ZIP and returns the matching entries. */
export function findWorldRoot(entries) {
  const candidates = entries
    .filter((entry) => !entry.isDirectory && (entry.name.toLowerCase() === 'level.dat' || entry.name.toLowerCase().endsWith('/level.dat')))
    .sort((left, right) => {
      const depth = left.name.split('/').length - right.name.split('/').length;
      return depth || left.name.length - right.name.length || left.name.localeCompare(right.name);
    });
  if (candidates.length === 0) {
    throw new PclBoxError('NOT_A_WORLD', '这个 ZIP 里没有找到 level.dat，无法识别为地图存档。');
  }
  const level = candidates[0];
  const prefix = level.name.toLowerCase() === 'level.dat' ? '' : `${level.name.slice(0, -'/level.dat'.length)}/`;
  const selected = entries.filter((entry) => entry.name === level.name || entry.name.startsWith(prefix));
  const suggested = prefix ? safeFileName(prefix.split('/').at(-2) ?? '', 'world') : null;
  return { prefix, entries: selected, suggestedName: suggested };
}

/** Builds a standards-compliant UTF-8 ZIP buffer (deflated when smaller, stored otherwise). */
export function buildZip(inputs) {
  const list = Array.isArray(inputs)
    ? inputs
    : Object.entries(inputs).map(([name, data]) => ({ name, data }));
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const item of list) {
    const cleanName = normalizeZipPath(item.name);
    if (!cleanName) continue;
    const nameBuf = Buffer.from(cleanName, 'utf8');
    const raw = Buffer.isBuffer(item.data) ? item.data : Buffer.from(String(item.data ?? ''), 'utf8');
    const deflated = raw.length > 64 ? deflateRawSync(raw, { level: 6 }) : null;
    const useDeflate = Boolean(deflated && deflated.length < raw.length);
    const method = useDeflate ? 8 : 0;
    const payload = useDeflate ? deflated : raw;
    const crc = crc32(raw);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(LOCAL_SIG, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(payload.length, 18);
    local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    localParts.push(local, nameBuf, payload);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(CENTRAL_SIG, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(0, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(payload.length, 20);
    central.writeUInt32LE(raw.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    centralParts.push(central, nameBuf);

    offset += local.length + nameBuf.length + payload.length;
  }

  const entryCount = centralParts.length / 2;
  if (entryCount > 0xffff || offset > 0xffffffff) {
    throw new PclBoxError('ARCHIVE_TOO_LARGE', '生成的压缩包超出标准 ZIP32 上限。');
  }
  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(EOCD_SIG, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(centralParts.length / 2, 8);
  end.writeUInt16LE(centralParts.length / 2, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);
  return Buffer.concat([...localParts, ...centralParts, end]);
}

// Rust crosses N-API as string errors; restore the PclBoxError class and machine code for the
// single Rust-backed zip function. Large byte-array arguments stay on the JavaScript path
// because JSON marker arrays would make big archives slow. Malformed arguments still throw
// TypeError, and error codes are classified only by fixed message prefixes because raw entry
// names may themselves contain words such as "encrypted" or "level.dat".
if (typeof __rustAnything_zip_rs !== 'undefined' && __rustAnything_zip_rs) {
  const __nativeValidateZipLimits = validateZipLimits;
  const __rustValidateZipLimits = function (...args) {
    if (args[0] == null) {
      throw new TypeError(`Cannot read properties of ${args[0] === null ? 'null' : 'undefined'} (reading 'length')`);
    }
    if (Array.isArray(args[0]) && args[0].some((entry) => entry == null)) {
      const kind = args[0].find((entry) => entry == null) === null ? 'null' : 'undefined';
      throw new TypeError(`Cannot read properties of ${kind} (reading 'flags')`);
    }
    if (args[1] === null) throw new TypeError("Cannot read properties of null (reading 'maxEntries')");
    try {
      return __nativeValidateZipLimits.apply(this, args);
    } catch (error) {
      if (error instanceof PclBoxError || error instanceof TypeError || error instanceof RangeError) throw error;
      const message = error instanceof Error ? error.message : String(error);
      let code;
      if (message === '不支持加密 ZIP 压缩包。') code = 'ENCRYPTED_ARCHIVE';
      else if (message.startsWith('压缩包包含符号链接：')) code = 'UNSAFE_ARCHIVE_PATH';
      else if (message.startsWith('压缩包使用了不支持的压缩算法（')) code = 'ZIP_UNSUPPORTED_METHOD';
      else if (message.startsWith('压缩包条目超过上限（') || message === '压缩包解压后的总大小超过上限。') code = 'ARCHIVE_TOO_LARGE';
      if (!code) throw error;
      throw new PclBoxError(code, message);
    }
  };
  validateZipLimits = __rustValidateZipLimits;
}
