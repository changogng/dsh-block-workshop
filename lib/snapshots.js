/**
 * Instance snapshot creation, retention pruning, pre-validated restoration,
 * and manifest inspection extracted from `lib/service.js`.
 */

import { randomUUID } from 'node:crypto';
import { copyFile, cp, lstat, mkdir, readdir, rm } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { APP_VERSION, SNAPSHOT_RETENTION, SNAPSHOT_VERSION } from './constants.js';
import { PclBoxError } from './errors.js';
import { assertNotSymlink, assertPathInside, atomicWriteJson, entryBelongsToTarget, readJsonFile } from './fs-utils.js';

export const SNAPSHOT_KINDS = new Set(['mod', 'resourcepack', 'shader']);
export const SNAPSHOT_PATHS = ['mods', 'resourcepacks', 'shaderpacks', 'config', 'defaultconfigs', 'options.txt'];

function nowIso() {
  return new Date().toISOString();
}

function toJsonSafe(value) {
  return JSON.parse(JSON.stringify(value));
}

async function directoryStats(root) {
  let fileCount = 0;
  let bytes = 0;
  const walk = async (dir) => {
    const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
    for (const entry of entries) {
      if (entry.isSymbolicLink()) continue;
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else if (entry.isFile()) {
        const info = await lstat(full).catch(() => null);
        if (info && !info.isSymbolicLink() && info.isFile()) {
          fileCount += 1;
          bytes += info.size;
        }
      }
    }
  };
  await walk(root);
  return { fileCount, bytes };
}

async function skipSymlinkFilter(src) {
  const info = await lstat(src).catch(() => null);
  return Boolean(info && !info.isSymbolicLink());
}

export function publicSnapshot(manifest) {
  return {
    id: manifest.id,
    createdAt: manifest.createdAt,
    reason: manifest.reason,
    label: manifest.label,
    gameDir: manifest.gameDir,
    versionId: manifest.versionId,
    appVersion: manifest.appVersion ?? null,
    fileCount: manifest.fileCount ?? 0,
    bytes: manifest.bytes ?? 0,
    entryCount: Array.isArray(manifest.resourceEntries) ? manifest.resourceEntries.length : 0,
  };
}

export async function readSnapshotManifests(snapshotsDir) {
  const directories = await readdir(snapshotsDir, { withFileTypes: true }).catch(() => []);
  const snapshots = [];
  for (const entry of directories) {
    if (!entry.isDirectory()) continue;
    const manifest = await readJsonFile(join(snapshotsDir, entry.name, 'snapshot.json'), null);
    if (manifest?.version !== SNAPSHOT_VERSION || manifest.id !== entry.name || !manifest.paths || !Array.isArray(manifest.resourceEntries)) continue;
    snapshots.push({ id: entry.name, dir: join(snapshotsDir, entry.name), manifest });
  }
  snapshots.sort((left, right) => String(right.manifest.createdAt).localeCompare(String(left.manifest.createdAt)));
  return snapshots;
}

export async function pruneSnapshots(snapshotsDir, keepIds = []) {
  const snapshots = await readSnapshotManifests(snapshotsDir);
  const byTarget = new Map();
  for (const snapshot of snapshots) {
    const key = `${snapshot.manifest.gameDir}|${snapshot.manifest.installRoot}`;
    if (!byTarget.has(key)) byTarget.set(key, []);
    byTarget.get(key).push(snapshot);
  }
  for (const list of byTarget.values()) {
    for (let index = 0; index < list.length; index += 1) {
      const snapshot = list[index];
      if (index < SNAPSHOT_RETENTION || keepIds.includes(snapshot.id)) continue;
      await rm(snapshot.dir, { recursive: true, force: true }).catch(() => {});
    }
  }
}

export async function createSnapshot(snapshotsDir, target, bucket, { reason = 'manual', label = '手动快照', keepIds = [] } = {}) {
  await mkdir(snapshotsDir, { recursive: true });
  const id = `snap-${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`;
  const dir = join(snapshotsDir, id);
  const filesDir = join(dir, 'files');
  await mkdir(filesDir, { recursive: true });
  try {
    const paths = {};
    for (const rel of SNAPSHOT_PATHS) {
      const absolute = resolve(target.installRoot, rel);
      assertPathInside(target.installRoot, absolute, '快照路径');
      let info = null;
      try {
        info = await lstat(absolute);
      } catch {
        // Missing optional paths are recorded so rollback can remove files added later.
      }
      if (!info || info.isSymbolicLink() || (!info.isDirectory() && !info.isFile())) {
        paths[rel] = { present: false };
        continue;
      }
      const destination = join(filesDir, rel);
      await mkdir(dirname(destination), { recursive: true });
      if (info.isDirectory()) {
        await cp(absolute, destination, { recursive: true, force: true, filter: skipSymlinkFilter });
        paths[rel] = { present: true, type: 'directory' };
      } else {
        await copyFile(absolute, destination);
        paths[rel] = { present: true, type: 'file' };
      }
    }
    const { fileCount, bytes } = await directoryStats(filesDir);
    const manifest = {
      version: SNAPSHOT_VERSION,
      id,
      createdAt: nowIso(),
      appVersion: APP_VERSION,
      reason,
      label: String(label ?? '').slice(0, 160),
      gameDir: target.gameDir,
      versionId: target.versionId,
      installRoot: target.installRoot,
      paths,
      resourceEntries: toJsonSafe((bucket.entries ?? []).filter((entry) => SNAPSHOT_KINDS.has(entry.kind) && entryBelongsToTarget(entry, target))),
      fileCount,
      bytes,
    };
    await atomicWriteJson(join(dir, 'snapshot.json'), manifest);
    await pruneSnapshots(snapshotsDir, [id, ...keepIds]);
    return publicSnapshot(manifest);
  } catch (error) {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
    throw error;
  }
}

export async function readSnapshot(snapshotsDir, snapshotId) {
  const id = String(snapshotId ?? '');
  if (!/^[a-z0-9][a-z0-9-]{3,100}$/u.test(id)) throw new PclBoxError('SNAPSHOT_NOT_FOUND', '找不到这个更新前快照。');
  const single = await readSnapshotManifests(snapshotsDir);
  const snapshot = single.find((item) => item.id === id);
  if (!snapshot) throw new PclBoxError('SNAPSHOT_NOT_FOUND', '找不到这个更新前快照。');
  return snapshot;
}

export function assertSnapshotMatchesTarget(manifest, target) {
  if (
    resolve(manifest.gameDir) !== resolve(target.gameDir)
    || resolve(manifest.installRoot) !== resolve(target.installRoot)
    || manifest.versionId !== target.versionId
  ) {
    throw new PclBoxError('SNAPSHOT_TARGET_MISMATCH', '这个快照属于另一个实例，不能套用到当前实例。');
  }
}

export async function restoreSnapshotFiles(snapshotsDir, target, manifest, job) {
  const root = join(snapshotsDir, manifest.id, 'files');
  const validated = [];
  for (const rel of SNAPSHOT_PATHS) {
    const destination = resolve(target.installRoot, rel);
    assertPathInside(target.installRoot, destination, '快照恢复路径');
    await assertNotSymlink(destination, '快照恢复路径');
    const record = manifest.paths?.[rel];
    if (!record?.present) {
      validated.push({ rel, destination, record, source: null });
      continue;
    }
    const source = join(root, rel);
    let info;
    try {
      info = await lstat(source);
    } catch {
      throw new PclBoxError('SNAPSHOT_CORRUPT', `快照文件不完整，缺少 ${rel}。`);
    }
    if (info.isSymbolicLink()) {
      throw new PclBoxError('SNAPSHOT_CORRUPT', `快照中的 ${rel} 包含非法符号链接。`);
    }
    if (record.type === 'directory' && !info.isDirectory()) {
      throw new PclBoxError('SNAPSHOT_CORRUPT', `快照中的 ${rel} 已损坏。`);
    }
    if (record.type !== 'directory' && !info.isFile()) {
      throw new PclBoxError('SNAPSHOT_CORRUPT', `快照中的 ${rel} 已损坏。`);
    }
    validated.push({ rel, destination, record, source });
  }
  for (let index = 0; index < validated.length; index += 1) {
    const { rel, destination, record, source } = validated[index];
    job.report({
      phaseKey: 'restoring',
      current: index,
      total: validated.length,
      item: rel,
      message: `正在恢复 ${rel}`,
      activeItems: [],
    });
    await assertNotSymlink(destination, '快照恢复路径');
    await rm(destination, { recursive: true, force: true });
    if (!record?.present || !source) continue;
    await mkdir(dirname(destination), { recursive: true });
    if (record.type === 'directory') {
      await cp(source, destination, { recursive: true, force: true, filter: skipSymlinkFilter });
    } else {
      await copyFile(source, destination);
    }
  }
}
