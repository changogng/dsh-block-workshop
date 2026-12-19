import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ROUTE_PREFIX } from '../lib/constants.js';
import { detectHardwareProfile } from '../lib/hardware-tuner.js';
import { estimateTextTokens, estimateAiUsage } from '../lib/ai.js';
import { createRouteHandler } from '../lib/routes.js';
import { createMinecraftTool } from '../lib/tool.js';
import { FakeModrinth, makeFakeFetch, makeJar, makeProject, makeService, makeVersion, makeZip } from './helpers.mjs';

function makeStudioCatalogFixtures() {
  const sodiumBytes = makeJar('sodium');
  const lithiumBytes = makeJar('lithium');
  const ferrBytes = makeJar('ferritecore');
  const irisBytes = makeJar('iris');
  const createBytes = makeJar('create-fabric');

  const sodium = makeProject({ id: 'AANobbMI', slug: 'sodium', title: 'Sodium', projectType: 'mod', iconUrl: 'https://cdn.modrinth.com/data/AANobbMI/icon.png' });
  const lithium = makeProject({ id: 'gvQqBUqZ', slug: 'lithium', title: 'Lithium', projectType: 'mod' });
  const ferrite = makeProject({ id: 'uXXizFIs', slug: 'ferrite-core', title: 'FerriteCore', projectType: 'mod' });
  const iris = makeProject({ id: 'YL57xq9U', slug: 'iris', title: 'Iris Shaders', projectType: 'mod' });
  const create = makeProject({ id: 'Xbc0uyRg', slug: 'create-fabric', title: 'Create Fabric', projectType: 'mod', iconUrl: 'https://cdn.modrinth.com/data/Xbc0uyRg/icon.png' });

  const versions = [
    makeVersion(sodium, 'v-sodium', {
      versionNumber: '0.6.0',
      loaders: ['fabric'],
      gameVersions: ['1.21.1'],
      file: { filename: 'sodium-0.6.0.jar', url: 'https://cdn.modrinth.com/data/AANobbMI/sodium-0.6.0.jar', bytes: sodiumBytes },
    }),
    makeVersion(lithium, 'v-lithium', {
      versionNumber: '0.13.0',
      loaders: ['fabric'],
      gameVersions: ['1.21.1'],
      file: { filename: 'lithium-0.13.0.jar', url: 'https://cdn.modrinth.com/data/gvQqBUqZ/lithium-0.13.0.jar', bytes: lithiumBytes },
    }),
    makeVersion(ferrite, 'v-ferrite', {
      versionNumber: '7.0.0',
      loaders: ['fabric'],
      gameVersions: ['1.21.1'],
      file: { filename: 'ferritecore-7.0.0.jar', url: 'https://cdn.modrinth.com/data/uXXizFIs/ferritecore-7.0.0.jar', bytes: ferrBytes },
    }),
    makeVersion(iris, 'v-iris', {
      versionNumber: '1.8.0',
      loaders: ['fabric'],
      gameVersions: ['1.21.1'],
      file: { filename: 'iris-1.8.0.jar', url: 'https://cdn.modrinth.com/data/YL57xq9U/iris-1.8.0.jar', bytes: irisBytes },
    }),
    makeVersion(create, 'v-create', {
      versionNumber: '6.0.0',
      loaders: ['fabric'],
      gameVersions: ['1.21.1'],
      file: { filename: 'create-fabric-6.0.0.jar', url: 'https://cdn.modrinth.com/data/Xbc0uyRg/create-fabric-6.0.0.jar', bytes: createBytes },
    }),
  ];

  const projects = [sodium, lithium, ferrite, iris, create];
  const hits = projects.map((p) => ({
    project_id: p.id,
    slug: p.slug,
    title: p.title,
    description: p.description,
    project_type: p.project_type,
    categories: p.categories,
    downloads: p.downloads,
    icon_url: p.icon_url,
    latest_version: '1.21.1',
  }));

  class SearchableModrinth extends FakeModrinth {
    async search(params = {}) {
      const q = String(params.query ?? '').toLowerCase();
      const filtered = this.hits.filter((h) => !q || h.slug.includes(q) || h.title.toLowerCase().includes(q));
      return { hits: filtered.length ? filtered : this.hits, total_hits: filtered.length || this.hits.length };
    }
  }

  const modrinth = new SearchableModrinth({ projects, versions, hits });
  const { fetchImpl } = makeFakeFetch({
    'https://cdn.modrinth.com/data/AANobbMI/sodium-0.6.0.jar': { bytes: sodiumBytes },
    'https://cdn.modrinth.com/data/gvQqBUqZ/lithium-0.13.0.jar': { bytes: lithiumBytes },
    'https://cdn.modrinth.com/data/uXXizFIs/ferritecore-7.0.0.jar': { bytes: ferrBytes },
    'https://cdn.modrinth.com/data/YL57xq9U/iris-1.8.0.jar': { bytes: irisBytes },
    'https://cdn.modrinth.com/data/Xbc0uyRg/create-fabric-6.0.0.jar': { bytes: createBytes },
  });

  return { modrinth, fetchImpl };
}

test('token estimator distinguishes CJK and ASCII and reports 0 tokens for local mode', () => {
  assert.equal(estimateTextTokens(''), 0);
  assert.ok(estimateTextTokens('你好世界测试文本') > estimateTextTokens('hello'));
  const local = estimateAiUsage({ useAi: false, aiAvailable: true, systemPrompt: 'sys', userPrompt: 'usr', expectedOutputTokens: 200 });
  assert.equal(local.willUseAi, false);
  assert.equal(local.totalTokens, 0);
  const ai = estimateAiUsage({ useAi: true, aiAvailable: true, systemPrompt: 'sys prompt', userPrompt: 'user prompt', expectedOutputTokens: 300 });
  assert.equal(ai.willUseAi, true);
  assert.ok(ai.totalTokens >= 300);
});

test('Increment 1: detectHardwareProfile classifies eco/balanced/high/ultra tiers locally', async () => {
  const eco = await detectHardwareProfile({
    probeImpl: async () => ({ cpuModel: 'Intel i3', cpuCores: 4, ramGb: 8, gpuName: 'Intel UHD Graphics', vramGb: 0 }),
  });
  assert.equal(eco.recommendedTier, 'eco');
  assert.equal(eco.localOnly, true);

  const high = await detectHardwareProfile({
    probeImpl: async () => ({ cpuModel: 'AMD Ryzen 7', cpuCores: 16, ramGb: 16, gpuName: 'NVIDIA GeForce RTX 4060', vramGb: 8 }),
  });
  assert.equal(high.recommendedTier, 'high');

  const ultra = await detectHardwareProfile({
    probeImpl: async () => ({ cpuModel: 'AMD Ryzen 9', cpuCores: 24, ramGb: 32, gpuName: 'NVIDIA GeForce RTX 4090', vramGb: 24 }),
  });
  assert.equal(ultra.recommendedTier, 'ultra');
});

test('Increment 1: previewSmartTuning and applySmartTuning snapshot, disable OptiFine safely, install mods, and update options.txt', async (t) => {
  const { modrinth, fetchImpl } = makeStudioCatalogFixtures();
  const { gameDir, service } = await makeService(t, { modrinth, fetchImpl });
  const versionDir = join(gameDir, 'versions', '1.21.1-fabric');
  const optifinePath = join(versionDir, 'mods', 'OptiFine_1.21.1_HD_U.jar');
  await writeFile(optifinePath, makeJar('optifine'));
  await writeFile(join(versionDir, 'options.txt'), 'renderDistance:24\nsimulationDistance:16\nparticles:0\n');

  const preview = await service.previewSmartTuning({ tier: 'eco', useAi: false });
  assert.equal(preview.tier, 'eco');
  assert.equal(preview.tokenEstimate.totalTokens, 0);
  const sodiumMod = preview.addMods.find((m) => m.slug === 'sodium');
  assert.ok(sodiumMod);
  assert.equal(sodiumMod.iconUrl, 'https://cdn.modrinth.com/data/AANobbMI/icon.png');
  assert.ok(sodiumMod.fileSize > 0);
  assert.ok(preview.disableMods.some((m) => m.fileName === 'OptiFine_1.21.1_HD_U.jar'));
  assert.ok(preview.configTweaks.some((c) => c.key === 'renderDistance'));

  const sodiumPlan = preview.addMods.find((m) => m.slug === 'sodium');
  const job = await service.applySmartTuning({
    tier: 'eco',
    addMods: [sodiumPlan],
    disableFiles: ['OptiFine_1.21.1_HD_U.jar'],
    configTweaks: [{ key: 'renderDistance', recommendedValue: '8' }],
  });
  const done = await service.waitForJob(job.id);
  assert.equal(done.status, 'done');
  assert.ok(done.result.snapshot?.id);
  assert.equal(existsSync(optifinePath), false);
  assert.equal(existsSync(`${optifinePath}.disabled`), true);
  assert.equal(existsSync(join(versionDir, 'mods', 'sodium-0.6.0.jar')), true);
  const optionsText = await readFile(join(versionDir, 'options.txt'), 'utf8');
  assert.match(optionsText, /renderDistance:8/);
});

test('Increment 2: previewPackBuilder and applyPackBuilder support both modify and isolated create modes', async (t) => {
  const { modrinth, fetchImpl } = makeStudioCatalogFixtures();
  const { gameDir, service } = await makeService(t, { modrinth, fetchImpl });

  // Modify mode with natural-language prompt
  const modPreview = await service.previewPackBuilder({
    mode: 'modify',
    theme: 'create-tech',
    prompt: '增加机械动力',
    useAi: false,
  });
  assert.equal(modPreview.mode, 'modify');
  assert.equal(modPreview.tokenEstimate.totalTokens, 0);
  assert.ok(modPreview.addItems.length > 0);

  // Create mode
  const createPreview = await service.previewPackBuilder({
    mode: 'create',
    theme: 'create-tech',
    packName: 'MyCreatePack',
    useAi: false,
  });
  assert.equal(createPreview.mode, 'create');
  assert.equal(createPreview.packName, 'MyCreatePack');
  assert.ok(createPreview.addItems.length > 0);
  assert.ok(createPreview.addItems.some((item) => item.iconUrl === 'https://cdn.modrinth.com/data/AANobbMI/icon.png'));

  // Rejects invalid pack name inside job
  const badJob = await service.applyPackBuilder({ mode: 'create', packName: '../bad', addItems: createPreview.addItems.slice(0, 1) });
  const badDone = await service.waitForJob(badJob.id);
  assert.equal(badDone.status, 'error');
  assert.equal(badDone.error?.code, 'INVALID_PACK_NAME');

  const selected = createPreview.addItems.slice(0, 2);
  const job = await service.applyPackBuilder({
    mode: 'create',
    packName: 'MyCreatePack',
    theme: 'create-tech',
    addItems: selected,
  });
  const done = await service.waitForJob(job.id);
  assert.equal(done.status, 'done');

  const packDir = join(gameDir, 'versions', 'MyCreatePack');
  assert.equal(existsSync(join(packDir, 'MyCreatePack.json')), true);
  assert.equal(existsSync(join(packDir, '.dsh-pclbox', 'pack.json')), true);
  assert.equal(existsSync(join(packDir, 'mods', selected[0].fileName)), true);

  // Duplicate pack name is rejected inside job
  const dupJob = await service.applyPackBuilder({ mode: 'create', packName: 'MyCreatePack', addItems: selected });
  const dupDone = await service.waitForJob(dupJob.id);
  assert.equal(dupDone.status, 'error');
  assert.equal(dupDone.error?.code, 'PACK_ALREADY_EXISTS');
});

test('Increment 3: estimateLocalizationTokens scans real mod JAR lang diffs and Layer 2 quest folders', async (t) => {
  const { modrinth, fetchImpl } = makeStudioCatalogFixtures();
  const { gameDir, service } = await makeService(t, { modrinth, fetchImpl });
  const versionDir = join(gameDir, 'versions', '1.21.1-fabric');

  const partialModJar = makeZip({
    'fabric.mod.json': JSON.stringify({ schemaVersion: 1, id: 'demo_mod', version: '1.0.0' }),
    'assets/demo_mod/lang/en_us.json': JSON.stringify({
      'item.demo_mod.sword': 'Starlight Blade',
      'item.demo_mod.shield': 'Aegis Shield',
      'block.demo_mod.altar': 'Arcane Altar',
      'gui.demo_mod.title': 'Arcane Table',
      'gui.demo_mod.confirm': 'Confirm',
    }),
    'assets/demo_mod/lang/zh_cn.json': JSON.stringify({
      'item.demo_mod.sword': '星光之刃',
      'gui.demo_mod.confirm': '确认',
    }),
  });
  await writeFile(join(versionDir, 'mods', 'demo-mod-1.0.0.jar'), partialModJar);
  await mkdir(join(versionDir, 'config', 'ftbquests'), { recursive: true });
  await writeFile(join(versionDir, 'config', 'ftbquests', 'chapter1.snbt'), '{ title: "Welcome" }');

  const report = await service.estimateLocalizationTokens();
  assert.equal(report.scannedMods, 1);
  assert.equal(report.modsWithMissing, 1);
  assert.equal(report.missingKeys, 3);
  assert.equal(report.layer2Detected.ftbQuests, true);
  assert.equal(report.tokenEstimate.willUseAi, true);
  assert.ok(report.tokenEstimate.totalTokens > 0);
  assert.equal(report.topMods[0].missingKeys, 3);
});

test('HTTP routes and minecraft_manager tool expose all Smart Studio preview & estimation endpoints', async (t) => {
  const { modrinth, fetchImpl } = makeStudioCatalogFixtures();
  const { service } = await makeService(t, { modrinth, fetchImpl });

  const router = createRouteHandler(service);
  const server = createServer((req, res) => router(req, res));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const port = server.address().port;

  const post = async (path, body = {}) => {
    const res = await fetch(`http://127.0.0.1:${port}${ROUTE_PREFIX}${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: `http://127.0.0.1:${port}` },
      body: JSON.stringify(body),
    });
    const json = await res.json(); return { status: res.status, data: json.data ?? json };
  };

  const hw = await post('/studio/hardware', {});
  assert.equal(hw.status, 200);
  assert.ok(['eco', 'balanced', 'high', 'ultra'].includes(hw.data.recommendedTier));

  const tune = await post('/studio/tune/preview', { tier: 'balanced', useAi: false });
  assert.equal(tune.status, 200);
  assert.equal(tune.data.tokenEstimate.totalTokens, 0);

  const pack = await post('/studio/pack/preview', { mode: 'create', theme: 'cozy-building', packName: 'CozyTest', useAi: false });
  assert.equal(pack.status, 200);
  assert.equal(pack.data.packName, 'CozyTest');

  const loc = await post('/studio/localize/estimate', {});
  assert.equal(loc.status, 200);
  assert.equal(loc.data.scannedMods, 0);

  const tool = createMinecraftTool(service);
  const toolTune = await tool.execute({ action: 'preview_smart_tuning', tier: 'balanced' });
  assert.equal(toolTune.ok, true); assert.equal(toolTune.data.tier, 'balanced');
  const toolLoc = await tool.execute({ action: 'estimate_localization_tokens' });
  assert.equal(toolLoc.ok, true); assert.equal(toolLoc.data.scannedMods, 0);
});

import { extractHardcodedStringsFromClass, resolvePackFormat, validateTranslatedString } from '../lib/localizer.js';
import { listZipEntries, readZipEntry } from '../lib/zip.js';

function makeFakeClassWithUtf8(strings) {
  const parts = [];
  const header = Buffer.alloc(10);
  header.writeUInt32BE(0xCAFEBABE, 0);
  header.writeUInt16BE(0, 4);
  header.writeUInt16BE(61, 6);
  header.writeUInt16BE(strings.length + 1, 8);
  parts.push(header);
  for (const str of strings) {
    const buf = Buffer.from(str, 'utf8');
    const tag = Buffer.alloc(3);
    tag[0] = 1; // CONSTANT_Utf8
    tag.writeUInt16BE(buf.length, 1);
    parts.push(tag, buf);
  }
  return Buffer.concat(parts);
}

test('Increment 3: pack_format mapping, placeholder guardrail, and JVM .class hardcoded string extractor', () => {
  assert.equal(resolvePackFormat('1.21.1'), 34);
  assert.equal(resolvePackFormat('1.20.1'), 15);
  assert.equal(resolvePackFormat('1.21.4'), 46);

  assert.equal(validateTranslatedString('Deals %1$s damage to %2$s', '对 %2$s 造成 %1$s 点伤害'), '对 %2$s 造成 %1$s 点伤害');
  assert.equal(validateTranslatedString('Deals %s damage', '造成伤害'), null);

  const cls = makeFakeClassWithUtf8([
    'java/lang/Object',
    'Open Arcane Crafting',
    'minecraft:textures/gui/container.png',
    'Press Key to Activate',
    'NullPointerException',
  ]);
  const extracted = extractHardcodedStringsFromClass(cls);
  assert.deepEqual(extracted, ['Open Arcane Crafting', 'Press Key to Activate']);
});

test('Increment 3: full 3-layer applyLocalizationPack builds zh_cn resource pack, updates FTB Quests + options.txt, and caches for 0-token re-runs', async (t) => {
  const { modrinth, fetchImpl } = makeStudioCatalogFixtures();
  let aiCalls = 0;
  const fakeAi = {
    async complete({ system, prompt }) {
      assert.equal(typeof system, 'string');
      assert.equal(typeof prompt, 'string');
      aiCalls += 1;
      const input = JSON.parse(prompt);
      const out = {};
      for (const [idx, en] of Object.entries(input)) {
        out[idx] = `[中] ${en}`;
      }
      return JSON.stringify(out);
    },
  };
  const { gameDir, service } = await makeService(t, {
    modrinth,
    fetchImpl,
    serviceOptions: { ai: fakeAi },
  });
  const versionDir = join(gameDir, 'versions', '1.21.1-fabric');

  const guiClass = makeFakeClassWithUtf8(['Open Arcane Crafting', 'java/lang/String']);
  const modA = makeZip({
    'fabric.mod.json': JSON.stringify({ schemaVersion: 1, id: 'mod_a', version: '1.0.0' }),
    'com/example/client/ArcaneGuiScreen.class': guiClass,
    'assets/mod_a/lang/en_us.json': JSON.stringify({
      'item.mod_a.confirm': 'Confirm', // glossary hit (0 token)
      'item.mod_a.altar': 'Arcane Altar',
      'item.mod_a.dmg': 'Deals %s damage',
      'item.mod_a.skip_num': '100%', // skipped non-text
    }),
  });
  const modB = makeZip({
    'fabric.mod.json': JSON.stringify({ schemaVersion: 1, id: 'mod_b', version: '1.0.0' }),
    'assets/mod_b/lang/en_us.json': JSON.stringify({
      'block.mod_b.altar': 'Arcane Altar', // duplicate across mods -> deduped!
    }),
  });
  await writeFile(join(versionDir, 'mods', 'mod-a.jar'), modA);
  await writeFile(join(versionDir, 'mods', 'mod-b.jar'), modB);
  await mkdir(join(versionDir, 'config', 'ftbquests'), { recursive: true });
  await writeFile(join(versionDir, 'config', 'ftbquests', 'chapter1.snbt'), '{\n  title: "Begin Your Journey"\n}\n');
  await writeFile(join(versionDir, 'options.txt'), 'lang:en_us\nresourcePacks:["vanilla"]\n');

  // 1. Read-only scan verifies deduplication, glossary hits, Layer 2, Layer 3, and token savings
  const scan1 = await service.estimateLocalizationTokens({ includeLayer2: true, includeLayer3: true });
  assert.equal(scan1.scannedMods, 2);
  assert.equal(scan1.optimization.glossaryHits, 1);
  assert.equal(scan1.optimization.dedupSaved, 1);
  assert.equal(scan1.optimization.skippedNonText, 1);
  assert.equal(scan1.layer2Detected.ftbQuestStrings, 1);
  assert.equal(scan1.layer3Detected.hardcodedStrings, 1);
  assert.ok(scan1.optimization.savedPercent > 0);

  // 2. Apply full 3-layer localization pack
  const job = await service.applyLocalizationPack({
    useAi: true,
    includeLayer2: true,
    includeLayer3: true,
    autoEnablePack: true,
    setLangZhCn: true,
  });
  const done = await service.waitForJob(job.id);
  assert.equal(done.status, 'done');
  assert.equal(aiCalls, 1);
  assert.ok(done.result.snapshot?.id);
  assert.equal(done.result.layer1TranslatedKeys, 4);
  assert.equal(done.result.layer2FtbQuestFiles, 1);
  assert.equal(done.result.layer3HardcodedEntries, 1);

  // Verify generated ZIP resource pack contents
  const packZipBuf = await readFile(done.result.packPath);
  const entries = listZipEntries(packZipBuf);
  const entryNames = entries.map((e) => e.name);
  assert.ok(entryNames.includes('pack.mcmeta'));
  assert.ok(entryNames.includes('assets/mod_a/lang/zh_cn.json'));
  assert.ok(entryNames.includes('assets/mod_b/lang/zh_cn.json'));
  assert.ok(entryNames.includes('dsh-hardcoded-dictionary.json'));
  assert.ok(entryNames.includes('dsh-localize-manifest.json'));

  const modAZh = JSON.parse(readZipEntry(packZipBuf, entries.find((e) => e.name === 'assets/mod_a/lang/zh_cn.json')).toString('utf8'));
  assert.equal(modAZh['item.mod_a.confirm'], '确认');
  assert.equal(modAZh['item.mod_a.altar'], '[中] Arcane Altar');

  const hardcodedJson = JSON.parse(readZipEntry(packZipBuf, entries.find((e) => e.name === 'dsh-hardcoded-dictionary.json')).toString('utf8'));
  assert.equal(hardcodedJson['Open Arcane Crafting'], '[中] Open Arcane Crafting');

  // Verify Layer 2 FTB Quests updated
  const snbtAfter = await readFile(join(versionDir, 'config', 'ftbquests', 'chapter1.snbt'), 'utf8');
  assert.match(snbtAfter, /\[中\] Begin Your Journey/);

  // Verify options.txt auto-enabled pack & lang:zh_cn
  const optAfter = await readFile(join(versionDir, 'options.txt'), 'utf8');
  assert.match(optAfter, /lang:zh_cn/);
  assert.match(optAfter, /file\/DSH-AutoZhCN-1\.21\.1-fabric\.zip/);

  // 3. Re-scan hits persistent local cache -> 0 unique strings left, 0 AI tokens!
  const scan2 = await service.estimateLocalizationTokens({ includeLayer2: true, includeLayer3: true });
  assert.equal(scan2.optimization.uniqueToTranslate, 0);
  assert.equal(scan2.tokenEstimate.totalTokens, 0);
  assert.equal(scan2.tokenEstimate.willUseAi, false);
});

test('Increment 2 modify mode: live search fallback, bilingual Chinese removal, conflict cleanup, and empty-prompt fallback', async (t) => {
  const { modrinth, fetchImpl } = makeStudioCatalogFixtures();
  // Add Twilight Forest only findable via search (different slug than query)
  const tfBytes = makeJar('twilight');
  const tfProject = makeProject({ id: 'TF123456', slug: 'twilightforest', title: 'The Twilight Forest', projectType: 'mod', iconUrl: 'https://cdn.modrinth.com/data/TF123456/icon.png' });
  const tfVersion = makeVersion(tfProject, 'v-tf', {
    versionNumber: '4.5.0',
    loaders: ['fabric'],
    gameVersions: ['1.21.1'],
    file: { filename: 'twilightforest-4.5.0.jar', url: 'https://cdn.modrinth.com/data/TF123456/twilightforest-4.5.0.jar', bytes: tfBytes },
  });
  modrinth.projects.push(tfProject);
  modrinth.versions.push(tfVersion);
  modrinth.hits.push({
    project_id: tfProject.id,
    slug: tfProject.slug,
    title: tfProject.title,
    description: tfProject.description,
    project_type: 'mod',
    categories: ['fabric'],
    downloads: 9999,
    icon_url: tfProject.icon_url,
    latest_version: '1.21.1',
  });

  const { gameDir, service } = await makeService(t, { modrinth, fetchImpl });
  const versionDir = join(gameDir, 'versions', '1.21.1-fabric');
  await writeFile(join(versionDir, 'mods', '[史诗战斗] epic-fight-20.15.2.jar'), makeJar('epic'));
  await writeFile(join(versionDir, 'mods', 'OptiFine_1.21.1_HD_U.jar'), makeJar('optifine'));
  await writeFile(join(versionDir, 'mods', 'sodium-0.6.0.jar'), makeJar('sodium'));

  // 1. Bilingual modify prompt: add via live search + remove Chinese mod name + clean conflicts
  const plan1 = await service.previewPackBuilder({
    mode: 'modify',
    prompt: '想增加暮色森林和钠，去掉史诗战斗，禁用冲突的优化模组',
    useAi: false,
  });
  assert.equal(plan1.canApply, true);
  assert.ok(plan1.addItems.some((item) => item.projectId === 'TF123456'));
  assert.ok(plan1.disableItems.some((item) => item.fileName === '[史诗战斗] epic-fight-20.15.2.jar'));
  assert.ok(plan1.disableItems.some((item) => item.fileName === 'OptiFine_1.21.1_HD_U.jar'));
  assert.ok(plan1.skippedNotes.some((note) => note.includes('sodium')));

  // 2. Empty prompt in modify mode falls back to uninstalled theme recommendations
  const plan2 = await service.previewPackBuilder({
    mode: 'modify',
    theme: 'create-tech',
    prompt: '',
    useAi: false,
  });
  assert.equal(plan2.canApply, true);
  assert.ok(plan2.addItems.length > 0);
  assert.ok(!plan2.addItems.some((item) => item.slug === 'sodium'));
});

test('Audit & Smart Modify: real {system, prompt} AI contract, swap/re-enable/perf intents, duplicate ID audit, and dependency resolution on pack create', async (t) => {
  const { modrinth, fetchImpl } = makeStudioCatalogFixtures();
  // Add a required library mod (fabric-api) and make create-fabric require it
  const fapiBytes = makeJar('fabric-api');
  const fapiProject = makeProject({ id: 'P7dR8mSH', slug: 'fabric-api', title: 'Fabric API', projectType: 'mod' });
  const fapiVersion = makeVersion(fapiProject, 'v-fapi', {
    versionNumber: '0.105.0',
    loaders: ['fabric'],
    gameVersions: ['1.21.1'],
    file: { filename: 'fabric-api-0.105.0.jar', url: 'https://cdn.modrinth.com/data/P7dR8mSH/fabric-api-0.105.0.jar', bytes: fapiBytes },
  });
  modrinth.projects.push(fapiProject);
  modrinth.versions.push(fapiVersion);
  const createVer = modrinth.versions.find((v) => v.id === 'v-create');
  createVer.dependencies = [{ project_id: 'P7dR8mSH', dependency_type: 'required' }];

  const baseFetch = fetchImpl;
  const wrappedFetch = async (url, init) => {
    if (String(url) === 'https://cdn.modrinth.com/data/P7dR8mSH/fabric-api-0.105.0.jar') {
      return new Response(fapiBytes, { status: 200, headers: { 'content-length': String(fapiBytes.length) } });
    }
    return baseFetch(url, init);
  };

  let aiContractCalls = 0;
  const strictHostAi = {
    isAvailable: () => true,
    async complete({ system, prompt, messages }) {
      assert.equal(messages, undefined, 'must call createHostAi with {system, prompt}, not {messages}');
      assert.equal(typeof system, 'string');
      assert.equal(typeof prompt, 'string');
      aiContractCalls += 1;
      if (system.includes('性能调优专家')) return '检测到 OptiFine 冲突与重复模组，建议切换至 Sodium。';
      return JSON.stringify({
        addSlugs: ['lithium'],
        disableKeywords: [],
        enableKeywords: ['minimap'],
        configTweaks: [{ key: 'renderDistance', value: '10', reasonZh: '稳定帧率' }],
        summaryZh: '已为你规划性能与恢复方案。',
      });
    },
  };

  const { gameDir, service } = await makeService(t, {
    modrinth,
    fetchImpl: wrappedFetch,
    serviceOptions: { ai: strictHostAi },
  });
  const versionDir = join(gameDir, 'versions', '1.21.1-fabric');
  await writeFile(join(versionDir, 'mods', 'OptiFine_1.21.1.jar'), makeJar('optifine'));
  await writeFile(join(versionDir, 'mods', 'starlight-1.1.3.jar'), makeJar('starlight'));
  await writeFile(join(versionDir, 'mods', 'xaeros-minimap.jar.disabled'), makeJar('xaerominimap'));
  await writeFile(join(versionDir, 'options.txt'), 'renderDistance:20\ngraphicsMode:2\n');

  // 1. Smart Tuning detects Starlight 1.20+ obsolete, Fabulous! graphicsMode, populates config reasonZh, and uses {system, prompt}
  const tune = await service.previewSmartTuning({ tier: 'balanced', useAi: true });
  assert.equal(aiContractCalls, 1);
  assert.ok(tune.aiSummary.includes('Sodium'));
  assert.ok(tune.instanceProfile.healthScore < 100);
  assert.ok(tune.disableMods.some((m) => m.fileName === 'starlight-1.1.3.jar'));
  const gfxTweak = tune.configTweaks.find((c) => c.key === 'graphicsMode');
  assert.ok(gfxTweak && gfxTweak.recommendedValue === '1' && gfxTweak.reasonZh.length > 0);

  // 2. Smart Modify: swap + re-enable + explicit renderDistance + AI architect
  const modPlan = await service.previewPackBuilder({
    mode: 'modify',
    prompt: '把 OptiFine 换成钠，恢复已禁用模组，视距改为 10',
    useAi: true,
  });
  assert.equal(aiContractCalls, 2);
  assert.ok(modPlan.addItems.some((item) => item.slug === 'sodium'));
  assert.ok(modPlan.disableItems.some((item) => item.fileName === 'OptiFine_1.21.1.jar'));
  assert.ok(modPlan.enableItems.some((item) => item.fileName === 'xaeros-minimap.jar.disabled'));
  assert.ok(modPlan.configTweaks.some((c) => c.key === 'renderDistance' && c.recommendedValue === '10'));

  // Apply smart modify (disable + re-enable + install + options.txt in one snapshot-protected job)
  const modJob = await service.applyPackBuilder({
    mode: 'modify',
    addItems: modPlan.addItems.filter((item) => item.slug === 'sodium'),
    disableFiles: ['OptiFine_1.21.1.jar'],
    enableFiles: ['xaeros-minimap.jar.disabled'],
    configTweaks: modPlan.configTweaks,
  });
  const modDone = await service.waitForJob(modJob.id);
  assert.equal(modDone.status, 'done');
  assert.equal(existsSync(join(versionDir, 'mods', 'OptiFine_1.21.1.jar.disabled')), true);
  assert.equal(existsSync(join(versionDir, 'mods', 'xaeros-minimap.jar')), true);
  assert.equal(existsSync(join(versionDir, 'mods', 'xaeros-minimap.jar.disabled')), false);
  const optAfter = await readFile(join(versionDir, 'options.txt'), 'utf8');
  assert.match(optAfter, /renderDistance:10/);

  // 3. Re-previewing already-installed Sodium must NOT produce a bogus "暂无适配版本" note
  const recheck = await service.previewPackBuilder({ mode: 'modify', prompt: '增加钠', useAi: false });
  assert.ok(!recheck.skippedNotes.some((note) => note.includes('暂无适配')));

  // 4. Isolated pack create auto-resolves required dependencies (create-fabric -> fabric-api)
  const createJob = await service.applyPackBuilder({
    mode: 'create',
    packName: 'DepResolvedPack',
    addItems: [{ projectId: 'Xbc0uyRg', versionId: 'v-create', title: 'Create Fabric', kind: 'mod' }],
  });
  const createDone = await service.waitForJob(createJob.id);
  assert.equal(createDone.status, 'done');
  assert.equal(existsSync(join(gameDir, 'versions', 'DepResolvedPack', 'mods', 'create-fabric-6.0.0.jar')), true);
  assert.equal(existsSync(join(gameDir, 'versions', 'DepResolvedPack', 'mods', 'fabric-api-0.105.0.jar')), true);
});

test('v2.1: localization splits max-tokens batches, retries, and reports real completion', async (t) => {
  const { modrinth, fetchImpl } = makeStudioCatalogFixtures();
  let attempts = 0;
  const fakeAi = {
    isAvailable: () => true,
    async complete({ prompt }) {
      attempts += 1;
      const input = JSON.parse(prompt);
      if (Object.keys(input).length > 15) throw new Error('模型没有返回正文（结束原因：max-tokens）。');
      return JSON.stringify(Object.fromEntries(Object.entries(input).map(([index, text]) => [index, `译:${text}`])));
    },
  };
  const { gameDir, service } = await makeService(t, {
    modrinth,
    fetchImpl,
    serviceOptions: { ai: fakeAi },
  });
  const versionDir = join(gameDir, 'versions', '1.21.1-fabric');
  const lang = {};
  for (let i = 0; i < 30; i += 1) lang[`item.moda.thing_${i}`] = `Arcane Crystal Tier ${i}`;
  await writeFile(join(versionDir, 'mods', 'moda.jar'), makeZip({
    'fabric.mod.json': JSON.stringify({ schemaVersion: 1, id: 'moda', version: '1.0.0' }),
    'assets/moda/lang/en_us.json': JSON.stringify(lang),
  }));
  await writeFile(join(versionDir, 'options.txt'), 'lang:en_us\nresourcePacks:["vanilla"]\n');

  const before = await service.estimateLocalizationTokens({ includeLayer2: false, includeLayer3: false });
  assert.equal(before.missingKeys, 30);
  assert.ok(before.tokenEstimate.batches >= 2);
  const job = await service.applyLocalizationPack({ useAi: true, includeLayer2: false, includeLayer3: false });
  const done = await service.waitForJob(job.id);
  assert.equal(done.status, 'done');
  assert.equal(done.result.complete, true);
  assert.equal(done.result.untranslatedCount, 0);
  assert.equal(done.result.layer1TranslatedKeys, 30);
  assert.ok(done.result.aiBatchesRun >= 3);
  assert.ok(done.result.batchErrors.length >= 1);
  assert.ok(attempts >= 4);

  const zipBuf = await readFile(done.result.packPath);
  const entries = listZipEntries(zipBuf);
  const zh = JSON.parse(readZipEntry(zipBuf, entries.find((entry) => entry.name === 'assets/moda/lang/zh_cn.json')).toString('utf8'));
  assert.equal(zh['item.moda.thing_0'], '译:Arcane Crystal Tier 0');
  assert.equal(Object.keys(zh).length, 30);

  const after = await service.estimateLocalizationTokens({ includeLayer2: false, includeLayer3: false });
  assert.equal(after.missingKeys, 0);
  assert.equal(after.optimization.uniqueToTranslate, 0);
});

test('v2.1: localization rescan counts existing hardcoded dictionary and preserves it across incremental runs', async (t) => {
  let attempts = 0;
  const fakeAi = {
    isAvailable: () => true,
    async complete({ prompt }) {
      attempts += 1;
      const input = JSON.parse(prompt);
      return JSON.stringify(Object.fromEntries(Object.entries(input).map(([index, text]) => [index, `译:${text}`])));
    },
  };
  const { gameDir, service } = await makeService(t, { serviceOptions: { ai: fakeAi } });
  const versionDir = join(gameDir, 'versions', '1.21.1-fabric');
  const modA = makeZip({
    'fabric.mod.json': JSON.stringify({ schemaVersion: 1, id: 'mod_a', version: '1.0.0' }),
    'com/example/client/ArcaneGuiScreen.class': makeFakeClassWithUtf8(['Open Arcane Crafting']),
    'assets/mod_a/lang/en_us.json': JSON.stringify({ 'item.mod_a.altar': 'Arcane Altar' }),
  });
  await writeFile(join(versionDir, 'mods', 'mod-a.jar'), modA);
  await writeFile(join(versionDir, 'options.txt'), 'lang:en_us\n');

  const before = await service.estimateLocalizationTokens({ includeLayer2: false, includeLayer3: true });
  assert.equal(before.layer3Detected.hardcodedStrings, 1);
  const firstJob = await service.applyLocalizationPack({
    useAi: true,
    includeLayer2: false,
    includeLayer3: true,
    autoEnablePack: false,
  });
  const firstDone = await service.waitForJob(firstJob.id);
  assert.equal(firstDone.status, 'done');
  assert.equal(firstDone.result.layer3HardcodedEntries, 1);

  const rescan = await service.estimateLocalizationTokens({ includeLayer2: false, includeLayer3: true });
  assert.equal(rescan.layer3Detected.hardcodedStrings, 0);
  assert.ok(rescan.layer3Detected.coveredHardcodedStrings >= 1);
  assert.equal(rescan.optimization.uniqueToTranslate, 0);
  assert.equal(rescan.optimization.totalCandidates, 0);

  await writeFile(join(versionDir, 'mods', 'mod-b.jar'), makeZip({
    'fabric.mod.json': JSON.stringify({ schemaVersion: 1, id: 'mod_b', version: '1.0.0' }),
    'com/example/client/AnotherGuiScreen.class': makeFakeClassWithUtf8(['Another Arcane Panel']),
    'assets/mod_b/lang/en_us.json': JSON.stringify({ 'item.mod_b.ingot': 'Mystic Ingot' }),
  }));
  const incremental = await service.estimateLocalizationTokens({ includeLayer2: false, includeLayer3: true });
  assert.equal(incremental.layer3Detected.hardcodedStrings, 1);
  const secondJob = await service.applyLocalizationPack({
    useAi: true,
    includeLayer2: false,
    includeLayer3: true,
    autoEnablePack: false,
  });
  const secondDone = await service.waitForJob(secondJob.id);
  assert.equal(secondDone.status, 'done');
  assert.equal(secondDone.result.untranslatedCount, 0);
  assert.equal(secondDone.result.layer3HardcodedEntries, 1);

  const zipBuf = await readFile(secondDone.result.packPath);
  const entries = listZipEntries(zipBuf);
  const dict = JSON.parse(readZipEntry(zipBuf, entries.find((entry) => entry.name === 'dsh-hardcoded-dictionary.json')).toString('utf8'));
  assert.equal(Object.keys(dict).length, 2);
  assert.equal(dict['Open Arcane Crafting'], '译:Open Arcane Crafting');
  assert.equal(dict['Another Arcane Panel'], '译:Another Arcane Panel');
  assert.ok(attempts >= 2);

  const finalScan = await service.estimateLocalizationTokens({ includeLayer2: false, includeLayer3: true });
  assert.equal(finalScan.layer3Detected.hardcodedStrings, 0);
  assert.equal(finalScan.layer3Detected.coveredHardcodedStrings, 2);
  assert.equal(finalScan.optimization.uniqueToTranslate, 0);
});

test('v2.1: localization does not report AI-kept proper nouns as missing after packing', async (t) => {
  const fakeAi = {
    isAvailable: () => true,
    async complete({ prompt }) {
      return prompt;
    },
  };
  const { gameDir, service } = await makeService(t, { serviceOptions: { ai: fakeAi } });
  const versionDir = join(gameDir, 'versions', '1.21.1-fabric');
  await writeFile(join(versionDir, 'mods', 'mod-names.jar'), makeZip({
    'fabric.mod.json': JSON.stringify({ schemaVersion: 1, id: 'mod_names', version: '1.0.0' }),
    'assets/mod_names/lang/en_us.json': JSON.stringify({ 'item.mod_names.minecraft': 'Minecraft' }),
  }));
  await writeFile(join(versionDir, 'options.txt'), 'lang:en_us\n');
  const before = await service.estimateLocalizationTokens({ includeLayer2: false });
  assert.equal(before.missingKeys, 1);
  const job = await service.applyLocalizationPack({ useAi: true, includeLayer2: false, autoEnablePack: false });
  const done = await service.waitForJob(job.id);
  assert.equal(done.status, 'done');
  assert.equal(done.result.complete, true);
  const after = await service.estimateLocalizationTokens({ includeLayer2: false });
  assert.equal(after.missingKeys, 0);
  assert.equal(after.optimization.totalCandidates, 0);
});
