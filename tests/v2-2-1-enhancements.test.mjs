import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { PclBoxService } from '../lib/service.js';
import { listZipEntries } from '../lib/zip.js';
import {
  FakeModrinth,
  makeFakeFetch,
  makeProject,
  makeService,
  makeVersion,
  makeZip,
} from './helpers.mjs';

function makeFabricJar(modJson, extraEntries = []) {
  return makeZip([
    { name: 'fabric.mod.json', data: JSON.stringify(modJson) },
    ...extraEntries,
  ]);
}

async function readJson(file) {
  return JSON.parse(await readFile(file, 'utf8'));
}

test('DSH 0.4.0-rc.1 compatibility: package engines accept the running prerelease and the version picker ships search/filter/badges', async () => {
  const packageJson = await readJson(new URL('../package.json', import.meta.url));
  assert.equal(packageJson.engines.dsh, '^0.4.0-rc.1');
  const constants = await readFile(new URL('../lib/constants.js', import.meta.url), 'utf8');
  assert.equal(constants.match(/APP_VERSION = '([^']+)'/u)?.[1], packageJson.version);

  const i18n = await readFile(new URL('../src/i18n.js', import.meta.url), 'utf8');
  const dialogs = await readFile(new URL('../src/dialogs.jsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/client.css', import.meta.url), 'utf8');
  for (const key of [
    'detail.versionSearchPlaceholder',
    'detail.clearVersionSearch',
    'detail.compatibleOnly',
    'detail.versionCount',
    'detail.recommendedVersion',
    'detail.installedVersion',
    'detail.noMatchingVersions',
    'detail.resetVersionFilter',
  ]) {
    const occurrences = i18n.split(`'${key}'`).length - 1;
    assert.equal(occurrences, 2, `${key} must exist in both zh and en dictionaries`);
  }
  assert.match(dialogs, /versionCompatibleOnly/u);
  assert.match(dialogs, /detail\.versionSearchPlaceholder/u);
  assert.match(dialogs, /detail\.recommendedVersion/u);
  assert.match(dialogs, /detail\.installedVersion/u);
  assert.match(css, /@keyframes pcl-versionRowIn/u);
  assert.match(css, /\.pcl-versionRow \{[\s\S]*?prefers-reduced-motion/u);
});

function makeGlossaryAi(terms) {
  const state = { glossaryCalls: 0, batchCalls: 0 };
  const ai = {
    isAvailable: () => true,
    async complete({ prompt }) {
      const parsed = JSON.parse(prompt);
      if (parsed.mods && parsed.terms) {
        state.glossaryCalls += 1;
        return JSON.stringify(Object.fromEntries(terms.map((term, index) => [term, `术语${index}`])));
      }
      state.batchCalls += 1;
      const out = {};
      for (const [index, value] of Object.entries(parsed)) out[index] = `译:${value}`;
      return JSON.stringify(out);
    },
  };
  return { ai, state };
}

const GLOSSARY_TERMS = [
  'Cursed Energy',
  'Domain Expansion',
  'Shadow Blade',
  'Arcane Altar',
  'Starlight Ring',
  'Crystal Core',
  'Mana Vein',
  'Rune Forge',
];

test('Performance and localization: JAR scan cache, persistent glossary reuse and Patchouli book localization', async (t) => {
  const { gameDir, service } = await makeService(t, {});
  const versionDir = join(gameDir, 'versions', '1.21.1-fabric');
  const langA = {};
  for (let i = 0; i < 30; i += 1) langA[`item.moda.key_${i}`] = `${GLOSSARY_TERMS[i % GLOSSARY_TERMS.length]} ${i}`;
  await writeFile(join(versionDir, 'mods', 'moda.jar'), makeFabricJar(
    { id: 'moda', name: 'Mod A', version: '1.0.0' },
    [{ name: 'assets/moda/lang/en_us.json', data: JSON.stringify(langA) }],
  ));

  const { ai: fakeAi, state: aiState } = makeGlossaryAi(GLOSSARY_TERMS);
  service.ai = fakeAi;

  // 1) Second scan of an unchanged JAR is served from the in-process cache.
  const scan1 = await service.estimateLocalizationTokens({ includeLayer2: true });
  assert.equal(scan1.scannedMods, 1);
  assert.equal(scan1.optimization.jarCacheHits, 0);
  assert.equal(scan1.optimization.jarCacheMisses, 1);
  const scan2 = await service.estimateLocalizationTokens({ includeLayer2: true });
  assert.equal(scan2.optimization.jarCacheHits, 1);
  assert.equal(scan2.optimization.jarCacheMisses, 0);
  assert.equal(scan2.missingKeys, 30);

  // 2) First apply builds the domain glossary with the LLM and persists it.
  const job1 = await service.applyLocalizationPack({ useAi: true, includeLayer2: true, autoEnablePack: true });
  const done1 = await service.waitForJob(job1.id);
  assert.equal(done1.status, 'done', done1.error?.message);
  assert.equal(aiState.glossaryCalls, 1);
  assert.equal(done1.result.domainGlossaryCount, GLOSSARY_TERMS.length);
  assert.equal(done1.result.domainGlossaryReused, 0);
  const storedGlossary = await readJson(join(service.dataDir, 'localize-glossary.json'));
  assert.equal(storedGlossary.terms['Cursed Energy'], '术语0');

  // 3) Rewriting a JAR invalidates only that cache entry.
  await writeFile(join(versionDir, 'mods', 'moda.jar'), makeFabricJar(
    { id: 'moda', name: 'Mod A', version: '1.0.1' },
    [{ name: 'assets/moda/lang/en_us.json', data: JSON.stringify(langA) }],
  ));
  const scan3 = await service.estimateLocalizationTokens({ includeLayer2: true });
  assert.equal(scan3.optimization.jarCacheHits, 0);
  assert.equal(scan3.optimization.jarCacheMisses, 1);

  // 4) Add a second mod (all strings reuse stored glossary terms) plus Patchouli books.
  const langB = {};
  for (let i = 0; i < 30; i += 1) langB[`item.modb.key_${i}`] = `${GLOSSARY_TERMS[i % GLOSSARY_TERMS.length]} Relic ${i}`;
  await writeFile(join(versionDir, 'mods', 'modb.jar'), makeFabricJar(
    { id: 'modb', name: 'Mod B', version: '1.0.0' },
    [{ name: 'assets/modb/lang/en_us.json', data: JSON.stringify(langB) }],
  ));
  const patchouliRoot = join(versionDir, 'patchouli_books', 'guide');
  await mkdir(join(patchouliRoot, 'en_us', 'entries'), { recursive: true });
  await mkdir(join(patchouliRoot, 'en_us', 'categories'), { recursive: true });
  await mkdir(join(patchouliRoot, 'zh_cn', 'entries'), { recursive: true });
  await writeFile(join(patchouliRoot, 'en_us', 'entries', 'intro.json'), JSON.stringify({
    name: 'Arcane Altar Guide',
    icon: 'minecraft:book',
    pages: [
      { type: 'patchouli:text', text: 'Welcome to the Arcane Altar' },
      { type: 'patchouli:crafting', recipe: 'minecraft:book', text: 'Shadow Blade' },
    ],
  }));
  await writeFile(join(patchouliRoot, 'en_us', 'categories', 'test.json'), JSON.stringify({
    name: 'Domain Expansion',
    icon: 'minecraft:book',
  }));
  await writeFile(join(patchouliRoot, 'en_us', 'entries', 'keep.json'), JSON.stringify({ name: 'Shadow Blade' }));
  await writeFile(join(patchouliRoot, 'zh_cn', 'entries', 'keep.json'), JSON.stringify({ name: '已有中文，不得覆盖' }));

  const estimate = await service.estimateLocalizationTokens({ includeLayer2: true });
  assert.equal(estimate.layer2Detected.patchouliBooks, true);
  assert.equal(estimate.layer2Detected.patchouliFiles, 4);
  assert.equal(estimate.layer2Detected.patchouliFilesToWrite, 2);
  assert.equal(estimate.layer2Detected.patchouliStrings, 4);

  const job2 = await service.applyLocalizationPack({ useAi: true, includeLayer2: true, autoEnablePack: true });
  const done2 = await service.waitForJob(job2.id);
  assert.equal(done2.status, 'done', done2.error?.message);
  // Stored glossary covers every new string: no second glossary LLM call.
  assert.equal(aiState.glossaryCalls, 1);
  assert.equal(done2.result.domainGlossaryReused, GLOSSARY_TERMS.length);
  assert.equal(done2.result.layer2PatchouliFiles, 2);
  assert.equal(done2.result.layer2PatchouliStrings, 4);

  const introZh = await readJson(join(patchouliRoot, 'zh_cn', 'entries', 'intro.json'));
  assert.equal(introZh.name, '译:Arcane Altar Guide');
  assert.equal(introZh.icon, 'minecraft:book');
  assert.equal(introZh.pages[0].type, 'patchouli:text');
  assert.equal(introZh.pages[0].text, '译:Welcome to the Arcane Altar');
  assert.equal(introZh.pages[1].recipe, 'minecraft:book');
  assert.equal(introZh.pages[1].text, '译:Shadow Blade');
  const categoryZh = await readJson(join(patchouliRoot, 'zh_cn', 'categories', 'test.json'));
  assert.equal(categoryZh.name, '译:Domain Expansion');
  assert.equal(categoryZh.icon, 'minecraft:book');
  // Existing translation is preserved, and its source entry is not translated again.
  const kept = await readJson(join(patchouliRoot, 'zh_cn', 'entries', 'keep.json'));
  assert.equal(kept.name, '已有中文，不得覆盖');

  const manifest = listZipEntries(await readFile(done2.result.packPath)).find((entry) => entry.name === 'dsh-localize-manifest.json');
  assert.ok(manifest, 'manifest entry must exist');
});

test('Modpack adaptation: a pack for another loader/game version reuses a matching installed profile without switching the current instance', async (t) => {
  const pack = makeProject({ id: 'forgepack', slug: 'forge-pack', title: 'Forge Pack', projectType: 'modpack' });
  const manifest = {
    formatVersion: 1,
    game: 'minecraft',
    name: 'Forge Pack',
    versionId: '1.0.0',
    dependencies: { minecraft: '1.20.1', forge: '47.2.0' },
    files: [],
  };
  const mrpack = makeZip([
    { name: 'modrinth.index.json', data: Buffer.from(JSON.stringify(manifest)) },
    { name: 'overrides/config/forge-pack.txt', data: 'forge override' },
  ]);
  const mrpackUrl = 'https://cdn.modrinth.com/data/forgepack/forge-pack.mrpack';
  const packVersion = makeVersion(pack, 'forge-v1', {
    versionNumber: '1.0.0',
    loaders: ['forge'],
    gameVersions: ['1.20.1'],
    file: { filename: 'forge-pack.mrpack', url: mrpackUrl, bytes: mrpack },
  });
  const { service, gameDir } = await makeService(t, {
    modrinth: new FakeModrinth({ projects: [pack], versions: [packVersion] }),
    fetchImpl: makeFakeFetch({ [mrpackUrl]: { bytes: mrpack } }).fetchImpl,
  });

  // Add an installed Forge 1.20.1 instance beside the currently selected Fabric 1.21.1 one.
  const forgeDir = join(gameDir, 'versions', '1.20.1-forge');
  await mkdir(join(forgeDir, 'mods'), { recursive: true });
  await writeFile(join(forgeDir, '1.20.1-forge.json'), JSON.stringify({
    id: '1.20.1-forge',
    inheritsFrom: '1.20.1',
    type: 'release',
    releaseTime: '2023-06-12T13:25:51+00:00',
    mainClass: 'cpw.mods.bootstraplauncher.BootstrapLauncher',
    arguments: { game: ['--forge-test'] },
    libraries: [{ name: 'net.minecraftforge:forge:1.20.1-47.2.0' }],
  }, null, 2));

  const detail = await service.getProjectDetail('forgepack');
  assert.equal(detail.suggestedVersionId, 'forge-v1');
  const forgeVersion = detail.versions.find((version) => version.id === 'forge-v1');
  assert.equal(forgeVersion.compatible, false);
  assert.equal(forgeVersion.adaptable, true);
  assert.equal(forgeVersion.adaptableInstance.versionId, '1.20.1-forge');
  assert.equal(detail.adaptableCount, 1);

  const plan = await service.previewInstall({ projectId: 'forgepack', kind: 'modpack' });
  assert.equal(plan.isPack, true);
  assert.equal(plan.packAdaptation?.adapterVersionId, '1.20.1-forge');
  assert.equal(plan.packAdaptation?.adapterLoader, 'forge');
  assert.equal(plan.nodes[0].packProfileFrom, '1.20.1-forge');
  assert.ok(plan.warnings.some((warning) => warning.code === 'PACK_ADAPTED'));
  // The user's selected instance is untouched.
  const before = await service.getBootstrap();
  assert.equal(before.target.versionId, '1.21.1-fabric');

  const job = await service.waitForJob((await service.install({ projectId: 'forgepack', kind: 'modpack' })).id);
  assert.equal(job.status, 'done', job.error?.message);
  const packDir = join(gameDir, 'versions', plan.nodes[0].packId);
  const clonedProfile = await readJson(join(packDir, `${plan.nodes[0].packId}.json`));
  assert.equal(clonedProfile.inheritsFrom, '1.20.1');
  assert.match(clonedProfile.mainClass, /BootstrapLauncher/u);
  assert.ok(clonedProfile.libraries.some((library) => library.name.includes('net.minecraftforge:forge')));
  const packMeta = await readJson(join(packDir, '.dsh-pclbox', 'pack.json'));
  assert.equal(packMeta.profileFrom, '1.20.1-forge');
  assert.equal(packMeta.loader, 'forge');
  assert.equal(await readFile(join(packDir, 'config', 'forge-pack.txt'), 'utf8'), 'forge override');
  const after = await service.getBootstrap();
  assert.equal(after.target.versionId, '1.21.1-fabric');
});
