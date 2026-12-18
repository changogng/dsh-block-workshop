import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtemp, mkdir, rm, writeFile, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRouteHandler } from '../lib/routes.js';
import { findWorldRoot } from '../lib/zip.js';
import { pickLatestCompatible } from '../lib/modrinth.js';
import { PclBoxService } from '../lib/service.js';

async function withServer(handler, fn) {
  const server = http.createServer(handler);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('image proxy blocks SVG XSS, blocks untrusted redirects, and sets sandbox CSP on safe images', async () => {
  const mockFetch = async (url) => {
    const href = String(url);
    if (href.includes('evil.svg')) {
      return new Response('<svg onload="alert(1)"></svg>', {
        status: 200,
        headers: { 'content-type': 'image/svg+xml' },
      });
    }
    if (href.includes('redirect-ssrf')) {
      return new Response('', {
        status: 302,
        headers: { location: 'http://127.0.0.1:8080/internal' },
      });
    }
    if (href.includes('good.png')) {
      return new Response(Buffer.from([0x89, 0x50, 0x4e, 0x47]), {
        status: 200,
        headers: { 'content-type': 'image/png' },
      });
    }
    return new Response('not found', { status: 404 });
  };
  const fakeService = {
    async init() {},
    jobs: new Map(),
    clearFinishedJobs() { return []; },
  };
  const handler = createRouteHandler(fakeService, { fetchImpl: mockFetch });
  await withServer(handler, async (baseUrl) => {
    const svgRes = await fetch(`${baseUrl}/api/pclbox/image?src=${encodeURIComponent('https://cdn.modrinth.com/evil.svg')}`);
    assert.equal(svgRes.status, 502);

    const ssrfRes = await fetch(`${baseUrl}/api/pclbox/image?src=${encodeURIComponent('https://cdn.modrinth.com/redirect-ssrf')}`);
    assert.equal(ssrfRes.status, 400);
    const ssrfBody = await ssrfRes.json();
    assert.equal(ssrfBody.error.code, 'BAD_IMAGE_URL');

    const okRes = await fetch(`${baseUrl}/api/pclbox/image?src=${encodeURIComponent('https://cdn.modrinth.com/good.png')}`);
    assert.equal(okRes.status, 200);
    assert.equal(okRes.headers.get('content-type'), 'image/png');
    assert.match(okRes.headers.get('content-security-policy') ?? '', /sandbox/);

    const crossSiteRes = await fetch(`${baseUrl}/api/pclbox/jobs/clear`, {
      method: 'POST',
      headers: { 'Sec-Fetch-Site': 'cross-site' },
    });
    assert.equal(crossSiteRes.status, 403);
  });
});

test('findWorldRoot handles uppercase LEVEL.DAT at ZIP root without bogus prefix', () => {
  const entries = [
    { name: 'LEVEL.DAT', isDirectory: false },
    { name: 'region/r.0.0.mca', isDirectory: false },
  ];
  const root = findWorldRoot(entries);
  assert.equal(root.prefix, '');
  assert.equal(root.entries.length, 2);
});

test('pickLatestCompatible handles missing or invalid dates safely', () => {
  const target = { valid: true, minecraftVersion: '1.21.1', loader: 'fabric', shaderLoaders: [] };
  const makeVer = (id, date) => ({
    id,
    version_type: 'release',
    game_versions: ['1.21.1'],
    loaders: ['fabric'],
    date_published: date,
    files: [{ primary: true, url: `https://cdn.modrinth.com/${id}.jar` }],
  });
  const picked = pickLatestCompatible([
    makeVer('missing-date', null),
    makeVer('newest', '2025-05-01T00:00:00Z'),
    makeVer('bad-date', 'not-a-date'),
  ], target, 'mod');
  assert.equal(picked?.id, 'newest');
});

test('service _verifyFileHashes formats readable label and _combineSignals works on Node 18', () => {
  const svc = new PclBoxService({ dataDir: tmpdir() });
  assert.throws(
    () => svc._verifyFileHashes({ tempFile: '/tmp/foo.jar', sha1: 'aaa', sha512: 'bbb' }, { sha1: 'ccc' }),
    (err) => err.code === 'HASH_MISMATCH' && !err.message.includes('[object Object]') && err.message.includes('foo.jar'),
  );
  const ext = new AbortController();
  const combined = svc._combineSignals(ext.signal);
  assert.equal(combined.signal.aborted, false);
  ext.abort(new Error('cancel'));
  assert.equal(combined.signal.aborted, true);
  combined.cleanup();
  svc.dispose();
});

test('_restoreSnapshotFiles validates snapshot integrity before deleting live files', async () => {
  const work = await mkdtemp(join(tmpdir(), 'pclbox-snap-'));
  try {
    const installRoot = join(work, 'instance');
    const dataDir = join(work, 'data');
    await mkdir(join(installRoot, 'mods'), { recursive: true });
    await writeFile(join(installRoot, 'mods', 'keep.jar'), 'precious-mod', 'utf8');

    const svc = new PclBoxService({ dataDir });
    const manifest = {
      id: 'snap-corrupt-1234',
      paths: {
        mods: { present: true, type: 'directory' },
      },
    };
    await assert.rejects(
      () => svc._restoreSnapshotFiles({ installRoot }, manifest, { report() {} }),
      (err) => err.code === 'SNAPSHOT_CORRUPT',
    );
    // Live mod must still be intact because validation failed before rm()
    const content = await readFile(join(installRoot, 'mods', 'keep.jar'), 'utf8');
    assert.equal(content, 'precious-mod');
    svc.dispose();
  } finally {
    await rm(work, { recursive: true, force: true });
  }
});
