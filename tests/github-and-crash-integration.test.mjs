import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { compareModVersions } from '../lib/mod-compat.js';
import { createRouteHandler } from '../lib/routes.js';
import { createMinecraftTool } from '../lib/tool.js';
import { zh, en } from '../src/i18n.js';
import { makeService, makeZip } from './helpers.mjs';

function sha256Hex(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function makeFabricModJar(modId, version, extra = {}) {
  return makeZip({
    'META-INF/MANIFEST.MF': 'Manifest-Version: 1.0\n',
    'fabric.mod.json': JSON.stringify({
      schemaVersion: 1,
      id: modId,
      version,
      name: extra.name ?? modId,
    }),
    'payload.txt': `${modId}@${version}`,
  });
}

async function seedLocalMod(service, gameDir, { fileName = 'arcana-1.0.0.jar', modId = 'arcana', version = '1.0.0' } = {}) {
  const modsDir = join(gameDir, 'versions', '1.21.1-fabric', 'mods');
  await mkdir(modsDir, { recursive: true });
  const bytes = makeFabricModJar(modId, version);
  const fullPath = join(modsDir, fileName);
  await writeFile(fullPath, bytes);
  await service.adoptExisting();
  const boot = await service.getBootstrap();
  const entry = boot.installed.find((item) => item.fileName === fileName);
  assert.ok(entry, `expected scanned local mod entry for ${fileName}`);
  return { entry, fullPath, bytes };
}

function makeGitHubFetch({ releases = [], assets = {}, apiStatus = 200 } = {}) {
  const requests = [];
  async function fetchImpl(input, init = {}) {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    requests.push({ url, method: init.method ?? 'GET' });
    if (url.startsWith('https://api.github.com/repos/')) {
      if (apiStatus !== 200) {
        return new Response(JSON.stringify({ message: 'rate limit' }), {
          status: apiStatus,
          headers: { 'content-type': 'application/json' },
        });
      }
      return new Response(JSON.stringify(releases), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }
    const asset = assets[url];
    if (!asset) return new Response('not found', { status: 404 });
    if (asset.redirectTo) {
      return new Response(null, { status: 302, headers: { location: asset.redirectTo } });
    }
    return new Response(asset.bytes, {
      status: asset.status ?? 200,
      headers: asset.headers ?? { 'content-type': 'application/octet-stream' },
    });
  }
  return { fetchImpl, requests };
}

async function waitForJob(service, jobId) {
  for (let i = 0; i < 120; i += 1) {
    const job = service.getJob(jobId);
    if (job && (job.status === 'done' || job.status === 'error')) return job;
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  throw new Error(`job ${jobId} did not finish in time`);
}

test('compareModVersions orders comparable versions and returns null for uncomparable strings', () => {
  assert.equal(compareModVersions('2.0.0', '1.0.0'), 1);
  assert.equal(compareModVersions('1.2.3', '1.2.3'), 0);
  assert.equal(compareModVersions('0.9.5', '1.0.0'), -1);
  assert.equal(compareModVersions('1.2.0', '1.2.0-beta.1'), 1);
  assert.equal(compareModVersions('1.2.0-beta.2', '1.2.0-beta.1'), 1);
  assert.equal(compareModVersions('v2.1.0', '2.0.9'), 1);
  assert.equal(compareModVersions('nightly-abc', '1.0.0'), null);
  assert.equal(compareModVersions('1.0.0', ''), null);
});

test('src/i18n.js maintains exact zh/en key parity with no missing or empty translations', () => {
  const zhKeys = Object.keys(zh).sort();
  const enKeys = Object.keys(en).sort();
  assert.deepEqual(zhKeys, enKeys);
  assert.ok(zhKeys.length >= 500, `expected at least 500 i18n keys, got ${zhKeys.length}`);
  for (const key of zhKeys) {
    assert.equal(typeof zh[key], 'string');
    assert.equal(typeof en[key], 'string');
    assert.ok(zh[key].length > 0, `empty zh translation for ${key}`);
    assert.ok(en[key].length > 0, `empty en translation for ${key}`);
  }
});

test('GitHub binding preview is read-only, rejects empty/ambiguous rules, persists externalSource, survives snapshot restore, and clears without deleting jar', async (t) => {
  const jarV2 = makeFabricModJar('arcana', '2.0.0');
  const releases = [
    {
      id: 101,
      tag_name: 'v2.0.0',
      name: 'Arcana 2.0.0',
      draft: false,
      prerelease: false,
      published_at: '2026-05-01T00:00:00Z',
      html_url: 'https://github.com/acme/arcana/releases/tag/v2.0.0',
      assets: [
        {
          id: 1,
          name: 'arcana-fabric-2.0.0.jar',
          size: jarV2.length,
          browser_download_url: 'https://github.com/acme/arcana/releases/download/v2.0.0/arcana-fabric-2.0.0.jar',
          digest: `sha256:${sha256Hex(jarV2)}`,
        },
        {
          id: 2,
          name: 'arcana-forge-2.0.0.jar',
          size: jarV2.length,
          browser_download_url: 'https://github.com/acme/arcana/releases/download/v2.0.0/arcana-forge-2.0.0.jar',
        },
      ],
    },
  ];
  const gh = makeGitHubFetch({ releases });
  const { service, gameDir } = await makeService(t, {
    serviceOptions: { githubFetchImpl: gh.fetchImpl },
  });
  const { entry, fullPath } = await seedLocalMod(service, gameDir);

  // Preview is strictly read-only.
  const preview = await service.previewGitHubBinding(entry.id, {
    owner: 'acme',
    repo: 'arcana',
    assetGlob: 'arcana-fabric-*.jar',
    versionPrefix: 'v',
    includePrerelease: false,
  });
  assert.equal(preview.candidates.length, 1);
  assert.equal(preview.candidates[0].versionNumber, '2.0.0');
  assert.deepEqual(preview.currentModIds, ['arcana']);
  const afterPreview = (await service.getBootstrap()).installed.find((item) => item.id === entry.id);
  assert.equal(afterPreview.externalSource, null);

  // Rejects 0-candidate rule.
  await assert.rejects(
    () => service.setGitHubBinding(entry.id, { owner: 'acme', repo: 'arcana', assetGlob: 'nonexistent-*.jar' }),
    (error) => error.code === 'GITHUB_NO_CANDIDATE_ASSET',
  );

  // Rejects ambiguous multi-JAR rule.
  await assert.rejects(
    () => service.setGitHubBinding(entry.id, { owner: 'acme', repo: 'arcana', assetGlob: 'arcana-*.jar' }),
    (error) => error.code === 'GITHUB_BINDING_AMBIGUOUS',
  );

  // Valid unambiguous binding persists and appears in _publicInstalledEntry().
  const bound = await service.setGitHubBinding(entry.id, {
    owner: 'acme',
    repo: 'arcana',
    assetGlob: 'arcana-fabric-*.jar',
    versionPrefix: 'v',
    includePrerelease: false,
  });
  assert.equal(bound.entry.externalSource.type, 'github-release');
  assert.equal(bound.entry.externalSource.owner, 'acme');
  assert.equal(bound.entry.externalSource.repo, 'arcana');
  assert.equal(bound.entry.externalSource.assetGlob, 'arcana-fabric-*.jar');

  // Snapshot + clear + restore preserves externalSource.
  const target = await service._resolveTargetFull();
  const snap = await service._createSnapshot(target, service._bucket(target.gameDir, true), { reason: 'manual', label: 'before-unbind' });
  const cleared = await service.clearGitHubSource(entry.id);
  assert.equal(cleared.cleared, true);
  assert.equal(cleared.entry.externalSource, null);
  // Clearing must never delete the JAR file.
  const jarBytesAfterClear = await readFile(fullPath);
  assert.ok(jarBytesAfterClear.length > 0);

  const restoreJob = await service.restoreSnapshot(snap.id);
  const doneRestore = await waitForJob(service, restoreJob.id);
  assert.equal(doneRestore.status, 'done');
  const restoredEntry = (await service.getBootstrap()).installed.find((item) => item.id === entry.id);
  assert.deepEqual(restoredEntry.externalSource, {
    type: 'github-release',
    owner: 'acme',
    repo: 'arcana',
    assetGlob: 'arcana-fabric-*.jar',
    versionPrefix: 'v',
    includePrerelease: false,
  });
});

test('checkUpdates handles GitHub version comparison, prerelease filtering, rate-limit and ambiguity warnings', async (t) => {
  const jarBytes = makeFabricModJar('arcana', '1.0.0');
  let releases = [
    {
      id: 201,
      tag_name: 'v1.0.0',
      draft: false,
      prerelease: false,
      published_at: '2026-01-01T00:00:00Z',
      assets: [{ id: 1, name: 'arcana-1.0.0.jar', size: jarBytes.length, browser_download_url: 'https://github.com/acme/arcana/releases/download/v1.0.0/arcana-1.0.0.jar' }],
    },
    {
      id: 202,
      tag_name: 'v0.9.0',
      draft: false,
      prerelease: false,
      published_at: '2025-12-01T00:00:00Z',
      assets: [{ id: 2, name: 'arcana-0.9.0.jar', size: jarBytes.length, browser_download_url: 'https://github.com/acme/arcana/releases/download/v0.9.0/arcana-0.9.0.jar' }],
    },
    {
      id: 203,
      tag_name: 'nightly-deadbeef',
      draft: false,
      prerelease: false,
      published_at: '2026-06-01T00:00:00Z',
      assets: [{ id: 3, name: 'arcana-nightly.jar', size: jarBytes.length, browser_download_url: 'https://github.com/acme/arcana/releases/download/nightly/arcana-nightly.jar' }],
    },
    {
      id: 204,
      tag_name: 'v1.5.0-beta.1',
      draft: false,
      prerelease: true,
      published_at: '2026-06-02T00:00:00Z',
      assets: [{ id: 4, name: 'arcana-1.5.0-beta.1.jar', size: jarBytes.length, browser_download_url: 'https://github.com/acme/arcana/releases/download/v1.5.0-beta.1/arcana-1.5.0-beta.1.jar' }],
    },
  ];
  let apiStatus = 200;
  const fetchImpl = async (input) => {
    const url = typeof input === 'string' ? input : input.toString();
    if (apiStatus !== 200) return new Response('{}', { status: apiStatus });
    return new Response(JSON.stringify(releases), { status: 200, headers: { 'content-type': 'application/json' } });
  };

  const { service, gameDir } = await makeService(t, { serviceOptions: { githubFetchImpl: fetchImpl } });
  const { entry } = await seedLocalMod(service, gameDir);

  await service.setGitHubBinding(entry.id, {
    owner: 'acme',
    repo: 'arcana',
    assetGlob: 'arcana-*.jar',
    versionPrefix: 'v',
    includePrerelease: false,
  });

  // Same, older, uncomparable, and excluded prerelease must NOT be offered.
  const check1 = await service.checkUpdates();
  assert.equal(check1.updates.length, 0);

  // Enabling includePrerelease offers v1.5.0-beta.1.
  await service.setGitHubBinding(entry.id, {
    owner: 'acme',
    repo: 'arcana',
    assetGlob: 'arcana-*.jar',
    versionPrefix: 'v',
    includePrerelease: true,
  });
  service.githubClient.etagCache.clear();
  const check2 = await service.checkUpdates();
  assert.equal(check2.updates.length, 1);
  assert.equal(check2.updates[0].source, 'github');
  assert.equal(check2.updates[0].newVersionNumber, '1.5.0-beta.1');

  // Ambiguous release surfaces GITHUB_BINDING_AMBIGUOUS warning.
  releases = [
    ...releases,
    {
      id: 205,
      tag_name: 'v2.0.0',
      draft: false,
      prerelease: false,
      published_at: '2026-06-05T00:00:00Z',
      assets: [
        { id: 10, name: 'arcana-a.jar', size: 10, browser_download_url: 'https://github.com/acme/arcana/releases/download/v2.0.0/arcana-a.jar' },
        { id: 11, name: 'arcana-b.jar', size: 10, browser_download_url: 'https://github.com/acme/arcana/releases/download/v2.0.0/arcana-b.jar' },
      ],
    },
  ];
  service.githubClient.etagCache.clear();
  const check3 = await service.checkUpdates();
  assert.ok(check3.warnings.some((w) => w.code === 'GITHUB_BINDING_AMBIGUOUS'));

  // 429 rate-limit surfaces GITHUB_RATE_LIMITED warning without throwing.
  apiStatus = 429;
  service.githubClient.etagCache.clear();
  const check4 = await service.checkUpdates();
  assert.ok(check4.warnings.some((w) => w.code === 'GITHUB_RATE_LIMITED'));
});

test('GitHub update verifies digest, sidecar, unverified warning, modId mismatch, and auto-rolls back on post-write failure', async (t) => {
  const jarV2 = makeFabricModJar('arcana', '2.0.0');
  const jarV2Digest = sha256Hex(jarV2);
  const jarWrongMod = makeFabricModJar('other-mod', '2.0.0');
  const dlUrl = 'https://github.com/acme/arcana/releases/download/v2.0.0/arcana-2.0.0.jar';
  const cdnUrl = 'https://release-assets.githubusercontent.com/github-production-release-asset/arcana-2.0.0.jar';
  const sidecarUrl = 'https://github.com/acme/arcana/releases/download/v2.0.0/arcana-2.0.0.jar.sha256';

  // Case A: Verified via GitHub digest across redirect to release-assets.githubusercontent.com
  {
    const gh = makeGitHubFetch({
      releases: [{
        id: 301,
        tag_name: 'v2.0.0',
        draft: false,
        prerelease: false,
        published_at: '2026-07-01T00:00:00Z',
        assets: [{
          id: 1,
          name: 'arcana-2.0.0.jar',
          size: jarV2.length,
          browser_download_url: dlUrl,
          digest: `sha256:${jarV2Digest}`,
        }],
      }],
      assets: {
        [dlUrl]: { redirectTo: cdnUrl },
        [cdnUrl]: { bytes: jarV2 },
      },
    });
    const { service, gameDir } = await makeService(t, { serviceOptions: { githubFetchImpl: gh.fetchImpl } });
    const { entry } = await seedLocalMod(service, gameDir);
    await service.setGitHubBinding(entry.id, { owner: 'acme', repo: 'arcana', assetGlob: 'arcana-*.jar', versionPrefix: 'v' });

    const job = await service.update({ entryIds: [entry.id] });
    const done = await waitForJob(service, job.id);
    assert.equal(done.status, 'done');
    assert.equal(done.result.updated.length, 1);
    assert.equal(done.result.updated[0].hashVerified, true);
    assert.equal(done.result.updated[0].integrityStatus, 'github-digest');
    assert.equal(done.result.updated[0].installed[0].source, 'local');
    assert.equal(done.result.updated[0].installed[0].externalSource.owner, 'acme');
    assert.ok(done.result.snapshot?.id);
  }

  // Case B: Digest mismatch fails cleanly without touching files
  {
    const gh = makeGitHubFetch({
      releases: [{
        id: 302,
        tag_name: 'v2.0.0',
        draft: false,
        prerelease: false,
        published_at: '2026-07-01T00:00:00Z',
        assets: [{
          id: 1,
          name: 'arcana-2.0.0.jar',
          size: jarV2.length,
          browser_download_url: dlUrl,
          digest: `sha256:${'0'.repeat(64)}`,
        }],
      }],
      assets: { [dlUrl]: { bytes: jarV2 } },
    });
    const { service, gameDir } = await makeService(t, { serviceOptions: { githubFetchImpl: gh.fetchImpl } });
    const { entry, fullPath, bytes: origBytes } = await seedLocalMod(service, gameDir);
    await service.setGitHubBinding(entry.id, { owner: 'acme', repo: 'arcana', assetGlob: 'arcana-*.jar', versionPrefix: 'v' });

    const job = await service.update({ entryIds: [entry.id] });
    const done = await waitForJob(service, job.id);
    assert.equal(done.status, 'done');
    assert.equal(done.result.updated.length, 0);
    assert.equal(done.result.failures[0].code, 'HASH_MISMATCH');
    assert.deepEqual(await readFile(fullPath), origBytes);
  }

  // Case C: Sidecar .sha256 verification succeeds
  {
    const gh = makeGitHubFetch({
      releases: [{
        id: 303,
        tag_name: 'v2.0.0',
        draft: false,
        prerelease: false,
        published_at: '2026-07-01T00:00:00Z',
        assets: [
          { id: 1, name: 'arcana-2.0.0.jar', size: jarV2.length, browser_download_url: dlUrl },
          { id: 2, name: 'arcana-2.0.0.jar.sha256', size: 80, browser_download_url: sidecarUrl },
        ],
      }],
      assets: {
        [dlUrl]: { bytes: jarV2 },
        [sidecarUrl]: { bytes: Buffer.from(`${jarV2Digest}  arcana-2.0.0.jar\n`) },
      },
    });
    const { service, gameDir } = await makeService(t, { serviceOptions: { githubFetchImpl: gh.fetchImpl } });
    const { entry } = await seedLocalMod(service, gameDir);
    await service.setGitHubBinding(entry.id, { owner: 'acme', repo: 'arcana', assetGlob: 'arcana-*.jar', versionPrefix: 'v' });

    const job = await service.update({ entryIds: [entry.id] });
    const done = await waitForJob(service, job.id);
    assert.equal(done.status, 'done');
    assert.equal(done.result.updated[0].hashVerified, true);
    assert.equal(done.result.updated[0].integrityStatus, 'sidecar-sha256');
  }

  // Case D: Unverified release installs with explicit warning & hashVerified: false
  {
    const gh = makeGitHubFetch({
      releases: [{
        id: 304,
        tag_name: 'v2.0.0',
        draft: false,
        prerelease: false,
        published_at: '2026-07-01T00:00:00Z',
        assets: [{ id: 1, name: 'arcana-2.0.0.jar', size: jarV2.length, browser_download_url: dlUrl }],
      }],
      assets: { [dlUrl]: { bytes: jarV2 } },
    });
    const { service, gameDir } = await makeService(t, { serviceOptions: { githubFetchImpl: gh.fetchImpl } });
    const { entry } = await seedLocalMod(service, gameDir);
    await service.setGitHubBinding(entry.id, { owner: 'acme', repo: 'arcana', assetGlob: 'arcana-*.jar', versionPrefix: 'v' });

    const job = await service.update({ entryIds: [entry.id] });
    const done = await waitForJob(service, job.id);
    assert.equal(done.status, 'done');
    assert.equal(done.result.updated[0].hashVerified, false);
    assert.equal(done.result.updated[0].integrityStatus, 'unverified-upstream-hash');
    assert.ok(done.result.warnings.some((w) => w.code === 'GITHUB_UNVERIFIED_HASH'));
  }

  // Case E: Mismatched top-level modId rejected with GITHUB_MOD_MISMATCH
  {
    const gh = makeGitHubFetch({
      releases: [{
        id: 305,
        tag_name: 'v2.0.0',
        draft: false,
        prerelease: false,
        published_at: '2026-07-01T00:00:00Z',
        assets: [{
          id: 1,
          name: 'arcana-2.0.0.jar',
          size: jarWrongMod.length,
          browser_download_url: dlUrl,
          digest: `sha256:${sha256Hex(jarWrongMod)}`,
        }],
      }],
      assets: { [dlUrl]: { bytes: jarWrongMod } },
    });
    const { service, gameDir } = await makeService(t, { serviceOptions: { githubFetchImpl: gh.fetchImpl } });
    const { entry, fullPath, bytes: origBytes } = await seedLocalMod(service, gameDir);
    await service.setGitHubBinding(entry.id, { owner: 'acme', repo: 'arcana', assetGlob: 'arcana-*.jar', versionPrefix: 'v' });

    const job = await service.update({ entryIds: [entry.id] });
    const done = await waitForJob(service, job.id);
    assert.equal(done.status, 'done');
    assert.equal(done.result.updated.length, 0);
    assert.equal(done.result.failures[0].code, 'GITHUB_MOD_MISMATCH');
    assert.deepEqual(await readFile(fullPath), origBytes);
  }

  // Case F: Post-write state save failure triggers _autoRollbackUpdate and restores original JAR
  {
    const gh = makeGitHubFetch({
      releases: [{
        id: 306,
        tag_name: 'v2.0.0',
        draft: false,
        prerelease: false,
        published_at: '2026-07-01T00:00:00Z',
        assets: [{
          id: 1,
          name: 'arcana-2.0.0.jar',
          size: jarV2.length,
          browser_download_url: dlUrl,
          digest: `sha256:${jarV2Digest}`,
        }],
      }],
      assets: { [dlUrl]: { bytes: jarV2 } },
    });
    const { service, gameDir } = await makeService(t, { serviceOptions: { githubFetchImpl: gh.fetchImpl } });
    const { entry, fullPath, bytes: origBytes } = await seedLocalMod(service, gameDir);
    await service.setGitHubBinding(entry.id, { owner: 'acme', repo: 'arcana', assetGlob: 'arcana-*.jar', versionPrefix: 'v' });

    // Inject one-shot failure on the ledger save inside updateGitHubMod (after file move).
    const realSave = service._queueStateSave.bind(service);
    let failOnce = true;
    service._queueStateSave = async () => {
      if (failOnce) {
        failOnce = false;
        throw new Error('injected-ledger-save-failure');
      }
      return realSave();
    };

    const job = await service.update({ entryIds: [entry.id] });
    const done = await waitForJob(service, job.id);
    assert.equal(done.status, 'error');
    assert.equal(done.error.details.rolledBack, true);
    assert.ok(done.error.details.snapshotId);
    assert.ok(done.error.details.safetySnapshotId);
    // Original JAR must be restored and new JAR must not remain.
    assert.deepEqual(await readFile(fullPath), origBytes);
    const modFiles = await readdir(join(gameDir, 'versions', '1.21.1-fabric', 'mods'));
    assert.deepEqual(modFiles, ['arcana-1.0.0.jar']);
  }
});

test('diagnoseCrash is strictly read-only, reports no-update-snapshot, and matches post-update MixinApplyError', async (t) => {
  const jarV2 = makeFabricModJar('arcana', '2.0.0');
  const dlUrl = 'https://github.com/acme/arcana/releases/download/v2.0.0/arcana-2.0.0.jar';
  const gh = makeGitHubFetch({
    releases: [{
      id: 401,
      tag_name: 'v2.0.0',
      draft: false,
      prerelease: false,
      published_at: '2026-07-01T00:00:00Z',
      assets: [{
        id: 1,
        name: 'arcana-2.0.0.jar',
        size: jarV2.length,
        browser_download_url: dlUrl,
        digest: `sha256:${sha256Hex(jarV2)}`,
      }],
    }],
    assets: { [dlUrl]: { bytes: jarV2 } },
  });
  const { service, gameDir } = await makeService(t, { serviceOptions: { githubFetchImpl: gh.fetchImpl } });
  const { entry } = await seedLocalMod(service, gameDir);

  // Before any update snapshot, diagnoseCrash returns no-update-snapshot.
  const emptyDiag = await service.diagnoseCrash();
  assert.equal(emptyDiag.readOnly, true);
  assert.equal(emptyDiag.found, false);
  assert.equal(emptyDiag.reason, 'no-update-snapshot');

  // Perform a GitHub update to produce a real reason='update' snapshot.
  await service.setGitHubBinding(entry.id, { owner: 'acme', repo: 'arcana', assetGlob: 'arcana-*.jar', versionPrefix: 'v' });
  const job = await service.update({ entryIds: [entry.id] });
  const done = await waitForJob(service, job.id);
  assert.equal(done.status, 'done');
  const snapshotId = done.result.snapshot.id;

  // Write a post-update crash report referencing arcana.mixins.json.
  const crashDir = join(gameDir, 'versions', '1.21.1-fabric', 'crash-reports');
  await mkdir(crashDir, { recursive: true });
  await new Promise((resolve) => setTimeout(resolve, 20));
  const crashFile = join(crashDir, 'crash-2026-07-02_12.00.00-client.txt');
  await writeFile(crashFile, [
    '---- Minecraft Crash Report ----',
    'Time: 2026-07-02 12:00:00',
    'org.spongepowered.asm.mixin.transformer.throwables.MixinApplyError: Mixin [arcana.mixins.json:PlayerMixin] from mod arcana FAILED during apply',
    '\tat org.spongepowered.asm.mixin.transformer.MixinProcessor.applyMixins(MixinProcessor.java:392)',
  ].join('\n'));

  const snapsBefore = await service.listSnapshots();
  const modsBefore = await readdir(join(gameDir, 'versions', '1.21.1-fabric', 'mods'));

  const diag = await service.diagnoseCrash();
  assert.equal(diag.readOnly, true);
  assert.equal(diag.found, true);
  assert.equal(diag.reason, 'findings-detected');
  assert.equal(diag.recommendedRollbackSnapshotId, snapshotId);
  assert.ok(diag.findings.length >= 1);
  assert.equal(diag.findings[0].file, 'crash-reports/crash-2026-07-02_12.00.00-client.txt');
  assert.equal(diag.findings[0].line, 3);
  assert.equal(diag.findings[0].culpritModId, 'arcana');
  assert.ok(diag.findings[0].relatedUpdates.length >= 1);

  // Strictly read-only: no files or snapshots were altered.
  assert.deepEqual(await readdir(join(gameDir, 'versions', '1.21.1-fabric', 'mods')), modsBefore);
  assert.equal((await service.listSnapshots()).length, snapsBefore.length);
});

test('HTTP routes and minecraft_manager tool expose GitHub binding and crash diagnosis actions', async (t) => {
  const jarV2 = makeFabricModJar('arcana', '2.0.0');
  const dlUrl = 'https://github.com/acme/arcana/releases/download/v2.0.0/arcana-2.0.0.jar';
  const gh = makeGitHubFetch({
    releases: [{
      id: 501,
      tag_name: 'v2.0.0',
      draft: false,
      prerelease: false,
      published_at: '2026-07-01T00:00:00Z',
      assets: [{
        id: 1,
        name: 'arcana-2.0.0.jar',
        size: jarV2.length,
        browser_download_url: dlUrl,
        digest: `sha256:${sha256Hex(jarV2)}`,
      }],
    }],
    assets: { [dlUrl]: { bytes: jarV2 } },
  });
  const { service, gameDir } = await makeService(t, { serviceOptions: { githubFetchImpl: gh.fetchImpl } });
  const { entry } = await seedLocalMod(service, gameDir);

  const handler = createRouteHandler(service);
  const server = createServer((req, res) => { void handler(req, res); });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;

  const indexRes = await (await fetch(`${base}/api/pclbox`)).json();
  assert.ok(indexRes.data.endpoints.includes('github/preview'));
  assert.ok(indexRes.data.endpoints.includes('github/bind'));
  assert.ok(indexRes.data.endpoints.includes('github/unbind'));
  assert.ok(indexRes.data.endpoints.includes('github/ai-match'));
  assert.ok(indexRes.data.endpoints.includes('crash-diagnose'));

  const post = async (path, body) => {
    const res = await fetch(`${base}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: base },
      body: JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };

  const previewRes = await post('/api/pclbox/github/preview', {
    entryId: entry.id,
    owner: 'acme',
    repo: 'arcana',
    assetGlob: 'arcana-*.jar',
    versionPrefix: 'v',
  });
  assert.equal(previewRes.status, 200);
  assert.equal(previewRes.body.data.candidates.length, 1);

  const bindRes = await post('/api/pclbox/github/bind', {
    entryId: entry.id,
    owner: 'acme',
    repo: 'arcana',
    assetGlob: 'arcana-*.jar',
    versionPrefix: 'v',
  });
  assert.equal(bindRes.status, 200);
  assert.equal(bindRes.body.data.entry.externalSource.owner, 'acme');

  const unbindRes = await post('/api/pclbox/github/unbind', { entryId: entry.id });
  assert.equal(unbindRes.status, 200);
  assert.equal(unbindRes.body.data.cleared, true);

  const diagRes = await (await fetch(`${base}/api/pclbox/crash-diagnose`)).json();
  assert.equal(diagRes.ok, true);
  assert.equal(diagRes.data.readOnly, true);
  assert.equal(diagRes.data.reason, 'no-update-snapshot');

  // Tool actions
  const tool = createMinecraftTool(service);
  assert.equal(tool.isConcurrencySafe({ action: 'preview_github_binding' }), true);
  assert.equal(tool.isConcurrencySafe({ action: 'diagnose_crash' }), true);
  assert.equal(tool.isConcurrencySafe({ action: 'bind_github_source' }), false);

  const tPreview = await tool.execute({
    action: 'preview_github_binding',
    entry_id: entry.id,
    github_owner: 'acme',
    github_repo: 'arcana',
    asset_glob: 'arcana-*.jar',
    version_prefix: 'v',
  });
  assert.equal(tPreview.ok, true);
  assert.equal(tPreview.data.candidates.length, 1);

  const tBind = await tool.execute({
    action: 'bind_github_source',
    entry_id: entry.id,
    github_owner: 'acme',
    github_repo: 'arcana',
    asset_glob: 'arcana-*.jar',
    version_prefix: 'v',
  });
  assert.equal(tBind.ok, true);
  assert.equal(tBind.data.entry.externalSource.repo, 'arcana');

  const tUnbind = await tool.execute({
    action: 'clear_github_source',
    entry_id: entry.id,
  });
  assert.equal(tUnbind.ok, true);
  assert.equal(tUnbind.data.cleared, true);

  const tDiag = await tool.execute({ action: 'diagnose_crash' });
  assert.equal(tDiag.ok, true);
  assert.equal(tDiag.data.readOnly, true);
});

test('manual AI GitHub matching fills a validated binding, narrows ambiguous assets, and never persists a binding', async (t) => {
  const jarV2 = makeFabricModJar('arcana', '2.0.0');
  const fabricUrl = 'https://github.com/acme/arcana/releases/download/v2.0.0/arcana-fabric-2.0.0.jar';
  const forgeUrl = 'https://github.com/acme/arcana/releases/download/v2.0.0/arcana-forge-2.0.0.jar';
  const gh = makeGitHubFetch({
    releases: [{
      id: 601,
      tag_name: 'v2.0.0',
      draft: false,
      prerelease: false,
      published_at: '2026-07-01T00:00:00Z',
      assets: [
        { id: 1, name: 'arcana-fabric-2.0.0.jar', size: jarV2.length, browser_download_url: fabricUrl, digest: `sha256:${sha256Hex(jarV2)}` },
        { id: 2, name: 'arcana-forge-2.0.0.jar', size: jarV2.length, browser_download_url: forgeUrl, digest: `sha256:${sha256Hex(jarV2)}` },
      ],
    }],
  });
  const searchQueries = [];
  const aiSystems = [];
  const ai = {
    isAvailable: () => true,
    complete: async ({ system, prompt }) => {
      aiSystems.push(system);
      if (system.includes('identify the official GitHub repository')) {
        assert.match(prompt, /candidate_repositories/);
        assert.match(prompt, /acme/);
        return JSON.stringify({
          match: true,
          owner: 'acme',
          repo: 'arcana',
          confidence: 'high',
          reason: '搜索结果明确指向 acme/arcana。',
        });
      }
      if (system.includes('conservative GitHub Release asset rule')) {
        assert.match(prompt, /arcana-fabric-2\.0\.0\.jar/);
        return JSON.stringify({
          assetGlob: 'arcana-*.jar',
          versionPrefix: 'v',
          includePrerelease: false,
          confidence: 'medium',
          reason: '先按仓库名匹配，必要时再按加载器收窄。',
        });
      }
      throw new Error('unexpected AI prompt');
    },
  };
  const web = {
    search: async (query) => {
      searchQueries.push(query);
      return [{
        title: 'acme/arcana — Arcana Minecraft mod',
        url: 'https://github.com/acme/arcana',
        snippet: 'Arcana mod releases for Minecraft.',
      }];
    },
  };
  const { service, gameDir } = await makeService(t, {
    serviceOptions: { githubFetchImpl: gh.fetchImpl, ai, web },
  });
  const { entry } = await seedLocalMod(service, gameDir);

  const result = await service.suggestGitHubBinding(entry.id);
  assert.equal(result.readOnly, true);
  assert.equal(result.binding.owner, 'acme');
  assert.equal(result.binding.repo, 'arcana');
  assert.equal(result.binding.assetGlob, '*arcana*fabric*.jar');
  assert.equal(result.binding.includePrerelease, false);
  assert.equal(result.autoAdjusted, true);
  assert.equal(result.confidence, 'medium');
  assert.equal(result.candidates.length, 1);
  assert.equal(result.candidates[0].fileName, 'arcana-fabric-2.0.0.jar');
  assert.equal(result.ambiguous.length, 0);
  assert.ok(searchQueries.length >= 1);
  assert.equal(aiSystems.length, 2);
  assert.match(result.reason, /搜索结果/);

  // Calling the match action must not bind or change the installed entry.
  const boot = await service.getBootstrap();
  assert.equal(boot.installed.find((item) => item.id === entry.id).externalSource, null);

  const handler = createRouteHandler(service);
  const server = createServer((req, res) => { void handler(req, res); });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const res = await fetch(`${base}/api/pclbox/github/ai-match`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: base },
    body: JSON.stringify({ entryId: entry.id }),
  });
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.ok, true);
  assert.equal(body.data.binding.assetGlob, '*arcana*fabric*.jar');
});

test('AI GitHub matching reports AI_UNAVAILABLE without changing state', async (t) => {
  const { service, gameDir } = await makeService(t);
  const { entry } = await seedLocalMod(service, gameDir);
  await assert.rejects(
    () => service.suggestGitHubBinding(entry.id),
    (error) => error.code === 'AI_UNAVAILABLE',
  );
  const boot = await service.getBootstrap();
  assert.equal(boot.installed.find((item) => item.id === entry.id).externalSource, null);
});
