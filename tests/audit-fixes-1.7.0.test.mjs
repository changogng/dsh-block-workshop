import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, symlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { PclBoxService } from '../lib/service.js';
import { fetchGitHubValidated, GitHubReleaseClient, validateGitHubUrl } from '../lib/github-releases.js';
import { diagnosePostUpdateCrash } from '../lib/crash-diagnose.js';
import { checkWorldUpdate } from '../lib/updater.js';
import { validateDownloadUrl } from '../lib/downloader.js';
import { createRouteHandler } from '../lib/routes.js';
import { makeFixtureGame, makeZip, testTempDir } from './helpers.mjs';

async function createFixtureEnv(t) {
  const root = await testTempDir(t);
  const gameDir = join(root, 'game');
  const dataDir = join(root, 'data');
  await mkdir(gameDir, { recursive: true });
  await makeFixtureGame(gameDir);
  return { root, gameDir, dataDir };
}

function mockJsonResponse(payload, status = 200, headers = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}

function mockStreamResponse(bytes, status = 200, headers = {}) {
  return new Response(bytes, {
    status,
    headers: { 'content-type': 'application/octet-stream', ...headers },
  });
}

function makeFabricJar(modId, version, { name = modId, depends = {} } = {}) {
  return makeZip({
    'fabric.mod.json': JSON.stringify({
      schemaVersion: 1,
      id: modId,
      version,
      name,
      depends,
    }),
  });
}

function sha256Hex(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

test('audit: adoptExisting extracts real title and versionNumber from local mod JARs for GitHub update checks', async (t) => {
  const { root, gameDir, dataDir } = await createFixtureEnv(t);
  const modsDir = join(gameDir, 'mods');
  await mkdir(modsDir, { recursive: true });
  const jar10 = makeFabricJar('coolmod', '1.0.0', { name: 'Cool Local Mod' });
  const jar20 = makeFabricJar('coolmod', '2.0.0', { name: 'Cool Local Mod' });
  await writeFile(join(modsDir, 'coolmod-drop.jar'), jar10);

  const fakeCatalog = {
    sourceInfo: () => [{ id: 'modrinth', name: 'Modrinth', enabled: true, kinds: ['mod'] }],
    getVersionsByHashes: async () => ({}),
    getProjects: async () => [],
  };
  const ghFetch = async (url) => {
    if (String(url).includes('/releases')) {
      return mockJsonResponse([
        {
          id: 201,
          tag_name: 'v2.0.0',
          draft: false,
          prerelease: false,
          published_at: '2026-04-01T00:00:00Z',
          html_url: 'https://github.com/acme/coolmod/releases/tag/v2.0.0',
          assets: [
            {
              name: 'coolmod-2.0.0.jar',
              size: jar20.length,
              digest: `sha256:${sha256Hex(jar20)}`,
              browser_download_url: 'https://github.com/acme/coolmod/releases/download/v2.0.0/coolmod-2.0.0.jar',
            },
          ],
        },
      ]);
    }
    return new Response('not found', { status: 404 });
  };

  const service = new PclBoxService({
    dataDir,
    env: { USERPROFILE: root, APPDATA: join(root, 'appdata') },
    catalog: fakeCatalog,
    githubFetchImpl: ghFetch,
    fetchImpl: ghFetch,
    useProxyDownloads: false,
  });
  await service.setSettings({ gameDir, versionId: '1.21.1-fabric', isolationMode: 'shared' });

  const adopted = await service.adoptExisting();
  assert.equal(adopted.local.length, 1);
  assert.equal(adopted.local[0].title, 'Cool Local Mod');
  assert.equal(adopted.local[0].versionNumber, '1.0.0');

  await service.setGitHubBinding(adopted.local[0].id, {
    owner: 'acme',
    repo: 'coolmod',
    assetGlob: 'coolmod-*.jar',
  });

  const check = await service.checkUpdates();
  assert.equal(check.warnings.length, 0);
  assert.equal(check.updates.length, 1);
  assert.equal(check.updates[0].currentVersionNumber, '1.0.0');
  assert.equal(check.updates[0].newVersionNumber, '2.0.0');
});

test('audit: fetchGitHubValidated strips Authorization/Cookie on cross-origin redirect and blocks non-443 ports', async () => {
  assert.throws(
    () => validateGitHubUrl('https://github.com:8443/acme/mod/releases/download/v1/a.jar'),
    (err) => err?.code === 'UNTRUSTED_GITHUB_URL',
  );

  const seenCalls = [];
  const fakeFetch = async (url, init) => {
    seenCalls.push({ url: String(url), headers: { ...(init?.headers ?? {}) } });
    if (seenCalls.length === 1) {
      return new Response(null, {
        status: 302,
        headers: { location: 'https://release-assets.githubusercontent.com/presigned/mod.jar?sig=abc' },
      });
    }
    return new Response('ok', { status: 200 });
  };

  const { response, finalUrl } = await fetchGitHubValidated(
    fakeFetch,
    'https://github.com/acme/mod/releases/download/v1/mod.jar',
    { headers: { Authorization: 'Bearer secret-token', Cookie: 'sid=123', Accept: '*/*' } },
  );
  assert.equal(response.status, 200);
  assert.match(finalUrl, /^https:\/\/release-assets\.githubusercontent\.com\//u);
  assert.equal(seenCalls.length, 2);
  assert.equal(seenCalls[0].headers.Authorization, 'Bearer secret-token');
  assert.equal(seenCalls[0].headers.Cookie, 'sid=123');
  assert.equal(seenCalls[1].headers.Authorization, undefined);
  assert.equal(seenCalls[1].headers.Cookie, undefined);
  assert.equal(seenCalls[1].headers.Accept, '*/*');

  // Malformed Location header throws structured BAD_REDIRECT instead of raw TypeError
  const badRedirectFetch = async () => new Response(null, {
    status: 302,
    headers: { location: 'http://[::1' },
  });
  await assert.rejects(
    () => fetchGitHubValidated(badRedirectFetch, 'https://github.com/acme/mod/releases/download/v1/mod.jar'),
    (err) => err?.code === 'BAD_REDIRECT',
  );
});

test('audit: GitHubReleaseClient scopes ETag cache by perPage', async () => {
  const requests = [];
  const fakeFetch = async (url, init) => {
    requests.push({ url: String(url), etag: init?.headers?.['If-None-Match'] ?? null });
    if (String(url).includes('per_page=5')) {
      return new Response(JSON.stringify([{ id: 1, tag_name: 'v1', assets: [] }]), {
        status: 200,
        headers: { 'content-type': 'application/json', etag: '"etag-5"' },
      });
    }
    return new Response(JSON.stringify([{ id: 1, tag_name: 'v1', assets: [] }, { id: 2, tag_name: 'v2', assets: [] }]), {
      status: 200,
      headers: { 'content-type': 'application/json', etag: '"etag-15"' },
    });
  };

  const client = new GitHubReleaseClient({ fetchImpl: fakeFetch });
  const binding = { owner: 'acme', repo: 'coolmod', assetGlob: '*.jar' };
  const r1 = await client.listReleases(binding, { perPage: 5 });
  const r2 = await client.listReleases(binding, { perPage: 15 });
  assert.equal(r1.releases.length, 1);
  assert.equal(r2.releases.length, 2);
  // Second request with different perPage must NOT send the perPage=5 ETag
  assert.equal(requests[1].etag, null);
});

test('audit: updateGitHubMod runs mod compatibility preflight before writing files and rejects oversized sidecars', async (t) => {
  const { root, gameDir, dataDir } = await createFixtureEnv(t);
  const modsDir = join(gameDir, 'mods');
  await mkdir(modsDir, { recursive: true });

  const libJar = makeFabricJar('corelib', '1.0.0', { name: 'CoreLib' });
  const appV1 = makeFabricJar('myapp', '1.0.0', { name: 'MyApp', depends: { corelib: '>=1.0.0' } });
  // v2 requires corelib >= 2.0.0 which conflicts with installed corelib 1.0.0
  const appV2Incompatible = makeFabricJar('myapp', '2.0.0', { name: 'MyApp', depends: { corelib: '>=2.0.0' } });
  // v3 is compatible but points to an oversized sidecar
  const appV3OversizedSidecar = makeFabricJar('myapp', '3.0.0', { name: 'MyApp', depends: { corelib: '>=1.0.0' } });

  await writeFile(join(modsDir, 'corelib-1.0.0.jar'), libJar);
  await writeFile(join(modsDir, 'myapp-1.0.0.jar'), appV1);

  let mode = 'incompatible';
  const fakeCatalog = {
    sourceInfo: () => [{ id: 'modrinth', name: 'Modrinth', enabled: true, kinds: ['mod'] }],
    getVersionsByHashes: async () => ({}),
    getProjects: async () => [],
  };
  const ghFetch = async (url) => {
    const targetUrl = String(url);
    if (targetUrl.includes('/releases?')) {
      if (mode === 'incompatible') {
        return mockJsonResponse([{
          id: 2,
          tag_name: 'v2.0.0',
          draft: false,
          prerelease: false,
          published_at: '2026-04-02T00:00:00Z',
          assets: [{
            name: 'myapp-2.0.0.jar',
            size: appV2Incompatible.length,
            digest: `sha256:${sha256Hex(appV2Incompatible)}`,
            browser_download_url: 'https://github.com/acme/myapp/releases/download/v2.0.0/myapp-2.0.0.jar',
          }],
        }]);
      }
      return mockJsonResponse([{
        id: 3,
        tag_name: 'v3.0.0',
        draft: false,
        prerelease: false,
        published_at: '2026-04-03T00:00:00Z',
        assets: [
          {
            name: 'myapp-3.0.0.jar',
            size: appV3OversizedSidecar.length,
            browser_download_url: 'https://github.com/acme/myapp/releases/download/v3.0.0/myapp-3.0.0.jar',
          },
          {
            name: 'myapp-3.0.0.jar.sha256',
            size: 128 * 1024,
            browser_download_url: 'https://github.com/acme/myapp/releases/download/v3.0.0/myapp-3.0.0.jar.sha256',
          },
        ],
      }]);
    }
    if (targetUrl.endsWith('myapp-2.0.0.jar')) return mockStreamResponse(appV2Incompatible);
    if (targetUrl.endsWith('myapp-3.0.0.jar')) return mockStreamResponse(appV3OversizedSidecar);
    if (targetUrl.endsWith('myapp-3.0.0.jar.sha256')) {
      return new Response('a'.repeat(80 * 1024), { status: 200, headers: { 'content-length': String(80 * 1024) } });
    }
    return new Response('not found', { status: 404 });
  };

  const service = new PclBoxService({
    dataDir,
    env: { USERPROFILE: root, APPDATA: join(root, 'appdata') },
    catalog: fakeCatalog,
    githubFetchImpl: ghFetch,
    fetchImpl: ghFetch,
    useProxyDownloads: false,
  });
  await service.setSettings({ gameDir, versionId: '1.21.1-fabric', isolationMode: 'shared' });
  const adopted = await service.adoptExisting();
  const myApp = adopted.local.find((e) => e.title === 'MyApp');
  assert.ok(myApp);

  await service.setGitHubBinding(myApp.id, { owner: 'acme', repo: 'myapp', assetGlob: 'myapp-*.jar' });

  // 1. Incompatible GitHub release is blocked by preflight with UPDATE_BLOCKED; v1 JAR untouched
  const job1 = await service.update({ entryIds: [myApp.id] });
  const done1 = await service.waitForJob(job1.id);
  assert.equal(done1.status, 'done');
  assert.equal(done1.result.updated.length, 0);
  assert.equal(done1.result.failures.length, 1);
  assert.equal(done1.result.failures[0].code, 'UPDATE_BLOCKED');
  const stillV1 = await readFile(join(modsDir, 'myapp-1.0.0.jar'));
  assert.deepEqual(stillV1, appV1);

  // 2. Oversized sidecar is rejected cleanly before buffering
  mode = 'oversized-sidecar';
  await service.checkUpdates();
  const job2 = await service.update({ entryIds: [myApp.id] });
  const done2 = await service.waitForJob(job2.id);
  assert.equal(done2.status, 'done');
  assert.equal(done2.result.updated.length, 0);
  assert.equal(done2.result.failures.length, 1);
  assert.equal(done2.result.failures[0].code, 'HASH_MISMATCH');
});

test('audit: checkWorldUpdate validates redirect hops manually and blocks non-HTTP redirects', async () => {
  const seenUrls = [];
  const fakeFetch = async (url, init) => {
    assert.equal(init.redirect, 'manual');
    seenUrls.push(String(url));
    if (seenUrls.length === 1) {
      return new Response(null, { status: 302, headers: { location: 'file:///etc/passwd' } });
    }
    return new Response(null, { status: 200 });
  };
  const result = await checkWorldUpdate(
    { kind: 'world', source: 'url', sourceUrl: 'https://example.com/world.zip', etag: '"v1"' },
    { validateDownloadUrl, fetchImpl: fakeFetch },
  );
  assert.equal(result.skipped, true);
  assert.equal(result.reason, 'network');
  assert.equal(seenUrls.length, 1);
});

test('audit: diagnosePostUpdateCrash ignores symlinked latest.log and correlates abi-mismatch with recentUpdates', async (t) => {
  const { gameDir } = await createFixtureEnv(t);
  const logsDir = join(gameDir, 'logs');
  const crashDir = join(gameDir, 'crash-reports');
  await mkdir(logsDir, { recursive: true });
  await mkdir(crashDir, { recursive: true });

  // Create a secret file outside logs/ containing a Mixin error, and symlink latest.log to it.
  const externalFile = join(gameDir, 'external-secret.txt');
  await writeFile(externalFile, 'org.spongepowered.asm.mixin.transformer.throwables.MixinApplyError: from mod evilmod\n');
  await symlink(externalFile, join(logsDir, 'latest.log'));

  // Create a genuine crash report with a deep ABI mismatch stack frame matching a recently updated mod.
  await writeFile(
    join(crashDir, 'crash-2026-05-01-client.txt'),
    [
      '---- Minecraft Crash Report ----',
      'java.lang.NoSuchMethodError: net.fabricmc.sodium.client.render.WorldRenderer.rebuild()',
      '    at net.fabricmc.sodium.client.render.chunk.ChunkBuilder.compile(ChunkBuilder.java:88)',
    ].join('\n'),
  );

  const result = await diagnosePostUpdateCrash({
    installRoot: gameDir,
    sinceTimestamp: Date.now() - 60_000,
    recentUpdates: [{ title: 'Sodium', modId: 'sodium', projectSlug: 'sodium', versionNumber: '0.6.0' }],
    snapshotId: 'snap-test-1',
  });

  // Symlinked latest.log MUST be skipped
  assert.ok(!result.reportsChecked.some((r) => r.file === 'logs/latest.log'));
  assert.equal(result.found, true);
  const abi = result.findings.find((f) => f.kind === 'abi-mismatch');
  assert.ok(abi);
  assert.equal(abi.targetClass, 'net.fabricmc.sodium.client.render.chunk.ChunkBuilder');
  assert.equal(abi.relatedUpdates.length, 1);
  assert.equal(abi.relatedUpdates[0].modId, 'sodium');
});

test('audit: image proxy rejects URLs with credentials or non-443 ports', async () => {
  const fakeService = { fetchImpl: async () => new Response('should not fetch', { status: 200 }) };
  const handler = createRouteHandler(fakeService);

  const invoke = async (reqUrl) => {
    let statusCode = 0;
    let bodyText = '';
    const req = { url: reqUrl, method: 'GET', headers: { host: 'localhost' } };
    const res = {
      headersSent: false,
      writeHead(code) { statusCode = code; this.headersSent = true; },
      end(chunk) { bodyText = Buffer.isBuffer(chunk) ? chunk.toString('utf8') : String(chunk ?? ''); },
      setHeader() {},
    };
    await handler(req, res);
    return { statusCode, body: JSON.parse(bodyText) };
  };

  const r1 = await invoke('/api/pclbox/image?src=' + encodeURIComponent('https://user:pass@cdn.modrinth.com/a.png'));
  assert.equal(r1.statusCode, 400);
  assert.equal(r1.body.error.code, 'BAD_IMAGE_URL');

  const r2 = await invoke('/api/pclbox/image?src=' + encodeURIComponent('https://cdn.modrinth.com:8443/a.png'));
  assert.equal(r2.statusCode, 400);
  assert.equal(r2.body.error.code, 'BAD_IMAGE_URL');
});
