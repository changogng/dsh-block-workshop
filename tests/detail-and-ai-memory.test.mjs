import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Catalog, CurseForgeSource } from '../lib/catalog.js';
import { normalizeProject } from '../lib/modrinth.js';
import { PclBoxService } from '../lib/service.js';
import { FakeModrinth, makeJar, makeProject, makeService, makeVersion, makeZip } from './helpers.mjs';
import { applySourceMatches, previewSourceMatches } from '../lib/source-match.js';

function jsonResponse(data, extra = {}) {
  return new Response(JSON.stringify({ data, ...extra }), { status: 200, headers: { 'content-type': 'application/json' } });
}

function makeCurseForgeFetch(record = []) {
  const fetchImpl = async (input) => {
    const url = new URL(typeof input === 'string' ? input : input.url ?? input.toString());
    record.push(url.toString());
    if (url.pathname.endsWith('/mods/search')) {
      return jsonResponse([
        {
          id: 394468,
          name: 'Sodium',
          slug: 'sodium',
          summary: 'Fast rendering replacement',
          classId: 6,
          downloadCount: 123456,
          favoriteCount: 42,
          thumbsUpCount: 0,
          categories: [{ name: 'Performance', slug: 'performance' }],
          authors: [{ name: 'jellysquid3' }],
          logo: { thumbnailUrl: 'https://media.forgecdn.net/avatars/sodium.png' },
        },
      ], { pagination: { totalCount: 1 } });
    }
    if (url.pathname.endsWith('/mods/394468')) {
      return jsonResponse({
        id: 394468,
        name: 'Sodium',
        slug: 'sodium',
        summary: 'Fast rendering replacement',
        classId: 6,
        downloadCount: 123456,
        thumbsUpCount: 0,
        authors: [{ name: 'jellysquid3' }],
        categories: [{ name: 'Performance', slug: 'performance' }],
        logo: { thumbnailUrl: 'https://media.forgecdn.net/avatars/sodium.png' },
        links: {
          websiteUrl: 'https://www.curseforge.com/minecraft/mc-mods/sodium',
          sourceUrl: 'https://github.com/CaffeineMC/sodium',
          issuesUrl: 'https://github.com/CaffeineMC/sodium/issues',
          wikiUrl: 'https://github.com/CaffeineMC/sodium/wiki',
        },
        dateCreated: '2020-01-01T00:00:00.000Z',
        dateModified: '2026-12-08T16:07:15.403Z',
        allowModDistribution: true,
        screenshots: [{ url: 'https://media.forgecdn.net/shot.webp' }],
      });
    }
    if (url.pathname.endsWith('/files')) {
      return jsonResponse([{
        id: 10139634,
        displayName: 'sodium-fabric-0.8.15-mc1.21.1.jar',
        fileName: 'sodium-fabric-0.8.15-mc1.21.1.jar',
        gameVersions: ['1.21.1', 'Fabric'],
        fileDate: '2026-12-08T16:07:15.403Z',
        fileLength: 1000,
        releaseType: 1,
        downloadCount: 50,
        dependencies: [],
        hashes: [{ algo: 1, value: 'a'.repeat(40) }],
        downloadUrl: 'https://edge.forgecdn.net/files/10139/634/sodium.jar',
      }]);
    }
    return new Response('{}', { status: 404 });
  };
  return fetchImpl;
}

test('CurseForge detail keeps favorite/download counts consistent with search cards', async (t) => {
  const record = [];
  const fetchImpl = makeCurseForgeFetch(record);
  const source = new CurseForgeSource({ mode: 'mcim', fetchImpl });
  // Search hit exposes favoriteCount while the project endpoint only returns thumbsUpCount: 0.
  const search = await source.search({ kind: 'mod', query: 'sodium', target: { valid: true, minecraftVersion: '1.21.1', loader: 'fabric' } });
  assert.equal(search.hits[0].follows, 42);
  const raw = await source.getProject('curseforge:394468');
  // The raw project falls back to thumbsUpCount when favoriteCount is missing (no longer a forced zero when thumbs-up exists).
  assert.equal(raw.followers, 0);
  const enriched = await source.enrichProjectStats(normalizeProject(raw));
  assert.equal(enriched.followers, 42);
  assert.equal(enriched.downloads, 123456);
  assert.equal(enriched.wikiUrl, 'https://github.com/CaffeineMC/sodium/wiki');
  assert.equal(enriched.sourceUrl, 'https://github.com/CaffeineMC/sodium');
  assert.equal(enriched.issuesUrl, 'https://github.com/CaffeineMC/sodium/issues');

  // Service-level detail enrichment uses the same counts shown in search cards.
  const catalog = new Catalog({
    modrinth: new FakeModrinth(),
    curseForge: { mode: 'mcim', fetchImpl: makeCurseForgeFetch([]) },
  });
  const { service } = await makeService(t, { serviceOptions: { catalog } });
  const detail = await service.getProjectDetail('curseforge:394468');
  assert.equal(detail.project.followers, 42);
  assert.equal(detail.project.downloads, 123456);
  assert.equal(detail.project.wikiUrl, 'https://github.com/CaffeineMC/sodium/wiki');
  assert.equal(detail.project.webpageUrl, 'https://www.curseforge.com/minecraft/mc-mods/sodium');
  assert.equal(detail.project.iconUrl, 'https://media.forgecdn.net/avatars/sodium.png');
  assert.equal(detail.project.gallery.length, 1);
});

test('normalizeProject exposes wikiUrl and falls back to follows for the follower count', () => {
  const project = normalizeProject({
    id: 'abc',
    slug: 'abc',
    title: 'ABC',
    project_type: 'mod',
    wiki_url: 'https://example.invalid/wiki',
    follows: 7,
    body: 'A'.repeat(9000),
  });
  assert.equal(project.wikiUrl, 'https://example.invalid/wiki');
  assert.equal(project.followers, 7);
  assert.equal(project.body.length, 7000, 'long descriptions keep more text than before');
});

test('AI search interpretations are distilled into a persistent learned translation library and reused for zero tokens', async (t) => {
  let aiCalls = 0;
  const ai = {
    isAvailable: () => true,
    async complete({ system }) {
      if (system.includes('translate Minecraft resource search requests')) {
        aiCalls += 1;
        return JSON.stringify({
          keywords: ['root addon', 'root expansion'],
          summary_zh: '寻找根模组的扩展。',
          summary_en: 'Looking for root mod add-ons.',
        });
      }
      throw new Error('unexpected AI prompt');
    },
  };
  const { root, dataDir, service, settings } = await makeService(t, { serviceOptions: { ai } });
  const first = await service.search('mod', { query: '让游戏更流畅的根模组扩展' });
  assert.equal(first.queryPlan.aiMode, 'llm');
  assert.deepEqual(first.queryPlan.keywords, ['root addon', 'root expansion']);
  assert.equal(aiCalls, 1);
  assert.equal(existsSync(join(dataDir, 'learned-aliases.json')), true);
  const learnedFile = JSON.parse(await readFile(join(dataDir, 'learned-aliases.json'), 'utf8'));
  assert.ok(Object.values(learnedFile.entries).some((entry) => entry.keywords.includes('root addon')));

  // Same service: learned plan answers without touching the model, in both normal and AI modes.
  const second = await service.search('mod', { query: '让游戏更流畅的根模组扩展' });
  assert.equal(second.queryPlan.aiMode, 'learned');
  assert.deepEqual(second.queryPlan.keywords, ['root addon', 'root expansion']);
  const aiSecond = await service.aiSearch({ kind: 'mod', query: '让游戏更流畅的根模组扩展' });
  assert.equal(aiSecond.queryPlan.aiMode, 'learned');
  assert.equal(aiCalls, 1);

  // New service instance over the same data directory: the learned library survives a restart.
  const service2 = new PclBoxService({
    dataDir,
    env: { USERPROFILE: root, APPDATA: join(root, 'appdata') },
    modrinth: new FakeModrinth(),
    ai: { isAvailable: () => true, async complete() { throw new Error('AI must not be called for a learned query'); } },
  });
  await service2.init();
  await service2.setSettings({ gameDir: settings.gameDir, versionId: settings.versionId });
  const third = await service2.search('mod', { query: '让游戏更流畅的根模组扩展' });
  assert.equal(third.queryPlan.aiMode, 'learned');
  assert.deepEqual(third.queryPlan.keywords, ['root addon', 'root expansion']);
});

test('AI result cache makes identical pack-plan requests free (fresh prompts still call AI)', async (t) => {
  let packCalls = 0;
  const ai = {
    isAvailable: () => true,
    model: () => ({ provider: 'fake', model: 'fake-1' }),
    async complete({ system }) {
      if (system.includes('整合包与兼容性架构师')) {
        packCalls += 1;
        return JSON.stringify({
          detectedThemeZh: '咒术回战',
          summaryZh: '保持原玩法并补充体验。',
          compatAdviceZh: ['保持现有模组。'],
          addItems: [],
          enableItems: [],
          disableKeywords: [],
          configTweaks: [{ key: 'renderDistance', value: '10', reasonZh: '减轻渲染负担。' }],
        });
      }
      throw new Error(`unexpected AI prompt: ${system.slice(0, 40)}`);
    },
  };
  const { service, dataDir } = await makeService(t, { serviceOptions: { ai } });
  const first = await service.previewPackBuilder({ mode: 'modify', prompt: '我想要改进当前整合包', useAi: true });
  assert.equal(packCalls, 1);
  assert.ok(first.aiSummary);
  const second = await service.previewPackBuilder({ mode: 'modify', prompt: '我想要改进当前整合包', useAi: true });
  assert.equal(packCalls, 1, 'identical request must reuse cached AI result');
  assert.equal(second.aiSummary, first.aiSummary);
  const changed = await service.previewPackBuilder({ mode: 'modify', prompt: '我想要更偏战斗的玩法', useAi: true });
  assert.equal(packCalls, 2, 'a different prompt is a cache miss');
  assert.ok(changed.aiSummary);
  const cached = JSON.parse(await readFile(join(dataDir, 'ai-cache.json'), 'utf8'));
  assert.ok(Object.keys(cached.entries).length >= 2);
  assert.ok(Object.values(cached.entries).some((entry) => entry.label === 'pack-modify-plan'));
});

test('bulk source matching detects unmatched local mods, verifies catalog match and applies tracked identity', async (t) => {
  const project = makeProject({ id: 'AANobbMI', slug: 'sodium', title: 'Sodium', projectType: 'mod' });
  const version = makeVersion(project, 'v-sodium', {
    versionNumber: '0.6.0',
    loaders: ['fabric'],
    gameVersions: ['1.21.1'],
    file: { filename: 'sodium-0.6.0.jar', url: 'https://cdn.modrinth.com/data/AANobbMI/sodium-0.6.0.jar', bytes: makeJar('sodium') },
  });
  const hits = [{
    project_id: 'AANobbMI', project_type: 'mod', slug: 'sodium', title: 'Sodium', description: 'Sodium description',
    author: 'x', categories: ['fabric'], downloads: 1000, follows: 5, icon_url: null,
    date_modified: null, latest_version: '1.21.1', color: null,
  }];
  const modrinth = new FakeModrinth({ projects: [project], versions: [version], hits });
  const { service } = await makeService(t, { modrinth });
  const target = await service._resolveTargetFull();
  const bucket = service._bucket(target.gameDir, true);
  const modsDir = join(target.installRoot, 'mods');
  await mkdir(modsDir, { recursive: true });
  await writeFile(join(modsDir, 'sodium-test.jar'), makeZip({
    'fabric.mod.json': JSON.stringify({ schemaVersion: 1, id: 'sodium', name: 'Sodium', version: '0.6.0' }),
  }));
  bucket.entries.push({
    id: 'local-sodium',
    kind: 'mod',
    source: 'local',
    title: 'Sodium',
    fileName: 'sodium-test.jar',
    relPath: 'versions/1.21.1-fabric/mods/sodium-test.jar',
    versionNumber: '0.6.0',
    adopted: true,
  });
  const preview = await previewSourceMatches(service._updaterContext(), {});
  assert.equal(preview.candidateTotal, 1);
  assert.equal(preview.considered, 1);
  assert.equal(preview.matchedCount, 1);
  const item = preview.results[0];
  assert.equal(item.entryId, 'local-sodium');
  assert.equal(item.matched, true);
  assert.equal(item.proposal.type, 'catalog');
  assert.equal(item.proposal.source, 'modrinth');
  assert.equal(item.proposal.projectId, 'AANobbMI');
  assert.equal(item.proposal.versionId, 'v-sodium');
  const applied = await applySourceMatches(service._updaterContext(), [{ entryId: 'local-sodium', proposal: item.proposal }]);
  assert.equal(applied.applied.length, 1);
  assert.equal(applied.skipped.length, 0);
  const entry = bucket.entries.find((candidate) => candidate.id === 'local-sodium');
  assert.equal(entry.source, 'modrinth');
  assert.equal(entry.projectId, 'AANobbMI');
  assert.equal(entry.versionId, 'v-sodium');
  assert.equal(entry.projectSlug, 'sodium');
  // A second preview no longer considers the now-tracked entry.
  const again = await previewSourceMatches(service._updaterContext(), {});
  assert.equal(again.candidateTotal, 0);
});
