import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { PclBoxError } from '../lib/errors.js';
import { FakeModrinth, makeFakeFetch, makeJar, makeProject, makeService, makeVersion } from './helpers.mjs';

async function snapshotDirTree(root) {
  const result = {};
  async function walk(dir, prefix = '') {
    let entries;
    try {
      entries = await readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(full, rel);
      } else {
        const bytes = await readFile(full);
        result[rel] = createHash('sha256').update(bytes).digest('hex');
      }
    }
  }
  await walk(root);
  return result;
}

async function setupTwoModUpdateFixture(t, { tamperSecondBody = false } = {}) {
  const alpha = makeProject({ id: 'alphamod', title: 'Alpha Mod' });
  const beta = makeProject({ id: 'betamod', title: 'Beta Mod' });

  const alphaV1Jar = makeJar('alpha-v1');
  const betaV1Jar = makeJar('beta-v1');
  const alphaV2Jar = makeJar('alpha-v2');
  const betaV2Jar = makeJar('beta-v2');

  const urls = {
    alphaV1: 'https://cdn.modrinth.com/data/alphamod/versions/alpha-v1/alpha-1.0.0.jar',
    betaV1: 'https://cdn.modrinth.com/data/betamod/versions/beta-v1/beta-1.0.0.jar',
    alphaV2: 'https://cdn.modrinth.com/data/alphamod/versions/alpha-v2/alpha-2.0.0.jar',
    betaV2: 'https://cdn.modrinth.com/data/betamod/versions/beta-v2/beta-2.0.0.jar',
  };

  const alphaV1 = makeVersion(alpha, 'alpha-v1', {
    versionNumber: '1.0.0',
    date: '2025-01-01T00:00:00.000Z',
    file: { filename: 'alpha-1.0.0.jar', url: urls.alphaV1, bytes: alphaV1Jar },
  });
  const betaV1 = makeVersion(beta, 'beta-v1', {
    versionNumber: '1.0.0',
    date: '2025-01-01T00:00:00.000Z',
    file: { filename: 'beta-1.0.0.jar', url: urls.betaV1, bytes: betaV1Jar },
  });
  const alphaV2 = makeVersion(alpha, 'alpha-v2', {
    versionNumber: '2.0.0',
    date: '2025-03-01T00:00:00.000Z',
    file: { filename: 'alpha-2.0.0.jar', url: urls.alphaV2, bytes: alphaV2Jar },
  });
  const betaV2 = makeVersion(beta, 'beta-v2', {
    versionNumber: '2.0.0',
    date: '2025-03-01T00:00:00.000Z',
    file: { filename: 'beta-2.0.0.jar', url: urls.betaV2, bytes: betaV2Jar },
  });

  const modrinth = new FakeModrinth({
    projects: [alpha, beta],
    versions: [alphaV1, betaV1],
  });
  const bodies = {
    [urls.alphaV1]: { bytes: alphaV1Jar },
    [urls.betaV1]: { bytes: betaV1Jar },
    [urls.alphaV2]: { bytes: alphaV2Jar },
    [urls.betaV2]: { bytes: tamperSecondBody ? makeJar('beta-v2-corrupted') : betaV2Jar },
  };
  const { service, gameDir, dataDir } = await makeService(t, {
    modrinth,
    fetchImpl: makeFakeFetch(bodies).fetchImpl,
  });

  // Install v1 of both mods.
  const installA = await service.waitForJob((await service.install({ projectId: 'alphamod' })).id);
  assert.equal(installA.status, 'done', installA.error?.message);
  const installB = await service.waitForJob((await service.install({ projectId: 'betamod' })).id);
  assert.equal(installB.status, 'done', installB.error?.message);

  // Add an existing config file to ensure config directory stays untouched too.
  const installRoot = join(gameDir, 'versions', '1.21.1-fabric');
  await mkdir(join(installRoot, 'config'), { recursive: true });
  await writeFile(join(installRoot, 'config', 'alpha.toml'), 'enabled = true\n', 'utf8');

  // Publish v2 versions for both mods.
  modrinth.versions.push(alphaV2, betaV2);
  await service.checkUpdates({ force: true });

  const modsBefore = await snapshotDirTree(join(installRoot, 'mods'));
  const configBefore = await snapshotDirTree(join(installRoot, 'config'));
  const stateBefore = JSON.parse(await readFile(join(dataDir, 'state.json'), 'utf8'));
  const installedBefore = (await service.getBootstrap()).installed
    .map((entry) => ({ id: entry.id, projectId: entry.projectId, versionId: entry.versionId, fileName: entry.fileName }))
    .sort((a, b) => a.projectId.localeCompare(b.projectId));

  return { service, gameDir, dataDir, installRoot, modsBefore, configBefore, stateBefore, installedBefore };
}

test('auto-rollback restores all files and ledger when the Nth file write fails mid-update', async (t) => {
  const fixture = await setupTwoModUpdateFixture(t);
  const { service, dataDir, installRoot, modsBefore, configBefore, stateBefore, installedBefore } = fixture;

  // Inject failure on the 2nd file move (after alpha-2.0.0.jar is already written and ledger mutated).
  const originalMoveFile = service._moveFile.bind(service);
  let moveCalls = 0;
  service._moveFile = async (source, destination) => {
    moveCalls += 1;
    if (moveCalls === 2) {
      throw new PclBoxError('IO_FAULT', '模拟磁盘写入第 2 个文件时发生 I/O 错误。');
    }
    return originalMoveFile(source, destination);
  };

  const started = await service.update({ all: true });
  const job = await service.waitForJob(started.id);

  assert.equal(job.status, 'error');
  assert.equal(job.error.code, 'IO_FAULT');
  assert.equal(job.error.details.rolledBack, true);
  assert.ok(job.error.details.snapshotId);
  assert.ok(job.error.details.safetySnapshotId);
  assert.equal(job.error.details.rollbackError, null);

  // Verify 0 files changed in mods/ and config/.
  assert.deepEqual(await snapshotDirTree(join(installRoot, 'mods')), modsBefore);
  assert.deepEqual(await snapshotDirTree(join(installRoot, 'config')), configBefore);

  // Verify both in-memory ledger and persisted state.json are completely unpolluted.
  const installedAfter = (await service.getBootstrap()).installed
    .map((entry) => ({ id: entry.id, projectId: entry.projectId, versionId: entry.versionId, fileName: entry.fileName }))
    .sort((a, b) => a.projectId.localeCompare(b.projectId));
  assert.deepEqual(installedAfter, installedBefore);
  const stateAfter = JSON.parse(await readFile(join(dataDir, 'state.json'), 'utf8'));
  assert.deepEqual(stateAfter, stateBefore);

  // Verify pre-rollback safety snapshot was preserved.
  const snapshots = await service.listSnapshots();
  const safety = snapshots.find((item) => item.id === job.error.details.safetySnapshotId);
  assert.ok(safety);
  assert.equal(safety.reason, 'pre-rollback');
});

test('auto-rollback restores all files and ledger when state persistence fails mid-update', async (t) => {
  const fixture = await setupTwoModUpdateFixture(t);
  const { service, dataDir, installRoot, modsBefore, configBefore, stateBefore, installedBefore } = fixture;

  // Fail once on the first _queueStateSave during update; allow rollback's _queueStateSave to succeed.
  const originalQueueStateSave = service._queueStateSave.bind(service);
  let injected = false;
  service._queueStateSave = async () => {
    if (!injected) {
      injected = true;
      throw new PclBoxError('STATE_SAVE_FAILED', '模拟台账写入失败。');
    }
    return originalQueueStateSave();
  };

  const started = await service.update({ all: true });
  const job = await service.waitForJob(started.id);

  assert.equal(job.status, 'error');
  assert.equal(job.error.code, 'STATE_SAVE_FAILED');
  assert.equal(job.error.details.rolledBack, true);
  assert.ok(job.error.details.safetySnapshotId);

  // Verify 0 files changed and ledger is completely restored.
  assert.deepEqual(await snapshotDirTree(join(installRoot, 'mods')), modsBefore);
  assert.deepEqual(await snapshotDirTree(join(installRoot, 'config')), configBefore);
  const installedAfter = (await service.getBootstrap()).installed
    .map((entry) => ({ id: entry.id, projectId: entry.projectId, versionId: entry.versionId, fileName: entry.fileName }))
    .sort((a, b) => a.projectId.localeCompare(b.projectId));
  assert.deepEqual(installedAfter, installedBefore);
  const stateAfter = JSON.parse(await readFile(join(dataDir, 'state.json'), 'utf8'));
  assert.deepEqual(stateAfter, stateBefore);
});

test('auto-rollback restores already-written files when hash verification fails on a later file', async (t) => {
  const fixture = await setupTwoModUpdateFixture(t, { tamperSecondBody: true });
  const { service, dataDir, installRoot, modsBefore, configBefore, stateBefore, installedBefore } = fixture;

  const started = await service.update({ all: true });
  const job = await service.waitForJob(started.id);

  assert.equal(job.status, 'error');
  assert.equal(job.error.code, 'HASH_MISMATCH');
  assert.equal(job.error.details.rolledBack, true);
  assert.ok(job.error.details.safetySnapshotId);

  // Verify 0 files changed and ledger is intact.
  assert.deepEqual(await snapshotDirTree(join(installRoot, 'mods')), modsBefore);
  assert.deepEqual(await snapshotDirTree(join(installRoot, 'config')), configBefore);
  const installedAfter = (await service.getBootstrap()).installed
    .map((entry) => ({ id: entry.id, projectId: entry.projectId, versionId: entry.versionId, fileName: entry.fileName }))
    .sort((a, b) => a.projectId.localeCompare(b.projectId));
  assert.deepEqual(installedAfter, installedBefore);
  const stateAfter = JSON.parse(await readFile(join(dataDir, 'state.json'), 'utf8'));
  assert.deepEqual(stateAfter, stateBefore);
});

test('mid-rollback failure returns rolledBack: false while preserving both safety and update snapshots', async (t) => {
  const fixture = await setupTwoModUpdateFixture(t);
  const { service } = fixture;

  // Fail on 2nd file move AND fail during _restoreSnapshotFiles.
  const originalMoveFile = service._moveFile.bind(service);
  let moveCalls = 0;
  service._moveFile = async (source, destination) => {
    moveCalls += 1;
    if (moveCalls === 2) {
      throw new PclBoxError('IO_FAULT', '模拟第 2 个文件写入失败。');
    }
    return originalMoveFile(source, destination);
  };
  service._restoreSnapshotFiles = async () => {
    throw new PclBoxError('ROLLBACK_IO_ERROR', '模拟回滚恢复目录时磁盘被占用。');
  };

  const started = await service.update({ all: true });
  const job = await service.waitForJob(started.id);

  assert.equal(job.status, 'error');
  assert.equal(job.error.code, 'IO_FAULT');
  assert.equal(job.error.details.rolledBack, false);
  assert.equal(job.error.details.rollbackError?.code, 'ROLLBACK_IO_ERROR');
  assert.ok(job.error.details.snapshotId);
  assert.ok(job.error.details.safetySnapshotId);

  // Both the pre-update snapshot and the pre-rollback safety snapshot must exist.
  const snapshots = await service.listSnapshots();
  const updateSnap = snapshots.find((item) => item.id === job.error.details.snapshotId);
  const safetySnap = snapshots.find((item) => item.id === job.error.details.safetySnapshotId);
  assert.ok(updateSnap);
  assert.equal(updateSnap.reason, 'update');
  assert.ok(safetySnap);
  assert.equal(safetySnap.reason, 'pre-rollback');
});
