/** Filesystem helpers shared by downloads, state persistence, and archive extraction. */

import { createHash, randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { cp, lstat, mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { KIND_META } from './constants.js';
import { PclBoxError, isErrno } from './errors.js';

/** @param {string} file @returns {Promise<boolean>} */
export async function pathExists(file) {
  try {
    await stat(file);
    return true;
  } catch (error) {
    if (isErrno(error) && (error.code === 'ENOENT' || error.code === 'ENOTDIR')) return false;
    throw error;
  }
}

/** Expands a leading tilde and Windows-style percent variables. */
export function expandUserPath(input) {
  let value = String(input ?? '').trim();
  if (!value) return '';
  if (value === '~') value = homedir();
  else if (value.startsWith('~/') || value.startsWith('~\\')) value = join(homedir(), value.slice(2));
  value = value.replace(/%([^%]+)%/g, (match, name) => {
    const found = process.env[name] ?? process.env[name.toUpperCase()] ?? process.env[name.toLowerCase()];
    return typeof found === 'string' ? found : match;
  });
  return value;
}

/** Resolves user input to an absolute path. */
export function resolveUserPath(input) {
  const expanded = expandUserPath(input);
  if (!expanded) throw new PclBoxError('PATH_REQUIRED', '请输入目录路径。');
  return resolve(expanded);
}

/** True when child is strictly (or optionally also equal to) inside parent. */
export function isPathInside(parent, child, { allowEqual = false } = {}) {
  const from = resolve(parent);
  const to = resolve(child);
  const rel = relative(from, to);
  if (rel === '') return allowEqual;
  return rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel);
}

/** Throws unless child stays inside parent. */
export function assertPathInside(parent, child, label = 'path') {
  if (!isPathInside(parent, child, { allowEqual: true })) {
    throw new PclBoxError('UNSAFE_PATH', `${label} 超出了允许的目录范围。`);
  }
}

/** Normalizes an archive entry name and rejects traversal or absolute paths. */
export function normalizeZipPath(raw) {
  if (typeof raw !== 'string') throw new PclBoxError('UNSAFE_ARCHIVE_PATH', '压缩包中包含无效路径。');
  let value = raw.replaceAll('\\', '/').replaceAll('\0', '');
  if (!value) throw new PclBoxError('UNSAFE_ARCHIVE_PATH', '压缩包中包含空路径。');
  if (value.startsWith('/') || /^[a-zA-Z]:/.test(value)) {
    throw new PclBoxError('UNSAFE_ARCHIVE_PATH', `压缩包包含绝对路径：${raw}`);
  }
  const parts = [];
  for (const part of value.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') throw new PclBoxError('UNSAFE_ARCHIVE_PATH', `压缩包包含上级目录跳转：${raw}`);
    parts.push(part);
  }
  if (parts.length === 0) throw new PclBoxError('UNSAFE_ARCHIVE_PATH', '压缩包中包含空路径。');
  value = parts.join('/');
  return value;
}

const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$/i;

/** Makes a single filename safe on Windows and POSIX filesystems. */
export function safeFileName(raw, fallback = 'download') {
  let value = String(raw ?? '').replaceAll('\\', '/');
  value = value.slice(value.lastIndexOf('/') + 1);
  value = value.replace(/[<>:"|?*\u0000-\u001f]/g, '_').replace(/\s+/g, ' ').trim();
  value = value.replace(/[. ]+$/g, '');
  if (!value || value === '.' || value === '..') return fallback;
  let extension = extname(value);
  let stem = extension ? value.slice(0, -extension.length) : value;
  if (!stem) stem = fallback;
  if (WINDOWS_RESERVED.test(stem)) stem = `_${stem}`;
  const maxStem = Math.max(24, 120 - extension.length);
  if (stem.length > maxStem) stem = stem.slice(0, maxStem).trimEnd();
  if (!stem) stem = fallback;
  return `${stem}${extension}`;
}

/** A short label safe for a directory name. */
export function safeDirName(raw, fallback = 'world') {
  const value = safeFileName(raw, fallback);
  const archiveExtension = /\.(?:zip|mrpack|jar|7z|rar|tar|gz)$/iu;
  return value.replace(archiveExtension, '') || fallback;
}

/** Writes a file atomically within its own directory. */
export async function atomicWriteFile(file, data) {
  await mkdir(dirname(file), { recursive: true });
  const temp = join(dirname(file), `.${basename(file)}.${process.pid}.${randomUUID()}.tmp`);
  try {
    await writeFile(temp, data);
    await rename(temp, file);
  } catch (error) {
    await rm(temp, { force: true }).catch(() => {});
    throw error;
  }
}

/** Writes formatted JSON with a trailing newline. */
export async function atomicWriteJson(file, value) {
  await atomicWriteFile(file, `${JSON.stringify(value, null, 2)}\n`);
}


/** Rejects symbolic links at target path (no-op if path does not exist). */
export async function assertNotSymlink(filePath, label = '文件') {
  try {
    const info = await lstat(filePath);
    if (info.isSymbolicLink()) {
      throw new PclBoxError('UNSAFE_PATH', `拒绝操作符号链接：${label}`, { status: 400 });
    }
  } catch (error) {
    if (isErrno(error) && (error.code === 'ENOENT' || error.code === 'ENOTDIR')) return;
    throw error;
  }
}

/** Bounds-checked, symlink-safe atomic UTF-8 text write with unique temp file. */
export async function atomicWriteTextSafe(rootDir, filePath, text, label = '文件') {
  const resolved = resolve(filePath);
  assertPathInside(rootDir, resolved, label);
  await assertNotSymlink(resolved, label);
  await atomicWriteFile(resolved, text);
}

/** Reads JSON, returning the fallback only when the file is absent. */
export async function readJsonFile(file, fallback) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if (isErrno(error) && error.code === 'ENOENT') return fallback;
    if (error instanceof SyntaxError) {
      throw new PclBoxError('BAD_STATE_FILE', `文件不是有效的 JSON：${file}`);
    }
    throw error;
  }
}

/** Computes several hashes in one pass. */
export async function hashFile(file, algorithms = ['sha1', 'sha512']) {
  const hashes = algorithms.map((algorithm) => [algorithm, createHash(algorithm)]);
  if (hashes.length === 0) return {};
  await new Promise((resolvePromise, reject) => {
    const stream = createReadStream(file);
    stream.on('data', (chunk) => {
      for (const [, hash] of hashes) hash.update(chunk);
    });
    stream.on('error', reject);
    stream.on('end', resolvePromise);
  });
  return Object.fromEntries(hashes.map(([algorithm, hash]) => [algorithm, hash.digest('hex')]));
}


/** Moves a regular file across volumes safely, falling back to copy + unlink on EXDEV. */
export async function moveFileAcrossVolumes(source, destination) {
  await mkdir(dirname(destination), { recursive: true });
  try {
    await rename(source, destination);
  } catch (error) {
    if (!isErrno(error) || error.code !== 'EXDEV') throw error;
    await cp(source, destination, { force: true });
    await rm(source, { force: true });
  }
}

/** Moves an existing file or directory into a backup tree, copying across volumes. */
export async function moveToBackup(source, backupRoot, relativePath) {
  const destination = resolve(backupRoot, relativePath);
  assertPathInside(backupRoot, destination, 'backup destination');
  if (!(await pathExists(source))) return null;
  await mkdir(dirname(destination), { recursive: true });
  if (await pathExists(destination)) {
    throw new PclBoxError('BACKUP_COLLISION', `备份目标已存在：${destination}`);
  }
  try {
    await rename(source, destination);
  } catch (error) {
    if (isErrno(error) && error.code === 'EXDEV') {
      await cp(source, destination, { recursive: true, force: false });
      await rm(source, { recursive: true, force: true });
    } else {
      throw error;
    }
  }
  return destination;
}

/** Makes a unique neighbor path for a directory collision. */
export async function uniqueDirectoryPath(base) {
  if (!(await pathExists(base))) return base;
  for (let index = 2; index < 10000; index += 1) {
    const candidate = `${base}-${index}`;
    if (!(await pathExists(candidate))) return candidate;
  }
  throw new PclBoxError('NAME_COLLISION', '无法为目录生成不重复的名称。');
}

const INSTANCE_SCOPED_KINDS = new Set(['mod', 'shader', 'resourcepack']);

/**
 * Returns true when a managed inventory entry belongs to the active instance target.
 * Per-instance resources (mods, shaders, resourcepacks) live directly inside
 * `<target.installRoot>/<KIND_META[kind].dir>` and must not leak across different
 * isolated versions sharing the same `.minecraft` directory.
 */
export function entryBelongsToTarget(entry, target) {
  if (!entry || typeof entry.relPath !== 'string' || !target?.gameDir) return false;
  if (INSTANCE_SCOPED_KINDS.has(entry.kind)) {
    if (!target.installRoot) return false;
    const subdir = KIND_META[entry.kind]?.dir;
    if (!subdir) return false;
    const expectedDir = resolve(target.installRoot, subdir);
    const entryDir = dirname(resolve(target.gameDir, entry.relPath));
    return process.platform === 'win32'
      ? entryDir.toLowerCase() === expectedDir.toLowerCase()
      : entryDir === expectedDir;
  }
  return true;
}
