import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRouteHandler } from '../lib/routes.js';
import { createMinecraftTool } from '../lib/tool.js';
import { FakeModrinth, makeFakeFetch, makeJar, makeProject, makeService, makeVersion } from './helpers.mjs';

function routeFixture() {
  const rootProject = makeProject({ id: 'route-root', title: 'Route Root' });
  const depProject = makeProject({ id: 'route-dep', title: 'Route Dep' });
  const rootJar = makeJar('route-root');
  const depJar = makeJar('route-dep');
  const rootUrl = 'https://cdn.modrinth.com/data/route-root/root.jar';
  const depUrl = 'https://cdn.modrinth.com/data/route-dep/dep.jar';
  const rootVersion = makeVersion(rootProject, 'route-root-v1', {
    file: { filename: 'route-root.jar', url: rootUrl, bytes: rootJar },
    dependencies: [{ project_id: 'route-dep', dependency_type: 'required' }],
  });
  const depVersion = makeVersion(depProject, 'route-dep-v1', {
    file: { filename: 'route-dep.jar', url: depUrl, bytes: depJar },
  });
  return {
    modrinth: new FakeModrinth({
      projects: [rootProject, depProject],
      versions: [rootVersion, depVersion],
      hits: [{
        project_id: 'route-root', project_type: 'mod', slug: 'route-root', title: 'Route Root', description: 'desc', author: 'tester',
        categories: ['fabric'], display_categories: ['fabric'], downloads: 100, follows: 2, icon_url: null,
        date_modified: '2025-01-01', latest_version: 'route-root-v1', color: 0,
      }],
    }),
    bodies: {
      [rootUrl]: { bytes: rootJar },
      [depUrl]: { bytes: depJar },
      'https://cdn.modrinth.com/image.png': { bytes: Buffer.from([137, 80, 78, 71]), headers: { 'content-type': 'image/png' } },
    },
  };
}

async function startServer(t, service) {
  const handler = createRouteHandler(service);
  const server = createServer((req, res) => { void handler(req, res); });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => new Promise((resolve) => server.close(resolve)));
  const address = server.address();
  return { base: `http://127.0.0.1:${address.port}`, origin: `http://127.0.0.1:${address.port}` };
}

test('HTTP routes expose bootstrap, search, plan, install and reject cross-origin writes', async (t) => {
  const setup = routeFixture();
  const { service, gameDir } = await makeService(t, { modrinth: setup.modrinth, fetchImpl: makeFakeFetch(setup.bodies).fetchImpl });
  const { base, origin } = await startServer(t, service);
  const get = async (path) => {
    const res = await fetch(`${base}${path}`);
    return { status: res.status, body: await res.json() };
  };
  const post = async (path, body, originHeader = origin) => {
    const res = await fetch(`${base}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(originHeader ? { Origin: originHeader } : {}) },
      body: JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };
  const first = await get('/api/pclbox/bootstrap');
  assert.equal(first.status, 200);
  assert.equal(first.body.ok, true);
  assert.equal(first.body.data.target.valid, true);
  assert.equal(first.body.data.installed.length, 0);
  // Cross-origin writes fail before touching the Host service.
  const evil = await post('/api/pclbox/config', { allowBetaVersions: true }, 'http://evil.example');
  assert.equal(evil.status, 403);
  assert.equal(evil.body.error.code, 'BAD_ORIGIN');
  assert.equal((await service.getBootstrap()).settings.allowBetaVersions, false);
  const search = await post('/api/pclbox/search', { kind: 'mod', query: 'route', limit: 5 });
  assert.equal(search.status, 200);
  assert.equal(search.body.data.hits[0].id, 'route-root');
  const plan = await post('/api/pclbox/plan', { projectId: 'route-root', kind: 'mod' });
  assert.equal(plan.status, 200);
  assert.equal(plan.body.data.nodes.length, 2);
  assert.equal(JSON.stringify(plan.body.data).includes('cdn.modrinth.com'), false);
  const started = await post('/api/pclbox/install', { projectId: 'route-root' });
  assert.equal(started.status, 200);
  assert.ok(['queued', 'running'].includes(started.body.data.status));
  let job;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const state = await get(`/api/pclbox/job?id=${started.body.data.id}`);
    job = state.body.data;
    if (job.status === 'done' || job.status === 'error') break;
    await new Promise((resolve) => setTimeout(resolve, 30));
  }
  assert.equal(job.status, 'done');
  assert.equal(job.result.installed.length, 2);
  assert.equal((await get('/api/pclbox/bootstrap')).body.data.installed.length, 2);
  assert.ok((await get('/api/pclbox/bootstrap')).body.data.installed.every((entry) => !entry.relativePath.includes('..')));
  assert.equal(await import('node:fs/promises').then((fs) => fs.readFile(`${gameDir}/versions/1.21.1-fabric/mods/route-root.jar`, 'utf8')).then((text) => text.includes('route-root')), true);
  // Unknown routes and invalid JSON get stable error envelopes.
  const missing = await get('/api/pclbox/nope');
  assert.equal(missing.status, 404);
  assert.equal(missing.body.ok, false);
  const badJson = await fetch(`${base}/api/pclbox/search`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: '{' });
  assert.equal(badJson.status, 400);
  assert.equal((await badJson.json()).error.code, 'BAD_REQUEST');
  // The image proxy is limited to Modrinth hosts and returns bytes for allowed images.
  const badImage = await get('/api/pclbox/image?src=https%3A%2F%2Fevil.example%2Fa.png');
  assert.equal(badImage.status, 400);
  const image = await fetch(`${base}/api/pclbox/image?src=${encodeURIComponent('https://cdn.modrinth.com/image.png')}`);
  assert.equal(image.status, 200);
  assert.equal(image.headers.get('content-type'), 'image/png');
  assert.deepEqual([...new Uint8Array(await image.arrayBuffer())], [137, 80, 78, 71]);
  // A mutating request with no Origin (for example a local CLI) is allowed by the same-origin rule.
  const noOrigin = await post('/api/pclbox/config', { allowBetaVersions: true }, null);
  assert.equal(noOrigin.status, 200);
  assert.equal(noOrigin.body.data.settings.allowBetaVersions, true);
});

test('agent tool uses the same operations, waits for install, and reports normal failures', async (t) => {
  const setup = routeFixture();
  const { service, gameDir } = await makeService(t, { modrinth: setup.modrinth, fetchImpl: makeFakeFetch(setup.bodies).fetchImpl });
  const tool = createMinecraftTool(service);
  assert.equal(tool.name, 'minecraft_manager');
  assert.equal(tool.parameters.required[0], 'action');
  const status = await tool.execute({ action: 'status' }, {});
  assert.equal(status.ok, true);
  assert.equal(status.data.target.valid, true);
  const searched = await tool.execute({ action: 'search', kind: 'mod', query: 'route' }, {});
  assert.equal(searched.data.hits[0].id, 'route-root');
  const inspected = await tool.execute({ action: 'inspect', path: gameDir }, {});
  assert.equal(inspected.data.versions.length, 2);
  const configured = await tool.execute({ action: 'configure', allow_beta: true, auto_dependencies: true }, {});
  assert.equal(configured.data.target.valid, true);
  assert.equal((await service.getBootstrap()).settings.allowBetaVersions, true);
  const plan = await tool.execute({ action: 'plan', project_id: 'route-root', kind: 'mod' }, {});
  assert.equal(plan.data.nodes.length, 2);
  const installed = await tool.execute({ action: 'install', project_id: 'route-root' }, {});
  assert.equal(installed.data.status, 'done');
  assert.equal(installed.data.result.installed.length, 2);
  assert.ok(await import('node:fs/promises').then((fs) => fs.access(`${gameDir}/versions/1.21.1-fabric/mods/route-root.jar`)).then(() => true));
  const afterInstall = await tool.execute({ action: 'status' }, {});
  assert.equal(afterInstall.data.installed.length, 2);
  const entry = afterInstall.data.installed.find((item) => item.projectId === 'route-root');
  const removed = await tool.execute({ action: 'uninstall', entry_ids: [entry.id] }, {});
  assert.equal(removed.data.status, 'done');
  assert.equal(removed.data.result.removed.length, 1);
  await assert.rejects(() => tool.execute({ action: 'install', project_id: 'missing-project' }, {}), (error) => error.code === 'NOT_FOUND' || error.code === 'INTERNAL_ERROR');
  await assert.rejects(() => tool.execute({ action: 'job', job_id: 'no-such-job' }, {}), (error) => error.code === 'JOB_NOT_FOUND');
});
