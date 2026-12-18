import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { PclBoxService } from '../lib/service.js';
import { buildSearchFacets } from '../lib/modrinth.js';
import { makeFakeFetch, makeJar, makeProject, makeService, makeVersion, makeZip, hashesOf, FakeModrinth } from './helpers.mjs';

function modSetup() {
  const rootProject = makeProject({ id: 'rootmod', title: 'Root Mod' });
  const depProject = makeProject({ id: 'depmod', title: 'Dependency Mod' });
  const optionalProject = makeProject({ id: 'optionalmod', title: 'Optional Mod' });
  const rootJar = makeJar('root-v1');
  const depJar = makeJar('dep-v1');
  const optionalJar = makeJar('optional-v1');
  const rootUrl = 'https://cdn.modrinth.com/data/rootmod/versions/root-v1/root.jar';
  const depUrl = 'https://cdn.modrinth.com/data/depmod/versions/dep-v1/dep.jar';
  const version = makeVersion(rootProject, 'root-v1', {
    versionNumber: '1.0.0',
    file: { filename: 'root-1.0.0.jar', url: rootUrl, bytes: rootJar },
    dependencies: [
      { project_id: 'depmod', version_id: null, dependency_type: 'required' },
      { project_id: 'optionalmod', version_id: null, dependency_type: 'optional' },
    ],
  });
  const depOld = makeVersion(depProject, 'dep-v1', {
    versionNumber: '1.0.0',
    date: '2024-12-01T00:00:00.000Z',
    file: { filename: 'dep-1.0.0.jar', url: depUrl, bytes: depJar },
  });
  const depForge = makeVersion(depProject, 'dep-forge', {
    versionNumber: '9.9.9-forge',
    loaders: ['forge'],
    file: { filename: 'dep-9.9.9.jar', url: 'https://cdn.modrinth.com/data/depmod/versions/dep-forge/dep.jar', bytes: makeJar('forge') },
  });
  const depBeta = makeVersion(depProject, 'dep-beta', {
    versionNumber: '2.0.0-beta',
    versionType: 'beta',
    date: '2025-02-01T00:00:00.000Z',
    file: { filename: 'dep-2.0.0-beta.jar', url: 'https://cdn.modrinth.com/data/depmod/versions/dep-beta/dep.jar', bytes: makeJar('dep-beta') },
  });
  const optionalVersion = makeVersion(optionalProject, 'opt-v1', {
    file: { filename: 'optional-1.0.0.jar', url: 'https://cdn.modrinth.com/data/optionalmod/versions/opt-v1/optional.jar', bytes: optionalJar },
  });
  return {
    projects: [rootProject, depProject, optionalProject],
    versions: [version, depOld, depForge, depBeta, optionalVersion],
    hits: [{
      project_id: 'rootmod', project_type: 'mod', slug: 'rootmod', title: 'Root Mod', description: 'desc', author: 'tester',
      categories: ['fabric'], display_categories: ['fabric'], downloads: 10, follows: 2, icon_url: null,
      date_modified: '2025-01-01', latest_version: 'root-v1', color: 0,
    }, {
      project_id: 'wrongtype', project_type: 'resourcepack', slug: 'decoy', title: 'Decoy', description: 'decoy', author: 'tester',
      categories: [], display_categories: [], downloads: 1, follows: 1, icon_url: null, date_modified: null, latest_version: null, color: null,
    }],
    bodies: {
      [rootUrl]: { bytes: rootJar },
      [depUrl]: { bytes: depJar },
      'https://cdn.modrinth.com/data/depmod/versions/dep-beta/dep.jar': { bytes: makeJar('dep-beta') },
      'https://cdn.modrinth.com/data/optionalmod/versions/opt-v1/optional.jar': { bytes: optionalJar },
    },
  };
}

test('search applies instance filters and filters mixed project types', async (t) => {
  const setup = modSetup();
  const modrinth = new FakeModrinth(setup);
  const { service } = await makeService(t, { modrinth, fetchImpl: makeFakeFetch(setup.bodies).fetchImpl });
  const result = await service.search('mod', { query: 'root' });
  assert.equal(result.hits.length, 1);
  assert.equal(result.hits[0].id, 'rootmod');
  assert.equal(result.provider, 'multi');
  assert.deepEqual(result.sourcesUsed, ['modrinth']);
  const bootstrap = await service.getBootstrap();
  assert.deepEqual(buildSearchFacets('mod', bootstrap.target).includes('categories:fabric'), true);
  assert.deepEqual(buildSearchFacets('shader', bootstrap.target).includes('categories:minecraft'), false);
  assert.deepEqual(JSON.parse(buildSearchFacets('resourcepack', bootstrap.target)), [
    ['project_type:resourcepack'], ['versions:1.21.1'], ['categories:minecraft'],
  ]);
  await assert.rejects(() => service.search('world', {}), (error) => error.code === 'WORLD_SEARCH_UNSUPPORTED');
});

test('plan picks release deps, hides URLs from the browser preview, then installs atomically', async (t) => {
  const setup = modSetup();
  const { service, gameDir } = await makeService(t, { modrinth: new FakeModrinth(setup), fetchImpl: makeFakeFetch(setup.bodies).fetchImpl });
  const plan = await service.previewInstall({ projectId: 'rootmod', kind: 'mod' });
  assert.equal(plan.nodes.length, 2);
  assert.deepEqual(plan.nodes.map((node) => node.projectId), ['rootmod', 'depmod']);
  assert.equal(plan.nodes[1].versionId, 'dep-v1');
  assert.equal(plan.autoDependencies, true);
  assert.equal(JSON.stringify(plan).includes('cdn.modrinth.com'), false);
  assert.equal(JSON.stringify(plan).includes('rawVersion'), false);
  assert.equal(plan.nodes[0].relativePath, 'versions/1.21.1-fabric/mods/root-1.0.0.jar');
  const started = await service.install({ projectId: 'rootmod' });
  const job = await service.waitForJob(started.id);
  assert.equal(job.status, 'done', job.error?.message);
  assert.equal(job.result.installed.length, 2);
  const installedRoot = await readFile(join(gameDir, 'versions/1.21.1-fabric/mods/root-1.0.0.jar'));
  assert.ok(installedRoot.includes(Buffer.from('payload-root-v1')));
  assert.ok(existsSync(join(gameDir, 'versions/1.21.1-fabric/mods/dep-1.0.0.jar')));
  const bootstrap = await service.getBootstrap();
  assert.equal(bootstrap.installed.length, 2);
  assert.equal(bootstrap.inventory.mods.tracked, 2);
  // Installed dependency is skipped by the next plan.
  const planAgain = await service.previewInstall({ projectId: 'rootmod' });
  assert.equal(planAgain.nodes.length, 1);
  assert.equal(planAgain.skipped.some((item) => item.projectId === 'depmod'), true);
  assert.equal(planAgain.nodes[0].replacesInstalled, true);
  // Installing against vanilla is rejected before any download.
  await service.setSettings({ versionId: '1.21.1' });
  await assert.rejects(() => service.previewInstall({ projectId: 'rootmod' }), (error) => error.code === 'NO_COMPATIBLE_VERSION');
});

test('beta versions are opt-in; explicit version choice is allowed; dependency is required and validated', async (t) => {
  const setup = modSetup();
  const { service } = await makeService(t, { modrinth: new FakeModrinth(setup), fetchImpl: makeFakeFetch(setup.bodies).fetchImpl });
  const stablePlan = await service.previewInstall({ projectId: 'rootmod' });
  assert.equal(stablePlan.nodes[1].versionId, 'dep-v1');
  await service.setSettings({ allowBetaVersions: true });
  const betaPlan = await service.previewInstall({ projectId: 'rootmod' });
  assert.equal(betaPlan.nodes[1].versionId, 'dep-beta');
  // A wrong project/version pair is rejected.
  await assert.rejects(() => service.previewInstall({ projectId: 'rootmod', versionId: 'dep-v1' }), (error) => error.code === 'VERSION_PROJECT_MISMATCH');
  // An unresolved required dependency fails the plan rather than silently installing an incomplete mod.
  const brokenRoot = makeProject({ id: 'broken', title: 'Broken' });
  const brokenJar = makeJar('broken');
  const brokenVersion = makeVersion(brokenRoot, 'broken-v1', {
    file: { filename: 'broken.jar', url: 'https://cdn.modrinth.com/data/broken/broken.jar', bytes: brokenJar },
    dependencies: [{ project_id: 'missing-project', dependency_type: 'required' }],
  });
  setup.projects.push(brokenRoot);
  setup.versions.push(brokenVersion);
  setup.bodies['https://cdn.modrinth.com/data/broken/broken.jar'] = { bytes: brokenJar };
  await assert.rejects(() => service.previewInstall({ projectId: 'broken' }), (error) => error.code === 'DEPENDENCY_UNRESOLVED');
  await service.setSettings({ autoDependencies: false });
  const noDeps = await service.previewInstall({ projectId: 'broken' });
  assert.equal(noDeps.nodes.length, 1);
});

test('update check compares compatible newer versions and update backs up the old file', async (t) => {
  const setup = modSetup();
  const modrinth = new FakeModrinth(setup);
  const fakeFetch = makeFakeFetch(setup.bodies);
  const { service, gameDir, dataDir } = await makeService(t, { modrinth, fetchImpl: fakeFetch.fetchImpl });
  const install = await service.install({ projectId: 'rootmod' });
  assert.equal((await service.waitForJob(install.id)).status, 'done');
  assert.equal((await service.checkUpdates()).updates.length, 0);
  // Publish a new root release with a different filename.
  const rootProject = setup.projects[0];
  const rootJarV2 = makeJar('root-v2');
  const rootUrlV2 = 'https://cdn.modrinth.com/data/rootmod/versions/root-v2/root-2.jar';
  setup.versions.push(makeVersion(rootProject, 'root-v2', {
    versionNumber: '2.0.0',
    date: '2025-03-01T00:00:00.000Z',
    file: { filename: 'root-2.0.0.jar', url: rootUrlV2, bytes: rootJarV2 },
    changelog: 'new things',
  }));
  setup.bodies[rootUrlV2] = { bytes: rootJarV2 };
  const check = await service.checkUpdates();
  assert.equal(check.updates.length, 1);
  assert.equal(check.updates[0].projectId, 'rootmod');
  assert.equal(check.updates[0].newVersionId, 'root-v2');
  const started = await service.update({ all: true });
  const job = await service.waitForJob(started.id);
  assert.equal(job.status, 'done', job.error?.message);
  assert.equal(job.result.updated.length, 1);
  assert.equal(job.result.failures.length, 0);
  assert.equal(existsSync(join(gameDir, 'versions/1.21.1-fabric/mods/root-2.0.0.jar')), true);
  assert.equal(existsSync(join(gameDir, 'versions/1.21.1-fabric/mods/root-1.0.0.jar')), false);
  const backup = join(dataDir, 'backups');
  const backupFiles = await readdir(backup, { recursive: true });
  assert.ok(backupFiles.some((name) => name.endsWith('root-1.0.0.jar')));
  const bootstrap = await service.getBootstrap();
  const rootEntry = bootstrap.installed.find((entry) => entry.projectId === 'rootmod');
  assert.equal(rootEntry.versionId, 'root-v2');
  assert.equal(rootEntry.previousVersionId, 'root-v1');
});

test('unmanaged conflicts are reported and backed up; uninstall is recoverable', async (t) => {
  const setup = modSetup();
  const { service, gameDir, dataDir } = await makeService(t, { modrinth: new FakeModrinth(setup), fetchImpl: makeFakeFetch(setup.bodies).fetchImpl });
  const mods = join(gameDir, 'versions/1.21.1-fabric/mods');
  await writeFile(join(mods, 'root-1.0.0.jar'), 'user original');
  const plan = await service.previewInstall({ projectId: 'rootmod' });
  assert.equal(plan.nodes[0].conflict, true);
  const install = await service.install({ projectId: 'rootmod' });
  assert.equal((await service.waitForJob(install.id)).status, 'done');
  const backupFiles = await readdir(join(dataDir, 'backups'), { recursive: true });
  assert.ok(backupFiles.some((name) => name.endsWith('root-1.0.0.jar')));
  const bootstrap = await service.getBootstrap();
  const rootEntry = bootstrap.installed.find((entry) => entry.projectId === 'rootmod');
  const uninstall = await service.uninstall([rootEntry.id]);
  const job = await service.waitForJob(uninstall.id);
  assert.equal(job.status, 'done');
  assert.equal(existsSync(join(mods, 'root-1.0.0.jar')), false);
  assert.equal((await service.getBootstrap()).installed.some((entry) => entry.id === rootEntry.id), false);
});

test('adopt_existing matches untracked files by SHA-1 and makes them updateable without moving them', async (t) => {
  const setup = modSetup();
  const existingJar = makeJar('existing-local');
  const existingProject = makeProject({ id: 'existingmod', title: 'Existing Mod' });
  const existingUrl = 'https://cdn.modrinth.com/data/existingmod/versions/existing-v1/existing.jar';
  const existingVersion = makeVersion(existingProject, 'existing-v1', {
    file: { filename: 'existing-1.0.0.jar', url: existingUrl, bytes: existingJar },
  });
  setup.projects.push(existingProject);
  setup.versions.push(existingVersion);
  setup.bodies[existingUrl] = { bytes: existingJar };
  const { service, gameDir, dataDir } = await makeService(t, { modrinth: new FakeModrinth(setup), fetchImpl: makeFakeFetch(setup.bodies).fetchImpl });
  const mods = join(gameDir, 'versions/1.21.1-fabric/mods');
  await writeFile(join(mods, 'existing-local.jar'), existingJar);
  await writeFile(join(mods, 'unknown-local.jar'), 'not on modrinth');
  const result = await service.adoptExisting();
  assert.equal(result.scanned, 2);
  assert.equal(result.adopted.length, 2);
  assert.equal(result.recognized.length, 1);
  assert.equal(result.recognized[0].projectId, 'existingmod');
  assert.equal(result.recognized[0].relativePath, 'versions/1.21.1-fabric/mods/existing-local.jar');
  assert.equal(result.local.length, 1);
  assert.equal(result.local[0].fileName, 'unknown-local.jar');
  assert.equal(result.local[0].source, 'local');
  assert.equal(result.local[0].projectId, null);
  assert.equal(result.unrecognized.length, 0);
  let bootstrap = await service.getBootstrap();
  assert.equal(bootstrap.installed.length, 2);
  assert.equal(bootstrap.installed.some((entry) => entry.source === 'local' && entry.fileName === 'unknown-local.jar'), true);
  assert.equal(await readFile(join(mods, 'existing-local.jar')).then((buffer) => buffer.equals(existingJar)), true);
  const second = await service.adoptExisting();
  assert.equal(second.scanned, 0);
  assert.equal(second.adopted.length, 0);
  // A newer compatible release becomes available through normal update checking.
  const nextJar = makeJar('existing-local-v2');
  const nextUrl = 'https://cdn.modrinth.com/data/existingmod/versions/existing-v2/existing-2.jar';
  setup.versions.push(makeVersion(existingProject, 'existing-v2', {
    versionNumber: '2.0.0',
    date: '2025-05-01T00:00:00.000Z',
    file: { filename: 'existing-2.0.0.jar', url: nextUrl, bytes: nextJar },
  }));
  setup.bodies[nextUrl] = { bytes: nextJar };
  const check = await service.checkUpdates();
  assert.equal(check.updates.length, 1);
  assert.equal(check.updates[0].projectId, 'existingmod');
  const job = await service.waitForJob((await service.update({ all: true })).id);
  assert.equal(job.status, 'done', job.error?.message);
  assert.equal(existsSync(join(mods, 'existing-2.0.0.jar')), true);
  assert.equal(existsSync(join(mods, 'existing-local.jar')), false);
  const backupFiles = await readdir(join(dataDir, 'backups'), { recursive: true });
  assert.ok(backupFiles.some((name) => name.endsWith('existing-local.jar')));
  bootstrap = await service.getBootstrap();
  assert.equal(bootstrap.installed.find((entry) => entry.projectId === 'existingmod').versionId, 'existing-v2');
});

test('ZIP world import installs under saves, validates structure, and rejects traversal', async (t) => {
  const { service, gameDir, root } = await makeService(t, { modrinth: new FakeModrinth(), fetchImpl: makeFakeFetch({}).fetchImpl });
  const worldZip = join(root, 'Packed World.zip');
  await writeFile(worldZip, makeZip({
    'Packed World/level.dat': 'level-data',
    'Packed World/region/r.0.0.mca': 'region-data',
    'Packed World/datapacks/readme.txt': 'keep',
  }));
  const started = await service.importMap({ localPath: worldZip });
  let job = await service.waitForJob(started.id);
  assert.equal(job.status, 'done', job.error?.message);
  assert.equal(await readFile(join(gameDir, 'saves/Packed World/level.dat'), 'utf8'), 'level-data');
  assert.equal(await readFile(join(gameDir, 'saves/Packed World/datapacks/readme.txt'), 'utf8'), 'keep');
  let bootstrap = await service.getBootstrap();
  assert.equal(bootstrap.installed.length, 1);
  assert.equal(bootstrap.installed[0].kind, 'world');
  assert.equal(bootstrap.installed[0].relativePath, 'saves/Packed World');
  const badZip = join(root, 'bad.zip');
  await writeFile(badZip, makeZip({ '../escape.txt': 'no' }));
  const bad = await service.importMap({ localPath: badZip });
  job = await service.waitForJob(bad.id);
  assert.equal(job.status, 'error');
  assert.equal(job.error.code, 'UNSAFE_ARCHIVE_PATH');
  assert.equal(existsSync(join(gameDir, 'escape.txt')), false);
  assert.equal((await service.getBootstrap()).installed.length, 1);
});

test('Modrinth pack installs isolated version with loader profile clone, overrides, and files', async (t) => {
  const pack = makeProject({ id: 'goodpack', slug: 'good-pack', title: 'Good Pack', projectType: 'modpack' });
  const packMod = makeJar('packmod');
  const packModUrl = 'https://cdn.modrinth.com/data/packmod/versions/v1/packmod.jar';
  const packModHashes = hashesOf(packMod);
  const manifest = {
    formatVersion: 1,
    game: 'minecraft',
    name: 'Good Pack',
    versionId: '1.0.0',
    dependencies: { minecraft: '1.21.1', 'fabric-loader': '0.16.0' },
    files: [
      {
        path: 'mods/packmod.jar',
        hashes: packModHashes,
        downloads: [packModUrl],
        fileSize: packMod.length,
        env: { client: 'required', server: 'required' },
      },
      {
        path: 'config/shared.txt',
        hashes: hashesOf('from-download'),
        downloads: ['https://downloads.example.test/pack-extra/shared.txt'],
        fileSize: 13,
        env: { client: 'required', server: 'required' },
      },
      {
        path: 'mods/server-only.jar',
        hashes: hashesOf('server-only'),
        downloads: ['https://cdn.modrinth.com/data/pack-extra/server-only.jar'],
        fileSize: 11,
        env: { client: 'unsupported', server: 'required' },
      },
    ],
  };
  const mrpack = makeZip([
    { name: 'modrinth.index.json', data: Buffer.from(JSON.stringify(manifest)), method: 8 },
    { name: 'overrides/config/shared.txt', data: 'from-override' },
    { name: 'client-overrides/config/client.txt', data: 'client-only' },
    { name: 'overrides/mods/override-extra.jar', data: 'override-mod' },
    { name: 'overrides/README.txt', data: 'hello' },
  ]);
  const mrpackUrl = 'https://cdn.modrinth.com/data/goodpack/versions/pack-v1/good-pack.mrpack';
  const packVersion = makeVersion(pack, 'pack-v1', {
    versionNumber: '1.0.0',
    file: { filename: 'good-pack-1.0.0.mrpack', url: mrpackUrl, bytes: mrpack },
  });
  const modrinth = new FakeModrinth({ projects: [pack], versions: [packVersion] });
  const bodies = {
    [mrpackUrl]: { bytes: mrpack },
    [packModUrl]: { bytes: packMod },
    'https://downloads.example.test/pack-extra/shared.txt': { bytes: 'from-download' },
  };
  const { service, gameDir, dataDir } = await makeService(t, { modrinth, fetchImpl: makeFakeFetch(bodies).fetchImpl });
  const plan = await service.previewInstall({ projectId: 'goodpack', kind: 'modpack' });
  assert.equal(plan.isPack, true);
  assert.equal(plan.nodes.length, 1);
  assert.equal(plan.nodes[0].packProfileFrom, '1.21.1-fabric');
  assert.equal(plan.packFileCount, 2);
  assert.equal(plan.downloadCount, 3);
  assert.ok(plan.packTotalBytes > 0);
  assert.ok(plan.totalBytes >= plan.packTotalBytes);
  const packId = plan.nodes[0].packId;
  assert.match(packId, /^good-pack-1\.0\.0/);
  const started = await service.install({ projectId: 'goodpack' });
  const job = await service.waitForJob(started.id);
  assert.equal(job.status, 'done', job.error?.message);
  const packDir = join(gameDir, 'versions', packId);
  assert.equal((await readFile(join(packDir, 'mods/packmod.jar'))).equals(packMod), true);
  assert.equal(await readFile(join(packDir, 'config/shared.txt'), 'utf8'), 'from-override');
  assert.equal(await readFile(join(packDir, 'config/client.txt'), 'utf8'), 'client-only');
  assert.equal(existsSync(join(packDir, 'mods/server-only.jar')), false);
  const profile = JSON.parse(await readFile(join(packDir, `${packId}.json`), 'utf8'));
  assert.equal(profile.id, packId);
  assert.equal(profile.inheritsFrom, '1.21.1');
  assert.equal(profile.mainClass, 'net.fabricmc.loader.impl.launch.knot.KnotClient');
  assert.ok(profile.libraries.some((library) => library.name.includes('fabric-loader')));
  assert.equal(await readFile(join(packDir, 'mods/override-extra.jar'), 'utf8'), 'override-mod');
  const bootstrap = await service.getBootstrap();
  assert.equal(bootstrap.installed.filter((entry) => entry.kind === 'modpack').length, 1);
  const installedPack = bootstrap.installed.find((entry) => entry.kind === 'modpack');
  assert.equal(installedPack.packId, packId);
  assert.equal(bootstrap.target.versions.some((version) => version.id === packId && version.loader === 'fabric'), true);
  // Publish a second pack release and update: the old pack directory is moved into backups.
  const mrpackV2 = makeZip([
    { name: 'modrinth.index.json', data: Buffer.from(JSON.stringify({ ...manifest, versionId: '2.0.0', files: [] })) },
    { name: 'overrides/README.txt', data: 'hello v2' },
  ]);
  const mrpackV2Url = 'https://cdn.modrinth.com/data/goodpack/versions/pack-v2/good-pack-2.0.0.mrpack';
  const packVersion2 = makeVersion(pack, 'pack-v2', {
    versionNumber: '2.0.0',
    date: '2025-04-01T00:00:00.000Z',
    file: { filename: 'good-pack-2.0.0.mrpack', url: mrpackV2Url, bytes: mrpackV2 },
  });
  modrinth.versions.push(packVersion2);
  bodies[mrpackV2Url] = { bytes: mrpackV2 };
  const check = await service.checkUpdates();
  assert.equal(check.updates.length, 1);
  assert.equal(check.updates[0].kind, 'modpack');
  const updated = await service.update({ all: true });
  const updateJob = await service.waitForJob(updated.id);
  assert.equal(updateJob.status, 'done', updateJob.error?.message);
  assert.equal(updateJob.result.updated.length, 1);
  const after = await service.getBootstrap();
  const newPack = after.installed.find((entry) => entry.kind === 'modpack');
  assert.notEqual(newPack.relativePath, installedPack.relativePath);
  assert.equal(existsSync(join(gameDir, installedPack.relativePath)), false);
  assert.equal(existsSync(join(gameDir, newPack.relativePath, 'README.txt')), true);
  const backupFiles = await readdir(join(dataDir, 'backups'), { recursive: true });
  assert.ok(backupFiles.some((name) => name.includes(packId)));
});

test('pack manifest mismatch and reserved paths fail without leaving partial files', async (t) => {
  const pack = makeProject({ id: 'badpack', slug: 'bad-pack', title: 'Bad Pack', projectType: 'modpack' });
  const mrpack = makeZip({ 'modrinth.index.json': JSON.stringify({
    formatVersion: 1, game: 'minecraft', dependencies: { minecraft: '1.21.1', 'fabric-loader': '0.16.0' }, files: 'not-an-array',
  }) });
  const url = 'https://cdn.modrinth.com/data/badpack/bad.mrpack';
  const version = makeVersion(pack, 'bad-v1', { file: { filename: 'bad.mrpack', url, bytes: mrpack } });
  const bodies = { [url]: { bytes: mrpack } };
  const { service, gameDir } = await makeService(t, { modrinth: new FakeModrinth({ projects: [pack], versions: [version] }), fetchImpl: makeFakeFetch(bodies).fetchImpl });
  await service.setSettings({ allowBetaVersions: false });
  const started = await service.install({ projectId: 'badpack' });
  const job = await service.waitForJob(started.id);
  assert.equal(job.status, 'error');
  assert.equal(job.error.code, 'BAD_PACK_MANIFEST');
  const leftover = existsSync(join(gameDir, 'versions')) ? await readdir(join(gameDir, 'versions')) : [];
  assert.equal(leftover.some((name) => name.startsWith('.pclbox-staging-')), false);
  // A pack for another Minecraft version is rejected at plan time.
  const pack2 = makeProject({ id: 'otherpack', title: 'Other Pack', projectType: 'modpack' });
  const mrpack2 = makeZip({ 'modrinth.index.json': JSON.stringify({
    formatVersion: 1, game: 'minecraft', dependencies: { minecraft: '1.20.1', 'fabric-loader': '0.16.0' }, files: [],
  }) });
  const url2 = 'https://cdn.modrinth.com/data/otherpack/other.mrpack';
  const version2 = makeVersion(pack2, 'other-v1', {
    gameVersions: ['1.21.1'], file: { filename: 'other.mrpack', url: url2, bytes: mrpack2 },
  });
  setupAdd(service, { pack2, version2, bodies, url2, mrpack2 });
  const gameMismatch = await service.waitForJob((await service.install({ projectId: 'otherpack' })).id);
  assert.equal(gameMismatch.status, 'error');
  assert.equal(gameMismatch.error.code, 'PACK_GAME_MISMATCH');
});

function setupAdd(service, { pack2, version2, bodies, url2, mrpack2 }) {
  service.catalog.modrinth.client.projects.push(pack2);
  service.catalog.modrinth.client.versions.push(version2);
  bodies[url2] = { bytes: mrpack2 };
}

test('selected resource updates are combined into one batch job with byte totals', async (t) => {
  const setup = modSetup();
  const { service, gameDir } = await makeService(t, {
    modrinth: new FakeModrinth(setup),
    fetchImpl: makeFakeFetch(setup.bodies).fetchImpl,
  });
  assert.equal((await service.waitForJob((await service.install({ projectId: 'rootmod' })).id)).status, 'done');
  const rootJar = makeJar('root-v2');
  const depJar = makeJar('dep-v2');
  const rootUrl = 'https://cdn.modrinth.com/data/rootmod/versions/root-v2/root-2.jar';
  const depUrl = 'https://cdn.modrinth.com/data/depmod/versions/dep-v2/dep-2.jar';
  setup.bodies[rootUrl] = { bytes: rootJar };
  setup.bodies[depUrl] = { bytes: depJar };
  setup.versions.push(makeVersion(setup.projects[0], 'root-v2', {
    versionNumber: '2.0.0', date: '2025-04-01T00:00:00.000Z',
    file: { filename: 'root-2.0.0.jar', url: rootUrl, bytes: rootJar },
  }));
  setup.versions.push(makeVersion(setup.projects[1], 'dep-v2', {
    versionNumber: '2.0.0', date: '2025-04-02T00:00:00.000Z',
    file: { filename: 'dep-2.0.0.jar', url: depUrl, bytes: depJar },
  }));
  const check = await service.checkUpdates();
  assert.equal(check.updates.length, 2);
  const job = await service.waitForJob((await service.update({ all: true })).id);
  assert.equal(job.status, 'done', job.error?.message);
  assert.equal(job.result.updated.length, 2);
  assert.equal(job.result.failures.length, 0);
  assert.ok(job.progress.totalBytes > 0);
  assert.equal(job.progress.bytes, job.progress.totalBytes);
  assert.ok(existsSync(join(gameDir, 'versions/1.21.1-fabric/mods/root-2.0.0.jar')));
  assert.ok(existsSync(join(gameDir, 'versions/1.21.1-fabric/mods/dep-2.0.0.jar')));
  const bootstrap = await service.getBootstrap();
  assert.equal(bootstrap.installed.find((entry) => entry.projectId === 'rootmod')?.versionId, 'root-v2');
  assert.equal(bootstrap.installed.find((entry) => entry.projectId === 'depmod')?.versionId, 'dep-v2');
});

test('update check results persist for 24 hours, survive a service restart, and are reused by update', async (t) => {
  const setup = modSetup();
  const modrinth = new FakeModrinth(setup);
  const fakeFetch = makeFakeFetch(setup.bodies);
  const { service, dataDir, root } = await makeService(t, { modrinth, fetchImpl: fakeFetch.fetchImpl });
  assert.equal((await service.waitForJob((await service.install({ projectId: 'rootmod' })).id)).status, 'done');
  const rootJar = makeJar('root-cached-v2');
  const rootUrl = 'https://cdn.modrinth.com/data/rootmod/versions/root-cached-v2/root-cached-2.jar';
  setup.bodies[rootUrl] = { bytes: rootJar };
  setup.versions.push(makeVersion(setup.projects[0], 'root-cached-v2', {
    versionNumber: '2.0.0', date: '2025-05-01T00:00:00.000Z',
    file: { filename: 'root-cached-2.jar', url: rootUrl, bytes: rootJar },
  }));
  const check = await service.checkUpdates();
  assert.equal(check.updates.length, 1);
  assert.equal((await service.getBootstrap()).updates?.updates.length, 1);
  const freshCheckedAt = service.lastUpdateCheck.checkedAt;
  service.lastUpdateCheck.checkedAt = new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString();
  assert.equal((await service.getBootstrap()).updates, null);
  service.lastUpdateCheck.checkedAt = freshCheckedAt;

  // A fresh service instance loads the persisted check instead of asking upstream again.
  const nextSession = new PclBoxService({
    dataDir,
    env: { USERPROFILE: root, APPDATA: join(root, 'appdata') },
    modrinth,
    fetchImpl: fakeFetch.fetchImpl,
  });
  await nextSession.init();
  let upstreamChecks = 0;
  const getProjectVersions = nextSession.catalog.getProjectVersions.bind(nextSession.catalog);
  nextSession.catalog.getProjectVersions = async (...args) => { upstreamChecks += 1; return getProjectVersions(...args); };
  assert.equal((await nextSession.getBootstrap()).updates?.updates.length, 1);
  assert.equal(upstreamChecks, 0);

  // Applying an update consumes the cached check and does not run checkUpdates again.
  let fullChecks = 0;
  const originalCheck = nextSession.checkUpdates.bind(nextSession);
  nextSession.checkUpdates = async (...args) => { fullChecks += 1; return originalCheck(...args); };
  const job = await nextSession.waitForJob((await nextSession.update({ all: true })).id);
  assert.equal(job.status, 'done', job.error?.message);
  assert.equal(job.result.updated.length, 1);
  assert.equal(fullChecks, 0);
  assert.equal((await nextSession.getBootstrap()).updates, null);
  const cachePayload = JSON.parse(await readFile(join(dataDir, 'update-check.json'), 'utf8'));
  assert.equal(cachePayload.result, null);
});

test('stable-only channel never offers a newer installed beta as a downgrade update', async (t) => {
  const setup = modSetup();
  const { service } = await makeService(t, {
    modrinth: new FakeModrinth(setup),
    fetchImpl: makeFakeFetch(setup.bodies).fetchImpl,
  });
  await service.setSettings({ allowBetaVersions: true });
  const installed = await service.waitForJob((await service.install({ projectId: 'depmod' })).id);
  assert.equal(installed.status, 'done', installed.error?.message);
  const before = (await service.getBootstrap()).installed.find((entry) => entry.projectId === 'depmod');
  assert.equal(before.versionId, 'dep-beta');
  await service.setSettings({ allowBetaVersions: false });
  const check = await service.checkUpdates();
  assert.equal(check.updates.some((update) => update.projectId === 'depmod'), false);

  // A genuinely newer stable release is still offered.
  const jar = makeJar('dep-stable-v3');
  const url = 'https://cdn.modrinth.com/data/depmod/versions/dep-stable-v3/dep-3.jar';
  setup.bodies[url] = { bytes: jar };
  setup.versions.push(makeVersion(setup.projects[1], 'dep-stable-v3', {
    versionNumber: '3.0.0', date: '2025-04-01T00:00:00.000Z',
    file: { filename: 'dep-3.0.0.jar', url, bytes: jar },
  }));
  const fresh = await service.checkUpdates();
  const update = fresh.updates.find((item) => item.projectId === 'depmod');
  assert.ok(update);
  assert.equal(update.newVersionId, 'dep-stable-v3');
});

function forgeTestJar(modId, version, dependencies = []) {
  const lines = [
    'modLoader="javafml"', 'loaderVersion="[47,)"', 'license="MIT"',
    '[[mods]]', `modId="${modId}"`, `version="${version}"`, `displayName="${modId}"`,
  ];
  for (const dependency of dependencies) {
    lines.push(`[[dependencies.${modId}]]`, `modId="${dependency.id}"`, 'mandatory=true', `versionRange="${dependency.range}"`);
  }
  return makeZip({ 'META-INF/mods.toml': `${lines.join('\n')}\n` });
}

test('batch update defers only an incompatible latest version, then applies the safe batch when its dependency catches up', async (t) => {
  const setup = modSetup();
  const { service, gameDir, dataDir } = await makeService(t, {
    modrinth: new FakeModrinth(setup),
    fetchImpl: makeFakeFetch(setup.bodies).fetchImpl,
  });
  const alpha = makeProject({ id: 'alphaproj', title: 'Alpha' });
  const beta = makeProject({ id: 'betaproj', title: 'Beta' });
  setup.projects.push(alpha, beta);
  const alpha1Url = 'https://cdn.modrinth.com/data/alphaproj/versions/alpha-1/Alpha-1.0.0.jar';
  const beta1Url = 'https://cdn.modrinth.com/data/betaproj/versions/beta-1/Beta-1.0.0.jar';
  const alpha2Url = 'https://cdn.modrinth.com/data/alphaproj/versions/alpha-2/Alpha-2.0.0.jar';
  const beta2Url = 'https://cdn.modrinth.com/data/betaproj/versions/beta-2/Beta-2.0.0.jar';
  setup.bodies[alpha1Url] = { bytes: forgeTestJar('alpha', '1.0.0', [{ id: 'beta', range: '[1.0.0,)' }]) };
  setup.bodies[beta1Url] = { bytes: forgeTestJar('beta', '1.0.0') };
  setup.versions.push(
    makeVersion(beta, 'beta-1', { versionNumber: '1.0.0', file: { filename: 'Beta-1.0.0.jar', url: beta1Url, bytes: setup.bodies[beta1Url].bytes } }),
    makeVersion(alpha, 'alpha-1', {
      versionNumber: '1.0.0', file: { filename: 'Alpha-1.0.0.jar', url: alpha1Url, bytes: setup.bodies[alpha1Url].bytes },
      dependencies: [{ project_id: 'betaproj', dependency_type: 'required', version_id: null }],
    }),
  );
  const initial = await service.waitForJob((await service.install({ projectId: 'alphaproj' })).id);
  assert.equal(initial.status, 'done', initial.error?.message);
  assert.equal(initial.result.installed.length, 2);

  setup.bodies[alpha2Url] = { bytes: forgeTestJar('alpha', '2.0.0', [{ id: 'beta', range: '[2.0.0,)' }]) };
  setup.versions.push(makeVersion(alpha, 'alpha-2', {
    versionNumber: '2.0.0', date: '2025-06-01T00:00:00.000Z',
    file: { filename: 'Alpha-2.0.0.jar', url: alpha2Url, bytes: setup.bodies[alpha2Url].bytes },
    dependencies: [{ project_id: 'betaproj', dependency_type: 'required', version_id: null }],
  }));
  assert.equal((await service.checkUpdates()).updates.some((item) => item.projectId === 'alphaproj'), true);
  const blocked = await service.waitForJob((await service.update({ all: true })).id);
  assert.equal(blocked.status, 'done', blocked.error?.message);
  assert.equal(blocked.result.updated.length, 0);
  assert.equal(blocked.result.deferred.length, 1);
  assert.equal(blocked.result.deferred[0].title, 'Alpha');
  assert.match(blocked.result.deferred[0].message, /alpha.*beta|beta.*alpha/);
  assert.ok(blocked.result.snapshot?.id);
  const modsDir = join(gameDir, 'versions/1.21.1-fabric/mods');
  assert.equal(existsSync(join(modsDir, 'Alpha-2.0.0.jar')), false);
  assert.equal(existsSync(join(modsDir, 'Alpha-1.0.0.jar')), true);
  const stillOld = (await service.getBootstrap()).installed.find((entry) => entry.projectId === 'alphaproj');
  assert.equal(stillOld.versionId, 'alpha-1');
  assert.equal((await readdir(join(dataDir, 'tmp'))).filter((name) => name.endsWith('.part')).length, 0);

  // Once a compatible Beta 2.0.0 is part of the same selected batch, the update is safe.
  setup.bodies[beta2Url] = { bytes: forgeTestJar('beta', '2.0.0') };
  setup.versions.push(makeVersion(beta, 'beta-2', {
    versionNumber: '2.0.0', date: '2025-06-02T00:00:00.000Z',
    file: { filename: 'Beta-2.0.0.jar', url: beta2Url, bytes: setup.bodies[beta2Url].bytes },
  }));
  assert.equal((await service.checkUpdates()).updates.length, 2);
  const safe = await service.waitForJob((await service.update({ all: true })).id);
  assert.equal(safe.status, 'done', safe.error?.message);
  assert.equal(safe.result.updated.length, 2);
  assert.equal(safe.result.deferred.length, 0);
  assert.equal(existsSync(join(modsDir, 'Alpha-2.0.0.jar')), true);
  assert.equal(existsSync(join(modsDir, 'Beta-2.0.0.jar')), true);
});

test('batch update applies the maximal compatible set and snapshot rollback restores files, config and inventory', async (t) => {
  const setup = modSetup();
  const { service, gameDir } = await makeService(t, {
    modrinth: new FakeModrinth(setup),
    fetchImpl: makeFakeFetch(setup.bodies).fetchImpl,
  });
  const installRoot = join(gameDir, 'versions/1.21.1-fabric');
  const modsDir = join(installRoot, 'mods');
  const configDir = join(installRoot, 'config');
  const alpha = makeProject({ id: 'alpha', title: 'Alpha' });
  const beta = makeProject({ id: 'beta', title: 'Beta' });
  const gamma = makeProject({ id: 'gamma', title: 'Gamma' });
  setup.projects.push(alpha, beta, gamma);
  const publish = (project, versionId, versionNumber, date, dependencies = [], jar = forgeTestJar(project.id, versionNumber)) => {
    const url = `https://cdn.modrinth.com/data/${project.id}/versions/${versionId}/${project.id}-${versionNumber}.jar`;
    const filename = `${project.id}-${versionNumber}.jar`;
    setup.bodies[url] = { bytes: jar };
    setup.versions.push(makeVersion(project, versionId, {
      versionNumber,
      date,
      file: { filename, url, bytes: jar },
      dependencies,
    }));
    return filename;
  };
  publish(alpha, 'alpha-1', '1.0.0', '2025-01-01T00:00:00.000Z');
  publish(beta, 'beta-1', '1.0.0', '2025-01-01T00:00:00.000Z');
  publish(gamma, 'gamma-1', '1.0.0', '2025-01-01T00:00:00.000Z');
  for (const project of [alpha, beta, gamma]) {
    const job = await service.waitForJob((await service.install({ projectId: project.id, versionId: `${project.id}-1` })).id);
    assert.equal(job.status, 'done', job.error?.message);
  }
  await mkdir(configDir, { recursive: true });
  await writeFile(join(configDir, 'example.toml'), 'old-config\n', 'utf8');
  await writeFile(join(installRoot, 'options.txt'), 'lang:zh_cn\n', 'utf8');

  publish(alpha, 'alpha-2', '2.0.0', '2025-06-01T00:00:00.000Z', [], forgeTestJar('alpha', '2.0.0', [
    { id: 'beta', mandatory: false, range: '[0.0.0-NOT-COMPATIBLE]' },
  ]));
  publish(beta, 'beta-2', '2.0.0', '2025-06-01T00:00:00.000Z');
  publish(gamma, 'gamma-2', '2.0.0', '2025-06-01T00:00:00.000Z');
  assert.equal((await service.checkUpdates()).updates.length, 3);
  const job = await service.waitForJob((await service.update({ all: true })).id);
  assert.equal(job.status, 'done', job.error?.message);
  assert.equal(job.result.updated.length, 2);
  assert.equal(job.result.deferred.length, 1);
  assert.equal(job.result.deferred[0].title, 'Alpha');
  assert.equal(existsSync(join(modsDir, 'alpha-1.0.0.jar')), true);
  assert.equal(existsSync(join(modsDir, 'beta-2.0.0.jar')), true);
  assert.equal(existsSync(join(modsDir, 'gamma-2.0.0.jar')), true);
  assert.equal(existsSync(join(modsDir, 'alpha-2.0.0.jar')), false);
  const snapshot = job.result.snapshot;
  assert.ok(snapshot?.id);

  await writeFile(join(configDir, 'example.toml'), 'new-config\n', 'utf8');
  await writeFile(join(installRoot, 'options.txt'), 'lang:en_us\n', 'utf8');
  await writeFile(join(modsDir, 'leftover-after-update.jar'), 'junk');
  const rollback = await service.waitForJob((await service.restoreSnapshot(snapshot.id)).id);
  assert.equal(rollback.status, 'done', rollback.error?.message);
  assert.equal(existsSync(join(modsDir, 'alpha-1.0.0.jar')), true);
  assert.equal(existsSync(join(modsDir, 'beta-1.0.0.jar')), true);
  assert.equal(existsSync(join(modsDir, 'gamma-1.0.0.jar')), true);
  assert.equal(existsSync(join(modsDir, 'beta-2.0.0.jar')), false);
  assert.equal(existsSync(join(modsDir, 'gamma-2.0.0.jar')), false);
  assert.equal(existsSync(join(modsDir, 'leftover-after-update.jar')), false);
  assert.equal(await readFile(join(configDir, 'example.toml'), 'utf8'), 'old-config\n');
  assert.equal(await readFile(join(installRoot, 'options.txt'), 'utf8'), 'lang:zh_cn\n');
  const bootstrap = await service.getBootstrap();
  assert.equal(bootstrap.snapshots.length, 2);
  assert.equal(bootstrap.snapshots.some((item) => item.id === snapshot.id), true);
  assert.equal(bootstrap.snapshots[0].reason, 'pre-rollback');
  for (const project of [alpha, beta, gamma]) {
    const entry = bootstrap.installed.find((item) => item.projectId === project.id);
    assert.equal(entry.versionId, `${project.id}-1`);
  }
});

test('update solver retries a deferred item after another update resolves its constraint', async (t) => {
  const setup = modSetup();
  const { service, gameDir } = await makeService(t, {
    modrinth: new FakeModrinth(setup),
    fetchImpl: makeFakeFetch(setup.bodies).fetchImpl,
  });
  const modsDir = join(gameDir, 'versions/1.21.1-fabric/mods');
  const alpha = makeProject({ id: 'alpha-retry', title: 'Alpha Retry' });
  const beta = makeProject({ id: 'beta-retry', title: 'Beta Retry' });
  const blocker = makeProject({ id: 'blocker-retry', title: 'Blocker Retry' });
  setup.projects.push(alpha, beta, blocker);
  const publish = (project, versionId, versionNumber, date, dependencies, jar) => {
    const url = `https://cdn.modrinth.com/data/${project.id}/versions/${versionId}/${project.id}-${versionNumber}.jar`;
    const filename = `${project.id}-${versionNumber}.jar`;
    setup.bodies[url] = { bytes: jar };
    setup.versions.push(makeVersion(project, versionId, {
      versionNumber,
      date,
      file: { filename, url, bytes: jar },
      dependencies,
    }));
    return filename;
  };
  publish(alpha, 'alpha-r1', '1.0.0', '2025-01-01T00:00:00.000Z', [{
    project_id: beta.id, version_id: null, dependency_type: 'required',
  }], forgeTestJar('alpha', '1.0.0', [{ id: 'beta', range: '[1.0.0,)' }]));
  publish(beta, 'beta-r1', '1.0.0', '2025-01-01T00:00:00.000Z', [], forgeTestJar('beta', '1.0.0'));
  publish(blocker, 'blocker-r1', '1.0.0', '2025-01-01T00:00:00.000Z', [], forgeTestJar('blocker', '1.0.0'));
  for (const [project, versionId] of [[alpha, 'alpha-r1'], [blocker, 'blocker-r1']]) {
    const job = await service.waitForJob((await service.install({ projectId: project.id, versionId })).id);
    assert.equal(job.status, 'done', job.error?.message);
  }
  publish(alpha, 'alpha-r2', '2.0.0', '2025-06-01T00:00:00.000Z', [{
    project_id: beta.id, version_id: null, dependency_type: 'required',
  }], forgeTestJar('alpha', '2.0.0', [{ id: 'beta', range: '[2.0.0,)' }]));
  publish(beta, 'beta-r2', '2.0.0', '2025-06-01T00:00:00.000Z', [], forgeTestJar('beta', '2.0.0'));
  publish(blocker, 'blocker-r2', '2.0.0', '2025-06-01T00:00:00.000Z', [], forgeTestJar('blocker', '2.0.0', [
    { id: 'beta', mandatory: false, range: '[0.0.0-NOT-COMPATIBLE]' },
  ]));
  assert.equal((await service.checkUpdates()).updates.length, 3);
  const job = await service.waitForJob((await service.update({ all: true })).id);
  assert.equal(job.status, 'done', job.error?.message);
  assert.equal(job.result.updated.length, 2);
  assert.equal(job.result.deferred.length, 1);
  assert.equal(job.result.deferred[0].title, 'Blocker Retry');
  assert.equal(existsSync(join(modsDir, 'alpha-retry-2.0.0.jar')), true);
  assert.equal(existsSync(join(modsDir, 'beta-retry-2.0.0.jar')), true);
  assert.equal(existsSync(join(modsDir, 'blocker-retry-1.0.0.jar')), true);
  assert.equal(existsSync(join(modsDir, 'blocker-retry-2.0.0.jar')), false);
});
