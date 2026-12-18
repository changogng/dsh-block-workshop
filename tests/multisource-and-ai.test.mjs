import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { CurseForgeSource, Catalog } from '../lib/catalog.js';
import { minecraftVersionFromProfile } from '../lib/minecraft.js';
import { pickLatestCompatible } from '../lib/modrinth.js';
import { makeFakeFetch, makeJar, makeProject, makeService, makeVersion, makeZip, hashesOf, FakeModrinth } from './helpers.mjs';

function jsonResponse(data, extra = {}) {
  return new Response(JSON.stringify({ data, ...extra }), { status: 200, headers: { 'content-type': 'application/json' } });
}

function cfFile() {
  return {
    id: 10139634,
    modId: 394468,
    displayName: 'Sodium 0.8.15 for Fabric 1.21.1',
    fileName: 'sodium-fabric-0.8.15-mc1.21.1.jar',
    releaseType: 1,
    fileDate: '2026-12-08T16:07:15.403Z',
    fileLength: 1578370,
    downloadCount: 20,
    downloadUrl: 'https://edge.forgecdn.net/files/10139/634/sodium-fabric-0.8.15-mc1.21.1.jar',
    gameVersions: ['Client', 'Fabric', '1.21.1'],
    hashes: [{ value: 'b3010f80fdc0d2b152bdf8185a614b55a910a455', algo: 1 }],
    dependencies: [
      { modId: 111, relationType: 3 },
      { modId: 222, relationType: 2 },
      { modId: 333, relationType: 1 },
      { modId: 444, relationType: 5 },
    ],
  };
}

function cfSearchItem(id, slug, name) {
  return {
    id,
    name,
    slug,
    summary: `${name} summary`,
    classId: 6,
    downloadCount: 123456,
    favoriteCount: 42,
    authors: [{ name: 'tester' }],
    categories: [{ name: 'Performance', slug: 'performance' }],
    logo: { thumbnailUrl: 'https://media.forgecdn.net/avatars/x.png' },
    dateModified: '2026-12-08T16:07:15.403Z',
  };
}

function cfProject() {
  return {
    id: 394468,
    name: 'Sodium',
    slug: 'sodium',
    summary: 'Fast rendering replacement',
    description: '<p>Fast &amp; smooth rendering.</p>',
    classId: 6,
    downloadCount: 999,
    thumbsUpCount: 12,
    authors: [{ name: 'jellysquid3' }],
    categories: [{ name: 'Performance', slug: 'performance' }],
    logo: { thumbnailUrl: 'https://media.forgecdn.net/avatars/sodium.png' },
    links: { websiteUrl: 'https://www.curseforge.com/minecraft/mc-mods/sodium', sourceUrl: 'https://example.invalid/sodium' },
    dateCreated: '2020-01-01T00:00:00.000Z',
    dateModified: '2026-12-08T16:07:15.403Z',
    allowModDistribution: true,
    screenshots: [{ url: 'https://media.forgecdn.net/shot.webp' }],
  };
}

function makeCfFetch(record = []) {
  const fetchImpl = async (input, init = {}) => {
    const url = new URL(typeof input === 'string' ? input : input.url ?? input.toString());
    record.push({ url: url.toString(), headers: init.headers ?? {} });
    if (url.pathname.endsWith('/mods/search')) {
      return jsonResponse([cfSearchItem(394468, 'sodium', 'Sodium'), cfSearchItem(700002, 'curse-only', 'Curse Only')], { pagination: { totalCount: 2 } });
    }
    if (url.pathname.endsWith('/mods/394468/files/10139634')) return jsonResponse(cfFile());
    if (url.pathname.endsWith('/mods/394468/files')) return jsonResponse([cfFile()]);
    if (url.pathname.endsWith('/mods/394468')) return jsonResponse(cfProject());
    return new Response('{}', { status: 404 });
  };
  return { fetchImpl, record };
}

test('CurseForge source maps search, project, version, dependencies and mirror file URLs', async () => {
  const { fetchImpl, record } = makeCfFetch();
  const source = new CurseForgeSource({ mode: 'mcim', fetchImpl });
  const target = { valid: true, minecraftVersion: '1.21.1', loader: 'fabric' };
  const result = await source.search({ kind: 'mod', query: 'sodium', target, offset: 0, limit: 10, sort: 'relevance' });
  assert.equal(result.total_hits, 2);
  assert.equal(result.hits[0].id, 'curseforge:394468');
  assert.equal(result.hits[0].source, 'curseforge');
  assert.equal(result.hits[0].sourceVia, 'MCIM');
  const searchUrl = new URL(record[0].url);
  assert.equal(searchUrl.hostname, 'mod.mcimirror.top');
  assert.equal(searchUrl.searchParams.get('classId'), '6');
  assert.equal(searchUrl.searchParams.get('gameVersion'), '1.21.1');
  assert.equal(searchUrl.searchParams.get('modLoaderType'), '4');
  assert.equal(searchUrl.searchParams.get('gameId'), '432');
  assert.equal(record[0].headers['x-api-key'], undefined);

  const project = await source.getProject('curseforge:394468');
  assert.equal(project.id, 'curseforge:394468');
  assert.equal(project.project_type, 'mod');
  assert.equal(project.source_id, 'curseforge');
  assert.equal(project.body, 'Fast & smooth rendering.');
  assert.equal(project.webpage_url, 'https://www.curseforge.com/minecraft/mc-mods/sodium');

  const versions = await source.getProjectVersions('curseforge:394468', { loaders: ['fabric'], gameVersions: ['1.21.1'] });
  assert.equal(versions.length, 1);
  const version = versions[0];
  assert.equal(version.id, 'curseforge:394468:10139634');
  assert.equal(version.project_id, 'curseforge:394468');
  assert.deepEqual(version.game_versions, ['1.21.1']);
  assert.ok(version.loaders.includes('fabric'));
  assert.equal(version.files[0].url, 'https://mod.mcimirror.top/files/10139/634/sodium-fabric-0.8.15-mc1.21.1.jar');
  assert.deepEqual(version.dependencies.map((item) => item.dependency_type), ['required', 'optional', 'embedded', 'incompatible']);
  assert.equal(version.dependencies[0].project_id, 'curseforge:111');
  assert.equal((await source.getVersion(version.id)).id, version.id);
});

test('CurseForge official mode sends the user key and keeps the official API host', async () => {
  const { fetchImpl, record } = makeCfFetch();
  const source = new CurseForgeSource({ mode: 'official', apiKey: 'my-private-key', fetchImpl });
  await source.search({ kind: 'mod', query: 'sodium', target: null, offset: 0, limit: 5, sort: 'downloads' });
  const url = new URL(record[0].url);
  assert.equal(url.hostname, 'api.curseforge.com');
  assert.equal(url.pathname, '/v1/mods/search');
  assert.equal(record[0].headers['x-api-key'], 'my-private-key');
});

test('Catalog merges duplicates across sources and reports provenance', async () => {
  const mrHits = [
    {
      project_id: 'AANobbMI', project_type: 'mod', slug: 'sodium', title: 'Sodium', description: 'MR Sodium', author: 'jellysquid3',
      categories: ['fabric', 'optimization'], display_categories: ['fabric', 'optimization'], downloads: 1000, follows: 30,
      icon_url: null, date_modified: '2026-12-01', latest_version: 'mr1', color: 0,
    },
    {
      project_id: 'mr-only', project_type: 'mod', slug: 'mr-only', title: 'MR Only', description: 'only on MR', author: 'tester',
      categories: ['fabric'], display_categories: ['fabric'], downloads: 10, follows: 1, icon_url: null, date_modified: null, latest_version: null, color: null,
    },
  ];
  const { fetchImpl } = makeCfFetch();
  const catalog = new Catalog({ modrinth: new FakeModrinth({ hits: mrHits }), curseForge: { mode: 'mcim', fetchImpl } });
  const result = await catalog.search({
    kind: 'mod', query: 'sodium', target: { valid: true, minecraftVersion: '1.21.1', loader: 'fabric' }, offset: 0, limit: 10, sort: 'relevance',
  });
  assert.deepEqual(result.sourcesUsed, ['modrinth', 'curseforge']);
  assert.equal(result.total_hits, 4);
  const sodium = result.hits.find((hit) => hit.slug === 'sodium');
  assert.deepEqual(sodium.sources.map((item) => item.id), ['modrinth', 'curseforge']);
  assert.equal(sodium.title, 'Sodium');
  assert.equal(result.hits.filter((hit) => hit.slug === 'sodium').length, 1);
  assert.ok(result.hits.some((hit) => hit.id === 'curseforge:700002' && hit.sources[0].via === 'MCIM'));
});

function aiFixture() {
  const setupRoot = makeProject({ id: 'rootmod', title: 'Root Mod' });
  const dep = makeProject({ id: 'depmod', title: 'Dependency Mod' });
  const optional = makeProject({ id: 'optionalmod', title: 'Optional Mod' });
  const addon = makeProject({ id: 'extraaddon', title: 'Extra Addon' });
  const rootJar = makeJar('root');
  const depJar = makeJar('dep');
  const optJar = makeJar('optional');
  const addonJar = makeJar('addon');
  const rootUrl = 'https://cdn.modrinth.com/data/rootmod/versions/root-v1/root.jar';
  const depUrl = 'https://cdn.modrinth.com/data/depmod/versions/dep-v1/dep.jar';
  const optUrl = 'https://cdn.modrinth.com/data/optionalmod/versions/opt-v1/optional.jar';
  const addonUrl = 'https://cdn.modrinth.com/data/extraaddon/versions/addon-v1/addon.jar';
  const versions = [
    makeVersion(setupRoot, 'root-v1', {
      versionNumber: '1.0.0', file: { filename: 'root-1.0.0.jar', url: rootUrl, bytes: rootJar },
      dependencies: [
        { project_id: 'depmod', version_id: null, dependency_type: 'required' },
        { project_id: 'optionalmod', version_id: null, dependency_type: 'optional' },
      ],
    }),
    makeVersion(dep, 'dep-v1', { versionNumber: '1.0.0', file: { filename: 'dep-1.0.0.jar', url: depUrl, bytes: depJar } }),
    makeVersion(optional, 'opt-v1', { versionNumber: '1.0.0', file: { filename: 'optional-1.0.0.jar', url: optUrl, bytes: optJar } }),
    makeVersion(addon, 'addon-v1', { versionNumber: '1.0.0', file: { filename: 'extra-addon-1.0.0.jar', url: addonUrl, bytes: addonJar } }),
  ];
  const hits = [setupRoot, dep, optional, addon].map((project) => ({
    project_id: project.id, project_type: 'mod', slug: project.slug, title: project.title, description: project.description, author: 'tester',
    categories: ['fabric'], display_categories: ['fabric'], downloads: project.id === 'extraaddon' ? 500 : 10, follows: 2, icon_url: null,
    date_modified: '2026-01-01', latest_version: null, color: 0,
  }));
  const bodies = { [rootUrl]: { bytes: rootJar }, [depUrl]: { bytes: depJar }, [optUrl]: { bytes: optJar }, [addonUrl]: { bytes: addonJar } };
  return { projects: [setupRoot, dep, optional, addon], versions, hits, bodies };
}

function makeAi(calls) {
  return {
    async complete({ system, prompt }) {
      calls.push({ system, prompt });
      if (system.includes('description_zh')) {
        return JSON.stringify({ description_zh: '根模组中文简介', body_zh: '根模组中文正文' });
      }
      if (system.includes('rank Minecraft add-on candidates')) {
        return JSON.stringify({ picks: [{ id: 'extraaddon', reason_zh: '为根模组增加扩展功能。', reason_en: 'Extends the root mod.' }] });
      }
      if (system.includes('translate Minecraft resource search')) {
        return JSON.stringify({ keywords: ['root addon'], summary_zh: '寻找根模组的扩展。', summary_en: 'Looking for add-ons to the root mod.' });
      }
      throw new Error(`unexpected AI prompt: ${system}`);
    },
  };
}

test('AI search, Chinese query expansion, cached Chinese intro, and optional/add-on plan work', async (t) => {
  const setup = aiFixture();
  const aiCalls = [];
  const { service, gameDir } = await makeService(t, {
    modrinth: new FakeModrinth(setup),
    fetchImpl: makeFakeFetch(setup.bodies).fetchImpl,
    serviceOptions: { ai: makeAi(aiCalls) },
  });

  const english = await service.aiSearch({ kind: 'mod', query: 'something natural language' });
  assert.equal(english.aiMode, 'llm');
  assert.equal(english.queryPlan.summaryZh, '寻找根模组的扩展。');
  assert.equal(english.normalizedQuery, 'root addon');
  assert.ok(english.hits.some((hit) => hit.id === 'extraaddon'));

  const chinese = await service.search('mod', { query: '让游戏更流畅的根模组扩展' });
  assert.equal(chinese.queryPlan.aiMode, 'llm');
  assert.equal(chinese.normalizedQuery, 'root addon');

  const translated = await service.translateProject('rootmod');
  assert.equal(translated.translated, true);
  assert.equal(translated.bodyZh, '根模组中文正文');
  const callsAfterFirst = aiCalls.length;
  const cached = await service.translateProject('rootmod');
  assert.equal(cached.cached, true);
  assert.equal(aiCalls.length, callsAfterFirst);

  const plan = await service.previewInstall({ projectId: 'rootmod', kind: 'mod', withRecommendations: true });
  assert.equal(plan.withRecommendations, true);
  assert.equal(plan.recommendations.aiMode, 'llm');
  assert.equal(plan.recommendations.optionalCount, 1);
  assert.equal(plan.recommendations.pickedCount, 1);
  assert.deepEqual(plan.nodes.map((node) => node.role), ['root', 'dependency', 'optional', 'recommended']);
  assert.equal(plan.nodes.find((node) => node.role === 'recommended').projectId, 'extraaddon');
  assert.ok(plan.nodes.find((node) => node.role === 'recommended').reasonZh.includes('扩展'));
  assert.equal(JSON.stringify(plan).includes('cdn.modrinth.com'), false);

  assert.ok(plan.planId);
  const aiCallsBeforeInstall = aiCalls.length;
  const started = await service.install({ projectId: 'rootmod', versionId: plan.version.id, withRecommendations: true, planId: plan.planId });
  const job = await service.waitForJob(started.id);
  assert.equal(job.status, 'done', job.error?.message);
  assert.equal(job.result.installed.length, 4);
  assert.equal(aiCalls.length, aiCallsBeforeInstall);
  assert.ok(existsSync(join(gameDir, 'versions/1.21.1-fabric/mods/extra-addon-1.0.0.jar')));
  assert.ok(existsSync(join(gameDir, 'versions/1.21.1-fabric/mods/optional-1.0.0.jar')));
  assert.ok((await readFile(join(gameDir, 'versions/1.21.1-fabric/mods/root-1.0.0.jar'))).includes(Buffer.from('payload-root')));
});

test('without a model, Chinese queries and recommendations fall back locally', async (t) => {
  const setup = aiFixture();
  const { service } = await makeService(t, { modrinth: new FakeModrinth(setup), fetchImpl: makeFakeFetch(setup.bodies).fetchImpl });
  const result = await service.search('mod', { query: '流畅优化' });
  assert.equal(result.queryPlan.aiMode, 'heuristic');
  assert.match(result.normalizedQuery, /optimization|performance/);
  const plan = await service.previewInstall({ projectId: 'rootmod', kind: 'mod', withRecommendations: true });
  assert.equal(plan.recommendations.aiMode, 'off');
  assert.equal(plan.recommendations.optionalCount, 1);
  assert.ok(['optional', 'recommended'].includes(plan.nodes[plan.nodes.length - 1].role));
});

test('curseForgeMode validates and rebuilds the enabled source list', async (t) => {
  const { service } = await makeService(t, { fetchImpl: makeFakeFetch({}).fetchImpl });
  let bootstrap = await service.getBootstrap();
  assert.equal(bootstrap.sources.find((item) => item.id === 'curseforge').enabled, false);
  await service.setSettings({ curseForgeMode: 'mcim' });
  bootstrap = await service.getBootstrap();
  const cf = bootstrap.sources.find((item) => item.id === 'curseforge');
  assert.equal(cf.enabled, true);
  assert.equal(cf.via, 'MCIM');
  await service.setSettings({ curseForgeMode: 'off' });
  bootstrap = await service.getBootstrap();
  assert.equal(bootstrap.sources.find((item) => item.id === 'curseforge').enabled, false);
  await assert.rejects(() => service.setSettings({ curseForgeMode: 'something-else' }), (error) => error.code === 'INVALID_SETTINGS');
});

test('folder picker bridge inspects the selected directory and handles cancellation', async (t) => {
  const { service, gameDir } = await makeService(t);
  service.chooseDirectoryImpl = async () => gameDir;
  const picked = await service.chooseDirectory();
  assert.equal(picked.path, gameDir);
  assert.equal(picked.inspection.valid, true);
  assert.ok(picked.inspection.versions.length >= 2);
  service.chooseDirectoryImpl = async () => null;
  assert.deepEqual(await service.chooseDirectory(), { path: null, inspection: null });
});

test('installed modpack mods are hash-identified, checked, updated and backed up', async (t) => {
  const pack = makeProject({ id: 'goodpack', slug: 'good-pack', title: 'Good Pack', projectType: 'modpack' });
  const mod = makeProject({ id: 'packmod', slug: 'pack-mod', title: 'Pack Mod' });
  const oldJar = makeJar('pack-mod-v1');
  const newJar = makeJar('pack-mod-v2');
  const oldHashes = hashesOf(oldJar);
  const newHashes = hashesOf(newJar);
  const url = 'https://cdn.modrinth.com/data/goodpack/versions/pack-v1/good-pack-1.0.0.mrpack';
  const oldModUrl = 'https://cdn.modrinth.com/data/packmod/versions/pm-v1/packmod.jar';
  const newModUrl = 'https://cdn.modrinth.com/data/packmod/versions/pm-v2/packmod-2.jar';
  const manifest = {
    formatVersion: 1,
    game: 'minecraft',
    name: 'Good Pack',
    versionId: '1.0.0',
    dependencies: { minecraft: '1.21.1', 'fabric-loader': '0.16.0' },
    files: [{ path: 'mods/packmod.jar', hashes: oldHashes, downloads: [oldModUrl], fileSize: oldJar.length, env: { client: 'required', server: 'required' } }],
  };
  const mrpack = makeZip([{ name: 'modrinth.index.json', data: Buffer.from(JSON.stringify(manifest)), method: 8 }]);
  const packVersion = makeVersion(pack, 'pack-v1', { versionNumber: '1.0.0', file: { filename: 'good-pack-1.0.0.mrpack', url, bytes: mrpack } });
  const modV1 = makeVersion(mod, 'pm-v1', { versionNumber: '1.0.0', date: '2025-01-01T00:00:00.000Z', file: { filename: 'packmod.jar', url: oldModUrl, bytes: oldJar } });
  const modV2 = makeVersion(mod, 'pm-v2', { versionNumber: '2.0.0', date: '2025-03-01T00:00:00.000Z', file: { filename: 'packmod-2.jar', url: newModUrl, bytes: newJar } });
  const bodies = { [url]: { bytes: mrpack }, [oldModUrl]: { bytes: oldJar }, [newModUrl]: { bytes: newJar } };
  const { service, gameDir, dataDir } = await makeService(t, {
    modrinth: new FakeModrinth({ projects: [pack, mod], versions: [packVersion, modV1, modV2] }),
    fetchImpl: makeFakeFetch(bodies).fetchImpl,
  });
  const installed = await service.waitForJob((await service.install({ projectId: 'goodpack', kind: 'modpack' })).id);
  assert.equal(installed.status, 'done', installed.error?.message);
  const packEntry = (await service.getBootstrap()).installed.find((entry) => entry.kind === 'modpack');
  assert.ok(packEntry);
  const modPath = join(gameDir, packEntry.relativePath, 'mods', 'packmod.jar');

  const check = await service.checkUpdates();
  assert.equal(check.updates.length, 1);
  assert.equal(check.updates[0].kind, 'mod');
  assert.equal(check.updates[0].packEntryId, packEntry.id);
  assert.equal(check.updates[0].packTitle, 'Good Pack');
  assert.equal(check.updates[0].currentVersionId, 'pm-v1');
  assert.equal(check.updates[0].newVersionId, 'pm-v2');
  assert.ok(check.updates[0].entryId.startsWith(`packmod:${packEntry.id}:`));
  assert.equal(check.packScans.length, 1);
  assert.deepEqual({ scanned: check.packScans[0].scanned, identified: check.packScans[0].identified, updates: check.packScans[0].updates }, { scanned: 1, identified: 1, updates: 1 });

  const job = await service.waitForJob((await service.update({ entryIds: [check.updates[0].entryId] })).id);
  assert.equal(job.status, 'done', job.error?.message);
  assert.equal(job.result.updated.length, 1);
  assert.equal(job.result.updated[0].packMod, true);
  assert.equal((await readFile(modPath)).equals(newJar), true);
  const backupFiles = await readdir(join(dataDir, 'backups'), { recursive: true });
  assert.ok(backupFiles.some((name) => name.includes('packmod.jar')));
  const manifestAfter = JSON.parse(await readFile(join(gameDir, packEntry.relativePath, 'modrinth.index.json'), 'utf8'));
  assert.equal(manifestAfter.files[0].hashes.sha1, newHashes.sha1);
  const again = await service.checkUpdates();
  assert.equal(again.updates.length, 0);
});

test('local Chinese mod-name index answers without calling the model', async (t) => {
  const setup = aiFixture();
  const aiCalls = [];
  const { service } = await makeService(t, {
    modrinth: new FakeModrinth(setup),
    fetchImpl: makeFakeFetch(setup.bodies).fetchImpl,
    serviceOptions: {
      ai: {
        async complete() {
          aiCalls.push(1);
          throw new Error('The model must not be called for a local alias hit.');
        },
      },
    },
  });
  const expanded = await service.search('mod', { query: '钠扩展' });
  assert.equal(expanded.queryPlan.aiMode, 'local-alias');
  assert.equal(expanded.normalizedQuery, 'sodium extra');
  assert.match(expanded.queryPlan.summaryZh, /本地中文名索引命中/);
  const single = await service.aiSearch({ kind: 'mod', query: '钠' });
  assert.equal(single.aiMode, 'local-alias');
  assert.equal(single.normalizedQuery, 'sodium');
  assert.equal(aiCalls.length, 0);
});

test('full Forge profiles infer the Minecraft version from fmlloader libraries', () => {
  assert.equal(minecraftVersionFromProfile({ libraries: [{ name: 'net.minecraftforge:fmlloader:1.20.1-47.4.29' }] }, 'Zombie Invade 100 Days'), '1.20.1');
  assert.equal(minecraftVersionFromProfile({ libraries: [{ name: 'net.minecraft:client:1.21.1' }] }, 'custom'), '1.21.1');
  assert.equal(minecraftVersionFromProfile({ inheritsFrom: '1.20.1', libraries: [] }, 'custom'), '1.20.1');
});

test('release channel prefers the newest pre-release over a newer stable, then falls back to stable', () => {
  const target = { valid: true, minecraftVersion: '1.21.1', loader: 'fabric' };
  const version = (id, type, date) => ({
    id, version_type: type, game_versions: ['1.21.1'], loaders: ['fabric'], date_published: date,
    files: [{ primary: true, url: 'https://cdn.modrinth.com/example.jar' }],
  });
  const versions = [version('stable-new', 'release', '2025-03-01T00:00:00Z'), version('beta-older', 'beta', '2025-02-01T00:00:00Z')];
  assert.equal(pickLatestCompatible(versions, target, 'mod', { preferBeta: true }).id, 'beta-older');
  assert.equal(pickLatestCompatible(versions, target, 'mod', {}).id, 'stable-new');
  assert.equal(pickLatestCompatible([versions[0]], target, 'mod', { preferBeta: true }).id, 'stable-new');
  assert.equal(pickLatestCompatible([versions[1]], target, 'mod', {}), null);
});

test('job history manager keeps an active task and clears only finished tasks', async (t) => {
  const { service } = await makeService(t);
  const base = { type: 'install', label: 'x', createdAt: '2025-01-01T00:00:00.000Z', updatedAt: '2025-01-01T00:00:00.000Z', progress: {}, message: 'x', result: null, error: null };
  service.jobs.set('done-job', { ...base, id: 'done-job', status: 'done' });
  service.jobs.set('error-job', { ...base, id: 'error-job', status: 'error' });
  service.jobs.set('running-job', { ...base, id: 'running-job', status: 'running' });
  const remaining = service.clearFinishedJobs();
  assert.deepEqual(remaining.map((job) => job.id), ['running-job']);
  assert.equal(service.jobs.has('done-job'), false);
  assert.equal(service.jobs.has('running-job'), true);
});

test('the download pool runs several inputs concurrently and preserves result order', async (t) => {
  const { service } = await makeService(t);
  let active = 0;
  let peak = 0;
  const results = await service._runPool([1, 2, 3, 4, 5, 6], 4, async (value) => {
    active += 1;
    peak = Math.max(peak, active);
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 20 + (7 - value) * 4));
    active -= 1;
    return value * 10;
  });
  assert.equal(peak, 4);
  assert.deepEqual(results.map((item) => item.value), [10, 20, 30, 40, 50, 60]);
});
