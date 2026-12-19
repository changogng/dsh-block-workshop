import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { FakeModrinth, makeFakeFetch, makeJar, makeProject, makeService, makeVersion, makeZip } from './helpers.mjs';
import { createHostAi } from '../lib/ai.js';
import { analyzeInstanceProfile } from '../lib/instance-profile.js';

function makeSodiumCatalog() {
  const sodiumBytes = makeJar('sodium');
  const project = makeProject({
    id: 'AANobbMI',
    slug: 'sodium',
    title: 'Sodium',
    projectType: 'mod',
    iconUrl: 'https://cdn.modrinth.com/data/AANobbMI/icon.png',
  });
  const version = makeVersion(project, 'v-sodium', {
    versionNumber: '0.6.0',
    loaders: ['fabric'],
    gameVersions: ['1.21.1'],
    file: {
      filename: 'sodium-0.6.0.jar',
      url: 'https://cdn.modrinth.com/data/AANobbMI/sodium-0.6.0.jar',
      bytes: sodiumBytes,
    },
  });
  const modrinth = new FakeModrinth({
    projects: [project],
    versions: [version],
    hits: [{
      project_id: project.id,
      slug: project.slug,
      title: project.title,
      description: project.description,
      project_type: project.project_type,
      categories: project.categories,
      downloads: project.downloads,
      icon_url: project.icon_url,
      latest_version: '1.21.1',
    }],
  });
  const { fetchImpl } = makeFakeFetch({
    'https://cdn.modrinth.com/data/AANobbMI/sodium-0.6.0.jar': { bytes: sodiumBytes },
  });
  return { modrinth, fetchImpl };
}

test('AI repair: model reads real crash evidence and returns a validated executable plan', async (t) => {
  const { modrinth, fetchImpl } = makeSodiumCatalog();
  let calls = 0;
  const fakeAi = {
    isAvailable: () => true,
    async complete({ system, prompt }) {
      calls += 1;
      assert.match(system, /崩溃修复/);
      const evidence = JSON.parse(prompt);
      assert.ok(evidence.crashTexts.some((file) => file.text.includes('OutOfMemoryError')));
      assert.ok(evidence.installedFiles.some((file) => file.fileName === 'dup-a.jar'));
      return JSON.stringify({
        diagnosisZh: '内存不足导致崩溃，同时存在重复的模组 ID 与低视距设置。',
        diagnosisEn: 'Out of memory crash with a duplicate mod ID and a low render distance.',
        strategyZh: '保留当前玩法模组，恢复库、禁用重复副本、补充 Sodium 并调整渲染设置。',
        strategyEn: 'Keep gameplay mods, restore the library, disable the duplicate, add Sodium and adjust rendering.',
        confidence: 0.91,
        actions: [
          { type: 'disable_mod', fileName: 'dup-a.jar', reasonZh: '这是重复 modId 的旧副本。' },
          { type: 'enable_mod', fileName: 'lib-old.jar.disabled', reasonZh: '这是当前依赖需要的库。' },
          { type: 'install', query: 'sodium', kind: 'mod', reasonZh: '缺少现代渲染引擎。' },
          { type: 'options', key: 'renderDistance', value: '10', reasonZh: '降低渲染负担。' },
          { type: 'edit_text', path: 'config/problem.toml', search: 'maxMemory=2048', replace: 'maxMemory=4096', reasonZh: '提高该配置中的内存上限。' },
          { type: 'edit_text', path: '../escape.txt', search: 'a', replace: 'b', reasonZh: '非法路径。' },
          { type: 'options', key: 'notARealOption', value: '1', reasonZh: '非法参数。' },
          { type: 'unknown_action', reasonZh: '未知动作。' },
        ],
        manualStepsZh: ['重启游戏并复检日志。'],
      });
    },
  };
  const { gameDir, service } = await makeService(t, {
    modrinth,
    fetchImpl,
    serviceOptions: { ai: fakeAi },
  });
  const versionDir = join(gameDir, 'versions', '1.21.1-fabric');
  await writeFile(join(versionDir, 'mods', 'dup-a.jar'), makeJar('duplicate'));
  await writeFile(join(versionDir, 'mods', 'dup-b.jar'), makeJar('duplicate'));
  await writeFile(join(versionDir, 'mods', 'lib-old.jar.disabled'), makeJar('library'));
  await mkdir(join(versionDir, 'config'), { recursive: true });
  await writeFile(join(versionDir, 'config', 'problem.toml'), 'maxMemory=2048\n');
  await writeFile(join(versionDir, 'options.txt'), 'renderDistance:20\nlang:en_us\n');
  await mkdir(join(versionDir, 'crash-reports'), { recursive: true });
  await writeFile(join(versionDir, 'crash-reports', 'crash-2026-12-19_20.10.00-client.txt'), [
    '---- Minecraft Crash Report ----',
    'java.lang.OutOfMemoryError: Java heap space',
    'at net.minecraft.client.Minecraft.run(Minecraft.java:100)',
  ].join('\n'));

  const plan = await service.previewAiRepair({ prompt: '请修复这个崩溃' });
  assert.equal(calls, 1);
  assert.equal(plan.aiUsed, true);
  assert.ok(plan.planId);
  assert.equal(plan.confidence, 0.91);
  assert.equal(plan.actions.length, 5);
  assert.ok(plan.actions.some((action) => action.type === 'install' && action.title === 'Sodium'));
  assert.ok(plan.actions.some((action) => action.type === 'disable_mod' && action.fileName === 'dup-a.jar'));
  assert.ok(plan.actions.some((action) => action.type === 'edit_text' && action.path === 'config/problem.toml'));
  assert.equal(plan.manualSteps[0], '重启游戏并复检日志。');
  assert.ok(plan.rejected.length >= 3);
  assert.ok(plan.evidence.ruleFindings >= 1);
  assert.ok(plan.tokenEstimate.totalTokens > 0);
  assert.equal(plan.canApply, true);

  const started = await service.applyAiRepair(plan.planId);
  const done = await service.waitForJob(started.id);
  assert.equal(done.status, 'done');
  assert.equal(done.result.rolledBack, false);
  assert.ok(done.result.snapshot?.id);
  assert.equal(done.result.actionsApplied, 5);
  assert.equal(done.result.failures.length, 0);

  assert.equal(existsSync(join(versionDir, 'mods', 'dup-a.jar.disabled')), true);
  assert.equal(existsSync(join(versionDir, 'mods', 'dup-a.jar')), false);
  assert.equal(existsSync(join(versionDir, 'mods', 'lib-old.jar.disabled')), false);
  assert.equal(existsSync(join(versionDir, 'mods', 'lib-old.jar')), true);
  assert.equal(existsSync(join(versionDir, 'mods', 'sodium-0.6.0.jar')), true);
  assert.match(await readFile(join(versionDir, 'options.txt'), 'utf8'), /renderDistance:10/);
  assert.equal((await readFile(join(versionDir, 'config', 'problem.toml'), 'utf8')).trim(), 'maxMemory=4096');
  assert.equal((await service.listSnapshots()).some((snapshot) => snapshot.id === done.result.snapshot.id), true);
  await assert.rejects(() => service.applyAiRepair(plan.planId), /找不到这个 AI 修复方案/);
});

test('AI repair: requires a real available model and rejects unsafe or stale plans', async (t) => {
  const { gameDir, service } = await makeService(t);
  const versionDir = join(gameDir, 'versions', '1.21.1-fabric');
  await writeFile(join(versionDir, 'mods', 'keep.jar'), makeJar('keep'));
  await assert.rejects(() => service.previewAiRepair({}), (error) => error.code === 'AI_UNAVAILABLE');
  await assert.rejects(() => service.applyAiRepair('missing-plan-id'), (error) => error.code === 'AI_REPAIR_PLAN_EXPIRED');
});

test('host AI bridge retries max-tokens with a larger completion budget', async () => {
  let calls = 0;
  const budgets = [];
  const llm = {
    async *stream(request) {
      calls += 1;
      budgets.push(request.maxTokens);
      if (calls === 1) {
        yield { type: 'finish', reason: { kind: 'max-tokens' } };
        return;
      }
      yield { type: 'text-delta', text: '{"ok":true}' };
      yield { type: 'finish', reason: { kind: 'stop' } };
    },
  };
  const ctx = {
    get(name) {
      if (name === 'llm') return llm;
      if (name === 'agentDefaultModel') return { currentSelection: () => ({ provider: 'p', model: 'm' }) };
      return null;
    },
  };
  const ai = createHostAi(ctx);
  const answer = await ai.complete({ system: 's', prompt: 'p', maxTokens: 100 });
  assert.equal(answer, '{"ok":true}');
  assert.equal(calls, 2);
  assert.ok(budgets[1] > budgets[0]);
});

test('instance profile: shared nested JarJar libraries are not duplicate top-level mods', async (t) => {
  const { gameDir, service } = await makeService(t);
  const versionDir = join(gameDir, 'versions', '1.21.1-fabric');
  const sharedNested = makeJar('sharedlib');
  const outer = (id) => makeZip({
    'fabric.mod.json': JSON.stringify({ schemaVersion: 1, id, version: '1.0.0' }),
    'META-INF/jarjar/shared-lib.jar': sharedNested,
  });
  await writeFile(join(versionDir, 'mods', 'outer-a.jar'), outer('outera'));
  await writeFile(join(versionDir, 'mods', 'outer-b.jar'), outer('outerb'));
  const target = await service._resolveTargetFull();
  const profile = await analyzeInstanceProfile(service._updaterContext(), target);
  assert.equal(profile.duplicateModIds.includes('test-sharedlib'), false);
  assert.equal(profile.conflicts.some((conflict) => conflict.code === 'duplicate-mod-id'), false);
  assert.deepEqual(profile.installedMods.map((mod) => mod.fileName).sort(), ['outer-a.jar', 'outer-b.jar']);
  assert.deepEqual(profile.installedMods.flatMap((mod) => mod.modIds).sort(), ['outera', 'outerb']);
});

test('PCL-disabled .jar.old files are recognized and can be re-enabled', async (t) => {
  const { gameDir, service } = await makeService(t);
  const versionDir = join(gameDir, 'versions', '1.21.1-fabric');
  await writeFile(join(versionDir, 'mods', 'legacy-mod.jar.old'), makeJar('legacy'));

  const audit = await service.auditInstance();
  assert.equal(audit.profile.disabledModCount, 1);
  assert.ok(audit.profile.disabledModNames.includes('legacy-mod.jar.old'));

  const started = await service.applyPackBuilder({ mode: 'modify', enableFiles: ['legacy-mod.jar.old'] });
  const done = await service.waitForJob(started.id);
  assert.equal(done.status, 'done');
  assert.equal(existsSync(join(versionDir, 'mods', 'legacy-mod.jar.old')), false);
  assert.equal(existsSync(join(versionDir, 'mods', 'legacy-mod.jar')), true);
});
