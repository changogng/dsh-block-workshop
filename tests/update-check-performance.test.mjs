import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { PclBoxService } from '../lib/service.js';
import { makeFixtureGame, makeProject, makeVersion, testTempDir } from './helpers.mjs';

function sha1Hex(buffer) {
  return createHash('sha1').update(buffer).digest('hex');
}

test('checkUpdates uses single batch /version_files/update call and falls back only for beta-filtered entries', async (t) => {
  const root = await testTempDir(t);
  const gameDir = await makeFixtureGame(root);
  const dataDir = join(root, 'data');
  const modsDir = join(gameDir, 'versions', '1.21.1-fabric', 'mods');
  await mkdir(modsDir, { recursive: true });

  const count = 12;
  const entries = [];
  const batchResponses = {};
  const projectVersions = {};
  const calls = { batch: 0, perProject: [] };

  for (let index = 0; index < count; index += 1) {
    const id = `proj-${index}`;
    const project = makeProject({ id, slug: id, title: `Mod ${index}` });
    const fileName = `mod-${index}-1.0.0.jar`;
    const content = Buffer.from(`fake-jar-content-${index}-v1`);
    await writeFile(join(modsDir, fileName), content);
    const hash = sha1Hex(content);
    const currentVerId = `v1-${index}`;
    entries.push({
      id: `entry-${index}`,
      kind: 'mod',
      projectId: id,
      projectSlug: id,
      versionId: currentVerId,
      title: `Mod ${index}`,
      versionNumber: '1.0.0',
      versionName: '1.0.0',
      versionType: 'release',
      publishedAt: '2026-01-01T00:00:00Z',
      fileName,
      relPath: `versions/1.21.1-fabric/mods/${fileName}`,
      fileSize: content.length,
      sha1: hash,
      sha512: null,
      source: 'modrinth',
      adopted: false,
      installedAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      previousVersionId: null,
      packId: null,
    });

    if (index === 0) {
      const betaVer = makeVersion(project, `v2beta-${index}`, {
        versionNumber: '2.0.0-beta.1',
        versionType: 'beta',
        date: '2026-03-01T00:00:00Z',
        gameVersions: ['1.21.1'],
        loaders: ['fabric'],
        file: { filename: `mod-${index}-2.0.0-beta.1.jar`, url: `https://cdn.modrinth.com/data/${id}/file.jar`, bytes: Buffer.from('jar') },
      });
      const stableVer = makeVersion(project, `v1_5-${index}`, {
        versionNumber: '1.5.0',
        versionType: 'release',
        date: '2026-02-15T00:00:00Z',
        gameVersions: ['1.21.1'],
        loaders: ['fabric'],
        file: { filename: `mod-${index}-1.5.0.jar`, url: `https://cdn.modrinth.com/data/${id}/file.jar`, bytes: Buffer.from('jar') },
      });
      batchResponses[hash] = betaVer;
      projectVersions[id] = [betaVer, stableVer];
    } else if (index % 2 === 1) {
      batchResponses[hash] = makeVersion(project, `v2-${index}`, {
        versionNumber: '2.0.0',
        versionType: 'release',
        date: '2026-02-01T00:00:00Z',
        gameVersions: ['1.21.1'],
        loaders: ['fabric'],
        file: { filename: `mod-${index}-2.0.0.jar`, url: `https://cdn.modrinth.com/data/${id}/file.jar`, bytes: Buffer.from('jar') },
      });
    } else {
      batchResponses[hash] = makeVersion(project, currentVerId, {
        versionNumber: '1.0.0',
        versionType: 'release',
        date: '2026-01-01T00:00:00Z',
        gameVersions: ['1.21.1'],
        loaders: ['fabric'],
        file: { filename: fileName, url: `https://cdn.modrinth.com/data/${id}/file.jar`, bytes: Buffer.from('jar') },
      });
    }
  }

  const fetchImpl = async (input, init) => {
    const url = input instanceof URL ? input : new URL(typeof input === 'string' ? input : input.url);
    if (url.pathname === '/v2/version_files/update' && init?.method === 'POST') {
      calls.batch += 1;
      const body = JSON.parse(init.body);
      const out = {};
      for (const h of body.hashes ?? []) {
        if (batchResponses[h]) out[h] = batchResponses[h];
      }
      return new Response(JSON.stringify(out), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    const match = url.pathname.match(/^\/v2\/project\/([^/]+)\/version$/u);
    if (match) {
      const pid = decodeURIComponent(match[1]);
      calls.perProject.push(pid);
      return new Response(JSON.stringify(projectVersions[pid] ?? []), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    return new Response('not found', { status: 404 });
  };

  const service = new PclBoxService({ dataDir, fetchImpl, concurrency: 4 });
  await service.init();
  await service.setSettings({ gameDir, versionId: '1.21.1-fabric', allowBetaVersions: false });
  const bucket = service._bucket(gameDir, true);
  bucket.entries = entries;
  await service._queueStateSave();

  const result = await service.checkUpdates();

  assert.equal(calls.batch, 1, 'should issue exactly 1 batch /version_files/update request');
  assert.deepEqual(calls.perProject, ['proj-0'], 'only the beta-filtered entry should fall back to /project/:id/version');
  assert.equal(result.updates.length, 7);
  assert.equal(result.updates[0].projectId, 'proj-0');
  assert.equal(result.updates[0].newVersionNumber, '1.5.0');
  assert.deepEqual(
    result.updates.map((u) => u.projectId),
    ['proj-0', 'proj-1', 'proj-3', 'proj-5', 'proj-7', 'proj-9', 'proj-11'],
    'update list order should deterministically match entry order',
  );
});

test('checkUpdates falls back concurrently when batch endpoint is unavailable and preserves entry order', async (t) => {
  const root = await testTempDir(t);
  const gameDir = await makeFixtureGame(root);
  const dataDir = join(root, 'data');
  const modsDir = join(gameDir, 'versions', '1.21.1-fabric', 'mods');
  await mkdir(modsDir, { recursive: true });

  const count = 10;
  const entries = [];
  const versionsByProject = {};
  for (let index = 0; index < count; index += 1) {
    const id = `cproj-${index}`;
    const project = makeProject({ id, slug: id, title: `CMod ${index}` });
    const fileName = `cmod-${index}-1.0.0.jar`;
    const content = Buffer.from(`concurrent-jar-${index}`);
    await writeFile(join(modsDir, fileName), content);
    versionsByProject[id] = [
      makeVersion(project, `cv2-${index}`, {
        versionNumber: '2.0.0',
        versionType: 'release',
        date: '2026-02-01T00:00:00Z',
        gameVersions: ['1.21.1'],
        loaders: ['fabric'],
        file: { filename: `cmod-${index}-2.0.0.jar`, url: `https://cdn.modrinth.com/data/${id}/file.jar`, bytes: Buffer.from('jar') },
      }),
    ];
    entries.push({
      id: `centry-${index}`,
      kind: 'mod',
      projectId: id,
      projectSlug: id,
      versionId: `cv1-${index}`,
      title: `CMod ${index}`,
      versionNumber: '1.0.0',
      versionName: '1.0.0',
      versionType: 'release',
      publishedAt: '2026-01-01T00:00:00Z',
      fileName,
      relPath: `versions/1.21.1-fabric/mods/${fileName}`,
      fileSize: content.length,
      sha1: sha1Hex(content),
      sha512: null,
      source: 'modrinth',
      adopted: false,
      installedAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      previousVersionId: null,
      packId: null,
    });
  }

  let inFlight = 0;
  let maxInFlight = 0;
  const fetchImpl = async (input) => {
    const url = input instanceof URL ? input : new URL(typeof input === 'string' ? input : input.url);
    const match = url.pathname.match(/^\/v2\/project\/([^/]+)\/version$/u);
    if (match) {
      const pid = decodeURIComponent(match[1]);
      inFlight += 1;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 25));
      try {
        return new Response(JSON.stringify(versionsByProject[pid] ?? []), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      } finally {
        inFlight -= 1;
      }
    }
    return new Response('not found', { status: 404 });
  };

  const service = new PclBoxService({ dataDir, fetchImpl, concurrency: 4 });
  await service.init();
  await service.setSettings({ gameDir, versionId: '1.21.1-fabric', allowBetaVersions: false });
  const bucket = service._bucket(gameDir, true);
  bucket.entries = entries;
  await service._queueStateSave();

  const result = await service.checkUpdates();
  assert.equal(result.updates.length, count);
  assert.ok(maxInFlight >= 4, `expected concurrent fallback requests (maxInFlight=${maxInFlight})`);
  assert.deepEqual(
    result.updates.map((u) => u.projectId),
    entries.map((e) => e.projectId),
    'fallback updates should preserve deterministic entry order',
  );
});
