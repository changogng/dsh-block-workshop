import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, readdir, readFile, symlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { PclBoxService } from '../lib/service.js';
import { downloadOnce, validateDownloadUrl } from '../lib/downloader.js';
import { parseGitHubRepoUrl, validateGitHubBinding } from '../lib/github-releases.js';
import { restoreSnapshotFiles } from '../lib/snapshots.js';
import { CurseForgeSource } from '../lib/catalog.js';
import { zh, en } from '../src/i18n.js';
import { makeFixtureGame, makeZip, testTempDir } from './helpers.mjs';

function makeFabricJar(modId, version, { name = modId } = {}) {
  return makeZip({
    'fabric.mod.json': JSON.stringify({ schemaVersion: 1, id: modId, version, name }),
  });
}

test('audit 1.7.2: downloadOnce validates redirects hop-by-hop, strips CurseForge API key, and blocks non-443 ports', async (t) => {
  const dataDir = await testTempDir(t);
  assert.throws(
    () => validateDownloadUrl('https://cdn.modrinth.com:8443/data/a.jar'),
    (err) => err?.code === 'UNTRUSTED_DOWNLOAD_URL',
  );

  // 1. Untrusted redirect hop is blocked BEFORE following
  const seenBlocked = [];
  const blockFetch = async (url, init) => {
    assert.equal(init.redirect, 'manual');
    seenBlocked.push(String(url));
    if (seenBlocked.length === 1) {
      return new Response(null, { status: 302, headers: { location: 'https://evil.example/payload.jar' } });
    }
    return new Response('should-not-run', { status: 200 });
  };
  await assert.rejects(
    () => downloadOnce({ dataDir, maxDownloadBytes: 1024 * 1024, fetchImpl: blockFetch, useProxyDownloads: false }, 'https://cdn.modrinth.com/a.jar'),
    (err) => err?.code === 'UNTRUSTED_DOWNLOAD_URL',
  );
  assert.equal(seenBlocked.length, 1);

  // 2. Redirect from .forgecdn.net to mod.mcimirror.top strips x-api-key
  const seenCalls = [];
  const cfFetch = async (url, init) => {
    seenCalls.push({ url: String(url), apiKey: init?.headers?.['x-api-key'] ?? null });
    if (seenCalls.length === 1) {
      return new Response(null, { status: 302, headers: { location: 'https://mod.mcimirror.top/files/1/2/mod.jar' } });
    }
    return new Response(Buffer.from('jar-bytes'), { status: 200 });
  };
  const result = await downloadOnce(
    {
      dataDir,
      maxDownloadBytes: 1024 * 1024,
      fetchImpl: cfFetch,
      useProxyDownloads: false,
      catalog: { curseforge: { mode: 'official', apiKey: 'secret-cf-key' } },
    },
    'https://edge.forgecdn.net/files/1/2/mod.jar',
    { allowForgeCdn: true },
  );
  assert.equal(result.bytes, 9);
  assert.equal(seenCalls.length, 2);
  assert.equal(seenCalls[0].apiKey, 'secret-cf-key');
  assert.equal(seenCalls[1].apiKey, null);
});

test('audit 1.7.2: GitHub binding and repo URL parser reject dot-traversal, non-HTTP schemes, and reserved GitHub paths', () => {
  assert.throws(() => validateGitHubBinding({ owner: 'acme', repo: '..' }), (err) => err?.code === 'INVALID_GITHUB_BINDING');
  assert.throws(() => validateGitHubBinding({ owner: 'acme', repo: '.' }), (err) => err?.code === 'INVALID_GITHUB_BINDING');

  assert.equal(parseGitHubRepoUrl('https://github.com/topics/minecraft-mods'), null);
  assert.equal(parseGitHubRepoUrl('https://github.com/sponsors/someauthor'), null);
  assert.equal(parseGitHubRepoUrl('https://github.com/orgs/FabricMC/repositories'), null);
  assert.equal(parseGitHubRepoUrl('https://github.com/search/repositories'), null);
  assert.equal(parseGitHubRepoUrl('ftp://github.com/acme/coolmod'), null);
  assert.equal(parseGitHubRepoUrl('https://github.com/acme/..'), null);

  const ok = parseGitHubRepoUrl('https://github.com/FabricMC/fabric-api/releases');
  assert.deepEqual(ok, { owner: 'FabricMC', repo: 'fabric-api', url: 'https://github.com/FabricMC/fabric-api' });
});

test('audit 1.7.2: suggestGitHubBinding auto-adjusts glob in-memory with a single GitHub API request and blocks symlinked JARs', async (t) => {
  const root = await testTempDir(t);
  const gameDir = join(root, 'game');
  const dataDir = join(root, 'data');
  await mkdir(gameDir, { recursive: true });
  await makeFixtureGame(gameDir);
  const modsDir = join(gameDir, 'mods');
  await mkdir(modsDir, { recursive: true });

  const jar10 = makeFabricJar('coolmod', '1.0.0', { name: 'CoolMod' });
  await writeFile(join(modsDir, 'coolmod-1.0.0.jar'), jar10);

  let releaseFetches = 0;
  const ghFetch = async (url) => {
    if (String(url).includes('/releases')) {
      releaseFetches += 1;
      return new Response(JSON.stringify([
        {
          id: 501,
          tag_name: 'v2.0.0',
          draft: false,
          prerelease: false,
          published_at: '2026-04-10T00:00:00Z',
          html_url: 'https://github.com/acme/coolmod/releases/tag/v2.0.0',
          assets: [
            { name: 'coolmod-fabric-2.0.0.jar', size: 1200, browser_download_url: 'https://github.com/acme/coolmod/releases/download/v2.0.0/coolmod-fabric-2.0.0.jar' },
            { name: 'coolmod-forge-2.0.0.jar', size: 1200, browser_download_url: 'https://github.com/acme/coolmod/releases/download/v2.0.0/coolmod-forge-2.0.0.jar' },
          ],
        },
      ]), { status: 200, headers: { 'content-type': 'application/json', etag: '"etag-v2"' } });
    }
    return new Response('not found', { status: 404 });
  };

  let aiCall = 0;
  const fakeAi = {
    isAvailable: () => true,
    complete: async () => {
      aiCall += 1;
      if (aiCall === 1) {
        return JSON.stringify({ match: true, owner: 'acme', repo: 'coolmod', confidence: 'high', reason: '匹配官方仓库' });
      }
      // Deliberately propose an ambiguous glob `*.jar` to trigger the auto-adjust fallback loop
      return JSON.stringify({ assetGlob: '*.jar', versionPrefix: '', includePrerelease: false, confidence: 'medium', reason: '测试歧义收窄' });
    },
  };
  const fakeWeb = {
    search: async () => [
      { title: 'Minecraft Topics', url: 'https://github.com/topics/minecraft', snippet: 'topic page' },
      { title: 'CoolMod Official', url: 'https://github.com/acme/coolmod', snippet: 'coolmod official repo' },
    ],
  };

  const service = new PclBoxService({
    dataDir,
    env: { USERPROFILE: root, APPDATA: join(root, 'appdata') },
    catalog: {
      sourceInfo: () => [{ id: 'modrinth', name: 'Modrinth', enabled: true, kinds: ['mod'] }],
      getVersionsByHashes: async () => ({}),
      getProjects: async () => [],
    },
    ai: fakeAi,
    web: fakeWeb,
    githubFetchImpl: ghFetch,
    fetchImpl: ghFetch,
    useProxyDownloads: false,
  });
  await service.setSettings({ gameDir, versionId: '1.21.1-fabric', isolationMode: 'shared' });
  const adopted = await service.adoptExisting();
  const entry = adopted.local[0];
  assert.ok(entry);

  const suggestion = await service.suggestGitHubBinding(entry.id);
  assert.equal(suggestion.autoAdjusted, true);
  assert.equal(suggestion.candidates.length, 1);
  assert.equal(suggestion.candidates[0].fileName, 'coolmod-fabric-2.0.0.jar');
  // Must have fetched GitHub releases ONLY ONCE, evaluating all fallback globs in memory
  assert.equal(releaseFetches, 1);

  // Replace local mod with a symlink and verify resolveLocalModEntryForGitHub rejects it
  const externalJar = join(root, 'outside.jar');
  await writeFile(externalJar, jar10);
  const { rm } = await import('node:fs/promises');
  await rm(join(modsDir, 'coolmod-1.0.0.jar'));
  await symlink(externalJar, join(modsDir, 'coolmod-1.0.0.jar'));
  await assert.rejects(
    () => service.previewGitHubBinding(entry.id, { owner: 'acme', repo: 'coolmod', assetGlob: '*fabric*.jar' }),
    (err) => err?.code === 'GITHUB_JAR_UNREADABLE',
  );
});

test('audit 1.7.2: restoreSnapshotFiles rejects symlinked snapshot entries without touching live files', async (t) => {
  const root = await testTempDir(t);
  const installRoot = join(root, 'instance');
  const snapshotsDir = join(root, 'snapshots');
  const snapFilesDir = join(snapshotsDir, 'snap-symlink-test', 'files');
  await mkdir(join(installRoot, 'mods'), { recursive: true });
  await mkdir(snapFilesDir, { recursive: true });

  const liveFile = join(installRoot, 'mods', 'keep.jar');
  await writeFile(liveFile, 'live-content');
  const outsideTarget = join(root, 'secret.txt');
  await writeFile(outsideTarget, 'secret');
  await symlink(outsideTarget, join(snapFilesDir, 'options.txt'));

  const manifest = {
    id: 'snap-symlink-test',
    paths: {
      mods: { present: false },
      resourcepacks: { present: false },
      shaderpacks: { present: false },
      config: { present: false },
      defaultconfigs: { present: false },
      'options.txt': { present: true, type: 'file' },
    },
  };

  await assert.rejects(
    () => restoreSnapshotFiles(snapshotsDir, { installRoot }, manifest, { report() {} }),
    (err) => err?.code === 'SNAPSHOT_CORRUPT',
  );
  // Live file must remain untouched because pre-validation failed before rm()
  assert.equal(await readFile(liveFile, 'utf8'), 'live-content');
});

test('audit 1.7.2: CurseForgeSource._request aborts promptly during retry backoff', async () => {
  const controller = new AbortController();
  let calls = 0;
  const cf = new CurseForgeSource({
    retries: 2,
    fetchImpl: async () => {
      calls += 1;
      setTimeout(() => controller.abort(new Error('user-cancel')), 20);
      return new Response('rate limited', { status: 429 });
    },
  });
  const start = Date.now();
  await assert.rejects(
    () => cf._request('/mods/123', { signal: controller.signal }),
    (err) => err?.code === 'ABORTED',
  );
  assert.equal(calls, 1);
  assert.ok(Date.now() - start < 400, 'should abort promptly during backoff rather than waiting full 650ms');
});

test('audit 1.7.2: every PclBoxError code in lib/ has zh and en i18n coverage', async () => {
  const libDir = new URL('../lib/', import.meta.url);
  const files = (await readdir(libDir)).filter((name) => name.endsWith('.js'));
  const codes = new Set();
  for (const file of files) {
    const content = await readFile(new URL(file, libDir), 'utf8');
    for (const match of content.matchAll(/new PclBoxError\(\s*['"]([A-Z0-9_]+)['"]/gu)) {
      codes.add(match[1]);
    }
  }
  const missingZh = [...codes].filter((code) => !Object.prototype.hasOwnProperty.call(zh, `error.${code}`));
  const missingEn = [...codes].filter((code) => !Object.prototype.hasOwnProperty.call(en, `error.${code}`));
  assert.deepEqual(missingZh, []);
  assert.deepEqual(missingEn, []);
});
