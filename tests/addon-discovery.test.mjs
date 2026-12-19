import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { FakeModrinth, makeFakeFetch, makeJar, makeProject, makeService, makeVersion, makeZip } from './helpers.mjs';
import { createMinecraftTool } from '../lib/tool.js';

function buildAddonCatalog() {
  const base = makeProject({ id: 'BASEJJC1', slug: 'jujutsucraft', title: 'Jujutsu Craft', projectType: 'mod' });
  const addonBytes = makeJar('jujutsu-expansion');
  const depBytes = makeJar('jujutsu-core');
  const addon = makeProject({ id: 'ADDONJJ1', slug: 'jujutsu-expansion', title: 'Jujutsu Expansion', projectType: 'mod', iconUrl: 'https://cdn.modrinth.com/data/ADDONJJ1/icon.png' });
  addon.description = 'Adds new cursed techniques, bosses and a questline to Jujutsu Craft.';
  addon.body = 'This addon adds 12 new cursed techniques, 4 bosses and a questline. It requires Jujutsu Core. Works on Minecraft 1.21.1 Fabric.';
  const dep = makeProject({ id: 'DEPCORE1', slug: 'jujutsu-core', title: 'Jujutsu Core', projectType: 'mod' });
  const incompatible = makeProject({ id: 'ADDNFORGE', slug: 'jujutsu-forge-only', title: 'Jujutsu Forge Addon', projectType: 'mod' });
  const installedAddon = makeProject({ id: 'ADDEXIST', slug: 'jujutsu-installed', title: 'Jujutsu Installed Addon', projectType: 'mod' });
  const otherSeries = makeProject({ id: 'MISMATCH1', slug: 'cursed-fate-addon', title: 'Cursed Fate Addon', projectType: 'mod' });
  otherSeries.description = 'Addon for the Cursed Fate Jujutsu Kaisen mod, not for Jujutsu Craft.';

  const baseVersion = makeVersion(base, 'v-base', {
    versionNumber: '1.0.0',
    loaders: ['fabric'],
    gameVersions: ['1.21.1'],
    file: { filename: 'jujutsucraft-1.0.0.jar', url: 'https://cdn.modrinth.com/data/BASEJJC1/base.jar', bytes: makeJar('base') },
  });
  const depVersion = makeVersion(dep, 'v-dep', {
    versionNumber: '2.0.0',
    loaders: ['fabric'],
    gameVersions: ['1.21.1'],
    file: { filename: 'jujutsu-core-2.0.0.jar', url: 'https://cdn.modrinth.com/data/DEPCORE1/core.jar', bytes: depBytes },
  });
  const addonVersion = makeVersion(addon, 'v-addon', {
    versionNumber: '3.2.0',
    loaders: ['fabric'],
    gameVersions: ['1.21.1'],
    file: { filename: 'jujutsu-expansion-3.2.0.jar', url: 'https://cdn.modrinth.com/data/ADDONJJ1/expansion.jar', bytes: addonBytes },
    dependencies: [{ project_id: 'DEPCORE1', dependency_type: 'required' }],
  });
  const incompatibleVersion = makeVersion(incompatible, 'v-forge', {
    versionNumber: '1.0.0',
    loaders: ['forge'],
    gameVersions: ['1.21.1'],
    file: { filename: 'jujutsu-forge-only-1.0.0.jar', url: 'https://cdn.modrinth.com/data/ADDNFORGE/forge.jar', bytes: makeJar('forge-addon') },
  });
  const existingVersion = makeVersion(installedAddon, 'v-existing', {
    versionNumber: '1.0.0',
    loaders: ['fabric'],
    gameVersions: ['1.21.1'],
    file: { filename: 'jujutsu-installed-1.0.0.jar', url: 'https://cdn.modrinth.com/data/ADDEXIST/existing.jar', bytes: makeJar('existing-addon') },
  });
  const otherSeriesVersion = makeVersion(otherSeries, 'v-otherseries', {
    versionNumber: '1.0.0',
    loaders: ['fabric'],
    gameVersions: ['1.21.1'],
    file: { filename: 'cursed-fate-addon-1.0.0.jar', url: 'https://cdn.modrinth.com/data/MISMATCH1/cursed-fate-addon.jar', bytes: makeJar('cursed-fate-addon') },
  });

  const hits = [base, addon, dep, incompatible, installedAddon, otherSeries].map((project) => ({
    project_id: project.id,
    id: project.id,
    slug: project.slug,
    title: project.title,
    description: project.description,
    author: 'TestAuthor',
    project_type: 'mod',
    categories: ['fabric'],
    downloads: project.id === 'ADDONJJ1' ? 999999 : 1234,
    follows: 77,
    icon_url: project.icon_url,
    source: 'modrinth',
    sourceLabel: 'Modrinth',
  }));

  class AddonFakeModrinth extends FakeModrinth {
    constructor() {
      super({ projects: [base, addon, dep, incompatible, installedAddon, otherSeries], versions: [baseVersion, depVersion, addonVersion, incompatibleVersion, existingVersion, otherSeriesVersion], hits });
      this.queries = [];
    }

    async search(params = {}) {
      const q = String(params.query ?? '').toLowerCase();
      this.queries.push(q);
      if (!q.includes('jujutsu') && !q.includes('咒术')) return { hits: [], total_hits: 0 };
      return { hits: this.hits, total_hits: this.hits.length };
    }
  }

  const modrinth = new AddonFakeModrinth();
  const { fetchImpl } = makeFakeFetch({
    'https://cdn.modrinth.com/data/ADDONJJ1/expansion.jar': { bytes: addonBytes },
    'https://cdn.modrinth.com/data/DEPCORE1/core.jar': { bytes: depBytes },
  });
  return { modrinth, fetchImpl, addon, dep };
}

test('AI addon search: plans addon queries, filters installed/incompatible, summarizes real content and installs selected with dependencies', async (t) => {
  const { modrinth, fetchImpl } = buildAddonCatalog();
  const prompts = [];
  const fakeAi = {
    isAvailable: () => true,
    async complete({ system, prompt }) {
      prompts.push({ system, prompt });
      if (prompts.length === 1) {
        assert.match(system, /附属/);
        return JSON.stringify({
          baseModName: 'Jujutsu Craft',
          baseModSlug: 'jujutsucraft',
          summaryZh: '用户想扩展已安装的咒术回战模组。',
          searchQueries: ['jujutsu craft addon', 'jujutsu kaisen addon'],
        });
      }
      const input = JSON.parse(prompt);
      assert.ok(input.candidates.some((item) => item.id === 'ADDONJJ1'));
      assert.ok(!input.candidates.some((item) => item.id === 'ADDNFORGE'), 'incompatible loader must be filtered');
      assert.ok(!input.candidates.some((item) => item.id === 'ADDEXIST'), 'already installed addon must be filtered');
      assert.ok(!input.candidates.some((item) => item.id === 'BASEJJC1'), 'base mod itself must not be listed as an addon');
      const candidate = input.candidates.find((item) => item.id === 'ADDONJJ1');
      assert.match(candidate.body, /12 new cursed techniques/);
      assert.deepEqual(candidate.requiredDependencies, ['Jujutsu Core']);
      return JSON.stringify({
        items: [
          {
            id: 'ADDONJJ1',
            matchesBaseMod: true,
            summaryZh: '为咒术回战增加新术式与首领的附属扩展。',
            highlightsZh: ['12 种新术式', '4 个新首领', '新增任务线'],
            compatibilityNoteZh: '适配 1.21.1 Fabric，需要 Jujutsu Core。',
          },
          {
            id: 'MISMATCH1',
            matchesBaseMod: false,
            summaryZh: 'Cursed Fate 的附属，不是 Jujutsu Craft 的附属。',
            highlightsZh: ['属于另一个 Jujutsu Kaisen 模组'],
            compatibilityNoteZh: '它依赖的是 Cursed Fate 而非 Jujutsu Craft。',
          },
        ],
      });
    },
  };

  const { gameDir, service } = await makeService(t, { modrinth, fetchImpl, serviceOptions: { ai: fakeAi } });
  const versionDir = join(gameDir, 'versions', '1.21.1-fabric');
  // Installed base mod + already-installed addon (untracked jars on disk).
  await writeFile(join(versionDir, 'mods', 'jujutsucraft-1.0.0.jar'), makeZip({
    'fabric.mod.json': JSON.stringify({ schemaVersion: 1, id: 'jujutsucraft', name: 'Jujutsu Craft', version: '1.0.0' }),
  }));
  await writeFile(join(versionDir, 'mods', 'jujutsu-installed-1.0.0.jar'), makeZip({
    'fabric.mod.json': JSON.stringify({ schemaVersion: 1, id: 'jujutsuinstalled', name: 'Jujutsu Installed Addon', version: '1.0.0' }),
  }));

  const result = await service.searchAddons({ query: '给当前整合包找咒术回战的附属模组' });
  assert.equal(prompts.length, 2);
  assert.equal(result.aiUsed, true);
  assert.ok(result.searchId);
  assert.equal(result.baseMod.name, 'Jujutsu Craft');
  assert.equal(result.baseMod.slug, 'jujutsucraft');
  assert.deepEqual(result.searchQueries, ['jujutsu craft addon', 'jujutsu kaisen addon']);
  assert.equal(result.addons.length, 1);
  assert.equal(result.total, 1);
  assert.equal(result.excludedMismatches.length, 1);
  assert.equal(result.excludedMismatches[0].id, 'MISMATCH1');
  assert.match(result.excludedMismatches[0].reasonZh, /Cursed Fate/);
  const found = result.addons[0];
  assert.equal(found.id, 'ADDONJJ1');
  assert.equal(found.title, 'Jujutsu Expansion');
  assert.equal(found.compatible, true);
  assert.equal(found.versionId, 'v-addon');
  assert.equal(found.versionNumber, '3.2.0');
  assert.equal(found.fileName, 'jujutsu-expansion-3.2.0.jar');
  assert.equal(found.summaryZh, '为咒术回战增加新术式与首领的附属扩展。');
  assert.deepEqual(found.highlightsZh, ['12 种新术式', '4 个新首领', '新增任务线']);
  assert.match(found.compatibilityNoteZh, /Jujutsu Core/);
  assert.equal(found.requires[0].title, 'Jujutsu Core');
  assert.equal(found.body, undefined, 'internal body text must not leak to the UI payload');
  assert.ok(result.tokenEstimate.totalTokens > 0);
  assert.ok(modrinth.queries.includes('jujutsu craft addon'));

  const tool = createMinecraftTool(service);
  assert.ok(tool.parameters.properties.action.enum.includes('search_addons'));
  assert.ok(tool.parameters.properties.action.enum.includes('install_addons'));

  const started = await service.installAddons({ searchId: result.searchId, projectIds: ['ADDONJJ1'] });
  const done = await service.waitForJob(started.id);
  assert.equal(done.status, 'done');
  assert.ok(done.result.snapshot?.id, 'install must create a snapshot');
  assert.ok(done.result.failures.length === 0);
  assert.equal(existsSync(join(versionDir, 'mods', 'jujutsu-expansion-3.2.0.jar')), true);
  assert.equal(existsSync(join(versionDir, 'mods', 'jujutsu-core-2.0.0.jar')), true, 'required dependency should be installed automatically');

  await assert.rejects(() => service.installAddons({ searchId: result.searchId, projectIds: ['ADDONJJ1'] }), (error) => error.code === 'ADDON_SEARCH_EXPIRED');
  await assert.rejects(() => service.installAddons({ searchId: result.searchId, projectIds: [] }), (error) => ['ADDON_SEARCH_EXPIRED', 'INVALID_REQUEST'].includes(error.code));
});

test('AI addon search: requires AI and rejects empty query; model planning fallback still returns facts', async (t) => {
  const { service: noAiService } = await makeService(t);
  await assert.rejects(() => noAiService.searchAddons({ query: 'jujutsu addons' }), (error) => error.code === 'AI_UNAVAILABLE');

  const { modrinth, fetchImpl } = buildAddonCatalog();
  let calls = 0;
  const fallbackAi = {
    isAvailable: () => true,
    async complete({ prompt }) {
      calls += 1;
      if (calls === 1) return 'not json at all';
      const input = JSON.parse(prompt);
      return JSON.stringify({ items: input.candidates.map((item) => ({ id: item.id, summaryZh: '原样简介不可用时的兜底', highlightsZh: [], compatibilityNoteZh: '' })) });
    },
  };
  const { service } = await makeService(t, { modrinth, fetchImpl, serviceOptions: { ai: fallbackAi } });
  await assert.rejects(() => service.searchAddons({ query: '   ' }), (error) => error.code === 'INVALID_REQUEST');
  const result = await service.searchAddons({ query: 'jujutsu craft addon' });
  assert.ok(result.planError, 'planning failure is surfaced');
  assert.ok(result.addons.some((item) => item.id === 'ADDONJJ1'));
  assert.equal(result.addons[0].summaryZh, '原样简介不可用时的兜底');
});

test('related addons: persistent cache per instance, refresh and live filtering after install', async (t) => {
  const { modrinth, fetchImpl } = buildAddonCatalog();
  let aiCalls = 0;
  const fakeAi = {
    isAvailable: () => true,
    async complete({ system, prompt }) {
      aiCalls += 1;
      if (system.includes('附属模组（addon')) {
        return JSON.stringify({
          baseModName: 'Wrong Name',
          baseModSlug: 'wrong-slug',
          summaryZh: '围绕 Jujutsu Craft 找附属。',
          searchQueries: ['jujutsu craft addon'],
        });
      }
      const input = JSON.parse(prompt);
      return JSON.stringify({
        items: input.candidates.map((item) => ({
          id: item.id,
          matchesBaseMod: true,
          summaryZh: `${item.title} 的中文解读`,
          highlightsZh: [`${item.title} 新内容`],
          compatibilityNoteZh: '适配当前实例。',
        })),
      });
    },
  };
  const { gameDir, service } = await makeService(t, { modrinth, fetchImpl, serviceOptions: { ai: fakeAi } });
  const versionDir = join(gameDir, 'versions', '1.21.1-fabric');
  await writeFile(join(versionDir, 'mods', 'jujutsucraft-1.0.0.jar'), makeZip({
    'fabric.mod.json': JSON.stringify({ schemaVersion: 1, id: 'jujutsucraft', name: 'Jujutsu Craft', version: '1.0.0' }),
  }));

  const first = await service.relatedAddons('BASEJJC1');
  assert.equal(first.cached, false);
  assert.equal(first.baseMod.name, 'Jujutsu Craft', 'baseHint must override model name');
  assert.equal(first.baseMod.slug, 'jujutsucraft');
  assert.ok(first.addons.some((item) => item.id === 'ADDONJJ1'));
  assert.ok(!first.addons.some((item) => item.id === 'BASEJJC1'), 'base mod must never appear as addon');
  assert.ok(first.generatedAt);
  const callsAfterFirst = aiCalls;
  assert.equal(callsAfterFirst, 2);

  const second = await service.relatedAddons('BASEJJC1');
  assert.equal(second.cached, true);
  assert.equal(aiCalls, callsAfterFirst, 'cached related addons must not call AI');
  assert.equal(second.generatedAt, first.generatedAt);
  assert.ok(second.searchId && second.searchId !== first.searchId);

  const started = await service.installAddons({ searchId: second.searchId, projectIds: ['ADDONJJ1'] });
  const done = await service.waitForJob(started.id);
  assert.equal(done.status, 'done');
  assert.equal(done.result.failures.length, 0);
  assert.equal(existsSync(join(versionDir, 'mods', 'jujutsu-expansion-3.2.0.jar')), true);

  const afterInstall = await service.relatedAddons('BASEJJC1');
  assert.equal(afterInstall.cached, true);
  assert.ok(!afterInstall.addons.some((item) => item.id === 'ADDONJJ1'), 'installed addon must be hidden from cached related list');
  assert.ok(afterInstall.addons.length >= 1);
  assert.equal(aiCalls, callsAfterFirst, 'live filtering must not require regeneration');

  const refreshed = await service.relatedAddons('BASEJJC1', { refresh: true });
  assert.equal(refreshed.cached, false);
  assert.equal(aiCalls, callsAfterFirst + 2);
  assert.ok(!refreshed.addons.some((item) => item.id === 'ADDONJJ1'), 'regenerated list also excludes installed addon');
});
