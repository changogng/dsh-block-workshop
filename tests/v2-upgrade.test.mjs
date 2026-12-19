import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildZip, listZipEntries, readZipEntry } from '../lib/zip.js';
import { collectModCompatibilityIssues, readModJarInfo } from '../lib/mod-compat.js';
import { sanitizeOptionTweak } from '../lib/instance-profile.js';
import { atomicWriteTextSafe, moveFileAcrossVolumes } from '../lib/fs-utils.js';
import { PclBoxService } from '../lib/service.js';
import { createRouteHandler } from '../lib/routes.js';
import { createMinecraftTool } from '../lib/tool.js';
import { listRegularFiles, minecraftVersionFromProfile } from '../lib/minecraft.js';
import { analyzeCrashText } from '../lib/crash-diagnose.js';
import { LOCAL_MOD_ALIASES, localAliasSearchPlan } from '../lib/chinese-aliases.js';
import { extractJsonObject } from '../lib/ai.js';
import { restoreSnapshotFiles } from '../lib/snapshots.js';

function makeNeoForgeJar(tomlText, fileName = 'mod.jar') {
  return buildZip([{ name: 'META-INF/neoforge.mods.toml', data: tomlText }]);
}

function makeFabricJar(modJson, extraEntries = []) {
  return buildZip([
    { name: 'fabric.mod.json', data: JSON.stringify(modJson) },
    ...extraEntries,
  ]);
}

async function createNeoForgeInstance(root) {
  const gameDir = join(root, '.minecraft');
  const verId = '1.21.1-neoforge';
  const verDir = join(gameDir, 'versions', verId);
  await mkdir(join(verDir, 'mods'), { recursive: true });
  await writeFile(join(verDir, `${verId}.json`), JSON.stringify({
    id: verId,
    inheritsFrom: '1.21.1',
    libraries: [{ name: 'net.neoforged:neoforge:21.1.42' }],
  }));
  await writeFile(join(verDir, 'options.txt'), 'renderDistance:16\ngraphicsMode:2\nlang:en_us\n');
  return { gameDir, verId, verDir };
}

test('v2.0: NeoForge 1.21+ neoforge.mods.toml parses required/optional/incompatible dependencies and evaluates ranges accurately', () => {
  const mainJar = makeNeoForgeJar(`
modLoader="javafml"
loaderVersion="[4,)"
[[mods]]
modId="coolmod"
version="2.0.0"
displayName="Cool Mod"

[[dependencies.coolmod]]
modId="geckolib"
type="required"
versionRange="[4.5,)"

[[dependencies.coolmod]]
modId="jei"
type="optional"
versionRange="[19.0,)"

[[dependencies.coolmod]]
modId="badmod"
type="incompatible"
versionRange="[1.0,2.0)"

[[dependencies.coolmod]]
modId="discouragedmod"
type="discouraged"
versionRange="*"
`);

  const badModInRange = makeNeoForgeJar(`
[[mods]]
modId="badmod"
version="1.5.0"
`);

  const badModOutOfRange = makeNeoForgeJar(`
[[mods]]
modId="badmod"
version="2.5.0"
`);

  const infoMain = readModJarInfo(mainJar, 'coolmod-2.0.0.jar');
  assert.equal(infoMain.readable, true);
  assert.equal(infoMain.mods[0].id, 'coolmod');

  const depByMod = Object.fromEntries(infoMain.dependencies.map((d) => [d.modId, d]));
  assert.equal(depByMod.geckolib.mandatory, true);
  assert.equal(depByMod.geckolib.conflict, false);
  assert.equal(depByMod.geckolib.ecosystem, 'neoforge');
  assert.equal(depByMod.jei.mandatory, false);
  assert.equal(depByMod.jei.conflict, false);
  assert.equal(depByMod.badmod.mandatory, false);
  assert.equal(depByMod.badmod.conflict, true);
  assert.equal(depByMod.badmod.conflictType, 'neoforge-incompatible');
  assert.equal(depByMod.discouragedmod.mandatory, false);
  assert.equal(depByMod.discouragedmod.conflict, false);

  // When badmod 1.5.0 is installed -> missing geckolib + conflict with badmod (and NO false missing for optional jei/discouragedmod)
  const issuesIn = collectModCompatibilityIssues([infoMain, readModJarInfo(badModInRange, 'badmod-1.5.0.jar')]);
  assert.ok(issuesIn.some((i) => i.kind === 'missing-dependency' && i.dependency === 'geckolib'));
  assert.ok(!issuesIn.some((i) => i.kind === 'missing-dependency' && i.dependency === 'jei'));
  assert.ok(!issuesIn.some((i) => i.kind === 'missing-dependency' && i.dependency === 'discouragedmod'));
  assert.ok(issuesIn.some((i) => i.kind === 'conflict' && i.dependency === 'badmod' && i.installedFile === 'badmod-1.5.0.jar'));

  // When badmod 2.5.0 is outside [1.0, 2.0) -> NO conflict reported
  const issuesOut = collectModCompatibilityIssues([infoMain, readModJarInfo(badModOutOfRange, 'badmod-2.5.0.jar')]);
  assert.ok(!issuesOut.some((i) => i.kind === 'conflict' && i.dependency === 'badmod'));
});

test('v2.0: auditInstance(), HTTP /studio/audit, and audit_instance tool detect missing deps, NeoForge conflicts, and repair via Pack Modifier', async () => {
  const root = await mkdtemp(join(tmpdir(), 'pclbox-v2-audit-'));
  try {
    const { gameDir, verId, verDir } = await createNeoForgeInstance(root);
    const dataDir = join(root, 'data');

    await writeFile(join(verDir, 'mods', 'coolmod-2.0.0.jar'), makeNeoForgeJar(`
[[mods]]
modId="coolmod"
version="2.0.0"
displayName="Cool Mod"
[[dependencies.coolmod]]
modId="geckolib"
type="required"
versionRange="[4.5,)"
[[dependencies.coolmod]]
modId="badmod"
type="incompatible"
versionRange="[1.0,)"
`));
    await writeFile(join(verDir, 'mods', 'badmod-1.2.0.jar'), makeNeoForgeJar(`
[[mods]]
modId="badmod"
version="1.2.0"
`));
    await writeFile(join(verDir, 'mods', 'old-mod.jar.disabled'), Buffer.from('disabled'));

    const fakeCatalog = {
      sourceInfo: () => ({ modrinth: { enabled: true }, curseforge: { enabled: false } }),
      async getProject(slugOrId) {
        if (slugOrId === 'geckolib') {
          return { id: 'proj-geckolib', slug: 'geckolib', title: 'GeckoLib', description: 'Animation lib', downloads: 5000000, project_type: 'mod' };
        }
        throw new Error('not found');
      },
      async getProjectVersions(projectId) {
        if (projectId === 'proj-geckolib') {
          return [{
            id: 'ver-gecko-1',
            version_number: '4.5.8',
            version_type: 'release',
            game_versions: ['1.21.1'],
            loaders: ['neoforge'],
            date_published: '2026-01-10T00:00:00Z',
            files: [{ filename: 'geckolib-neoforge-4.5.8.jar', url: 'https://cdn.modrinth.com/data/gecko.jar', primary: true, size: 123456 }],
            dependencies: [],
          }];
        }
        return [];
      },
      async search() {
        return { hits: [], total_hits: 0 };
      },
    };

    const fakeAi = {
      isAvailable: () => true,
      async complete() {
        // Intentionally return out-of-bounds options.txt tweaks to test sanitizeOptionTweak guardrail
        return JSON.stringify({
          addSlugs: [],
          configTweaks: [
            { key: 'renderDistance', value: '999', reasonZh: 'clamped to 32' },
            { key: 'graphicsMode', value: 'ultra', reasonZh: 'invalid rejected' },
            { key: 'evilKey', value: '1', reasonZh: 'not in allowlist' },
          ],
          summaryZh: '已生成前置修复方案。',
        });
      },
    };

    const service = new PclBoxService({ dataDir, catalog: fakeCatalog, ai: fakeAi });
    await service.setSettings({ gameDir, versionId: verId, isolationMode: 'isolated' });

    // 1. Direct auditInstance()
    const audit = await service.auditInstance();
    assert.equal(audit.profile.modCount, 2);
    assert.equal(audit.profile.disabledModCount, 1);
    assert.equal(audit.profile.missingDependencyCount, 1);
    assert.equal(audit.profile.missingDependencies[0].modId, 'geckolib');
    assert.equal(audit.profile.missingDependencies[0].slug, 'geckolib');
    assert.equal(audit.profile.declaredConflictCount, 1);
    assert.ok(audit.profile.conflicts.some((c) => c.code === 'declared-conflict' && c.fileName === 'badmod-1.2.0.jar'));
    assert.ok(audit.profile.healthScore < 80);
    assert.equal(audit.options.renderDistance, '16');

    // 2. HTTP route POST /api/pclbox/studio/audit
    const handler = createRouteHandler(service);
    const server = http.createServer(handler);
    await new Promise((res) => server.listen(0, '127.0.0.1', res));
    try {
      const { port } = server.address();
      const resp = await fetch(`http://127.0.0.1:${port}/api/pclbox/studio/audit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      assert.equal(resp.status, 200);
      const json = await resp.json();
      assert.equal(json.ok, true);
      assert.equal(json.data.profile.missingDependencyCount, 1);
    } finally {
      await new Promise((res) => server.close(res));
    }

    // 3. Agent tool action audit_instance
    const tool = createMinecraftTool(service);
    assert.equal(tool.isConcurrencySafe({ action: 'audit_instance' }), true);
    const toolRes = await tool.execute({ action: 'audit_instance' });
    assert.equal(toolRes.ok, true);
    assert.match(toolRes.message, /缺失前置/);

    // 4. Pack Modifier repair intent + sanitizeOptionTweak clamping/rejection
    const plan = await service.previewPackBuilder({
      mode: 'modify',
      prompt: '修复缺失前置依赖',
      useAi: true,
    });
    assert.ok(plan.addItems.some((item) => item.projectId === 'proj-geckolib'));
    const rdTweak = plan.configTweaks.find((t) => t.key === 'renderDistance');
    assert.equal(rdTweak?.recommendedValue, '32');
    assert.ok(!plan.configTweaks.some((t) => t.key === 'graphicsMode'));
    assert.ok(!plan.configTweaks.some((t) => t.key === 'evilKey'));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('v2.0: localizer concurrent batches, selectedMods filter, Patchouli detection, and tool apply_localization_pack', async () => {
  const root = await mkdtemp(join(tmpdir(), 'pclbox-v2-loc-'));
  try {
    const { gameDir, verId, verDir } = await createNeoForgeInstance(root);
    const dataDir = join(root, 'data');

    // Create 2 mods with untranslated keys (modA has 65 unique strings -> 2 concurrent batches)
    const modALang = {};
    for (let i = 0; i < 65; i += 1) {
      modALang[`item.moda.thing_${i}`] = `Arcane Crystal Tier ${i}`;
    }
    await writeFile(join(verDir, 'mods', 'moda.jar'), makeFabricJar(
      { id: 'moda', name: 'Mod A', version: '1.0.0' },
      [{ name: 'assets/moda/lang/en_us.json', data: JSON.stringify(modALang) }],
    ));
    await writeFile(join(verDir, 'mods', 'modb.jar'), makeFabricJar(
      { id: 'modb', name: 'Mod B', version: '1.0.0' },
      [{ name: 'assets/modb/lang/en_us.json', data: JSON.stringify({ 'item.modb.sword': 'Shadow Blade' }) }],
    ));

    // Create Patchouli book directory for Layer 2 detection
    await mkdir(join(verDir, 'patchouli_books', 'guide', 'en_us', 'entries'), { recursive: true });
    await writeFile(join(verDir, 'patchouli_books', 'guide', 'en_us', 'entries', 'intro.json'), '{"name":"Intro"}');

    let inFlight = 0;
    let maxConcurrent = 0;
    const fakeAi = {
      isAvailable: () => true,
      async complete({ prompt }) {
        inFlight += 1;
        maxConcurrent = Math.max(maxConcurrent, inFlight);
        await new Promise((r) => setTimeout(r, 25));
        const input = JSON.parse(prompt);
        const out = {};
        for (const [k, v] of Object.entries(input)) {
          out[k] = `译:${v}`;
        }
        inFlight -= 1;
        return JSON.stringify(out);
      },
    };

    const service = new PclBoxService({ dataDir, ai: fakeAi });
    await service.setSettings({ gameDir, versionId: verId, isolationMode: 'isolated' });

    // Estimate detects Patchouli books
    const est = await service.estimateLocalizationTokens({ includeLayer2: true });
    assert.equal(est.layer2Detected.patchouliBooks, true);
    assert.equal(est.layer2Detected.patchouliFiles, 1);
    assert.equal(est.scannedMods, 2);

    // Apply with selectedMods = ['moda.jar'] -> only moda translated, and runs 2 batches concurrently
    const job = await service.applyLocalizationPack({
      selectedMods: ['moda.jar'],
      useAi: true,
      includeLayer2: false,
      autoEnablePack: true,
    });
    const finished = await service.waitForJob(job.id);
    assert.equal(finished.status, 'done');
    assert.equal(finished.result.aiBatchesRun, 2);
    assert.equal(finished.result.layer1TranslatedKeys, 65);
    assert.equal(maxConcurrent, 2);

    // Verify modb was excluded from generated zip
    const zipBuf = await readFile(finished.result.packPath);
    const entries = listZipEntries(zipBuf);
    assert.ok(entries.some((e) => e.name === 'assets/moda/lang/zh_cn.json'));
    assert.ok(!entries.some((e) => e.name === 'assets/modb/lang/zh_cn.json'));
    const modaZh = JSON.parse(readZipEntry(zipBuf, entries.find((e) => e.name === 'assets/moda/lang/zh_cn.json')).toString('utf8'));
    assert.equal(modaZh['item.moda.thing_0'], '译:Arcane Crystal Tier 0');

    // Verify minecraft_manager tool now handles apply_localization_pack (bug fixed in v2.0)
    const tool = createMinecraftTool(service);
    const toolRes = await tool.execute({
      action: 'apply_localization_pack',
      use_ai: false,
      include_layer2: false,
      auto_enable_pack: true,
    });
    assert.equal(toolRes.ok, true);
    assert.equal(toolRes.data.status, 'done');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('v2.0: sanitizeOptionTweak, moveFileAcrossVolumes, and atomicWriteTextSafe symlink guard', async () => {
  assert.equal(sanitizeOptionTweak('renderDistance', '100'), '32');
  assert.equal(sanitizeOptionTweak('renderDistance', '1'), '2');
  assert.equal(sanitizeOptionTweak('simulationDistance', '3'), '5');
  assert.equal(sanitizeOptionTweak('graphicsMode', '1'), '1');
  assert.equal(sanitizeOptionTweak('graphicsMode', 'fabulous'), null);
  assert.equal(sanitizeOptionTweak('entityShadows', 'FALSE'), 'false');
  assert.equal(sanitizeOptionTweak('biomeBlendRadius', '9'), '7');
  assert.equal(sanitizeOptionTweak('maxFps', '144'), '144');
  assert.equal(sanitizeOptionTweak('unknownKey', '1'), null);

  const root = await mkdtemp(join(tmpdir(), 'pclbox-v2-fs-'));
  try {
    const src = join(root, 'a.txt');
    const dst = join(root, 'nested', 'b.txt');
    await writeFile(src, 'hello', 'utf8');
    await moveFileAcrossVolumes(src, dst);
    assert.equal(await readFile(dst, 'utf8'), 'hello');

    // Symlink target must be rejected by atomicWriteTextSafe
    const realFile = join(root, 'real.txt');
    const linkFile = join(root, 'options.txt');
    await writeFile(realFile, 'keep', 'utf8');
    await symlink(realFile, linkFile);
    await assert.rejects(
      () => atomicWriteTextSafe(root, linkFile, 'overwrite', 'options.txt'),
      (err) => err?.code === 'UNSAFE_PATH',
    );
    assert.equal(await readFile(realFile, 'utf8'), 'keep');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('v2.0: listRegularFiles returns real size/mtimeMs, invalidates JAR cache on disk update, and infers NeoForge MC versions', async () => {
  assert.equal(minecraftVersionFromProfile({ libraries: [{ name: 'net.neoforged:neoforge:21.1.42' }] }, 'custom-nf'), '1.21.1');
  assert.equal(minecraftVersionFromProfile({ libraries: [{ name: 'net.neoforged:neoforge:21.0.167' }] }, 'custom-nf'), '1.21');
  assert.equal(minecraftVersionFromProfile({ libraries: [{ name: 'net.neoforged:neoforge:20.4.237' }] }, 'custom-nf'), '1.20.4');

  const root = await mkdtemp(join(tmpdir(), 'pclbox-v2-stat-'));
  try {
    const { gameDir, verId, verDir } = await createNeoForgeInstance(root);
    const jarPath = join(verDir, 'mods', 'dynamic.jar');
    await writeFile(jarPath, makeNeoForgeJar('[[mods]]\nmodId="dynmod"\nversion="1.0.0"\n'));

    const files = await listRegularFiles(join(verDir, 'mods'));
    assert.equal(files.length, 1);
    assert.ok(Number.isFinite(files[0].size) && files[0].size > 0);
    assert.ok(Number.isFinite(files[0].mtimeMs) && files[0].mtimeMs > 0);

    const service = new PclBoxService({ dataDir: join(root, 'data') });
    await service.setSettings({ gameDir, versionId: verId, isolationMode: 'isolated' });
    const audit1 = await service.auditInstance();
    assert.equal(audit1.profile.missingDependencyCount, 0);

    // Replace the SAME filename on disk with a new JAR that requires geckolib -> cache MUST invalidate
    await writeFile(jarPath, makeNeoForgeJar('[[mods]]\nmodId="dynmod"\nversion="2.0.0"\n[[dependencies.dynmod]]\nmodId="geckolib"\ntype="required"\nversionRange="[4.0,)"\n'));
    const audit2 = await service.auditInstance();
    assert.equal(audit2.profile.missingDependencyCount, 1);
    assert.equal(audit2.profile.missingDependencies[0].modId, 'geckolib');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('v2.0: Universal Crash Intelligence Engine detects Java, OOM, Missing Dep, Duplicate Mod, and GPU crashes + surfaces in auditInstance()', async () => {
  const sampleLog = [
    'java.lang.UnsupportedClassVersionError: net/example/Mod has been compiled by a more recent version of the Java Runtime (class file version 65.0), this version of the Java Runtime only recognizes class file versions up to 61.0',
    'java.lang.OutOfMemoryError: Java heap space',
    'net.minecraftforge.fml.ModLoadingException: Missing or unsupported mandatory dependencies: Mod ID: \'architectury\'',
    'net.minecraftforge.fml.loading.EarlyLoadingException: DuplicateModsFoundException: Found duplicate mod: sodium',
    'org.lwjgl.glfw.GLFWError: GLFW error 65542: WGL: The driver does not appear to support OpenGL',
  ].join('\n');

  const parsed = analyzeCrashText('crash-reports/crash-test.txt', sampleLog, 1);
  const byKind = Object.fromEntries(parsed.findings.map((f) => [f.kind, f]));
  assert.equal(byKind['java-version-mismatch']?.requiredJava, 21);
  assert.equal(byKind['java-version-mismatch']?.currentJava, 17);
  assert.match(byKind['java-version-mismatch']?.remediationZh ?? '', /Java 21/);
  assert.equal(byKind['out-of-memory']?.fixIntent, 'tune-memory');
  assert.equal(byKind['missing-dependency-crash']?.culpritModId, 'architectury');
  assert.equal(byKind['missing-dependency-crash']?.fixIntent, 'fix-missing-deps');
  assert.equal(byKind['duplicate-mod-crash']?.culpritModId, 'sodium');
  assert.equal(byKind['gpu-opengl-crash']?.fixIntent, 'tune-gpu');

  // Verify auditInstance() surfaces recentCrash from crash-reports/
  const root = await mkdtemp(join(tmpdir(), 'pclbox-v2-crash-'));
  try {
    const { gameDir, verId, verDir } = await createNeoForgeInstance(root);
    await mkdir(join(verDir, 'crash-reports'), { recursive: true });
    await writeFile(join(verDir, 'crash-reports', 'crash-2026-12-19.txt'), sampleLog, 'utf8');
    const service = new PclBoxService({ dataDir: join(root, 'data') });
    await service.setSettings({ gameDir, versionId: verId, isolationMode: 'isolated' });
    const audit = await service.auditInstance();
    assert.equal(audit.recentCrash.found, true);
    assert.ok(audit.recentCrash.findings.length >= 5);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('v2.0: expanded Chinese aliases (150+), balanced-brace extractJsonObject, and snapshot restore symlink guard', async () => {
  assert.ok(LOCAL_MOD_ALIASES.length >= 150);
  const plan1 = localAliasSearchPlan('shader', '互补重塑');
  assert.deepEqual(plan1?.keywords, ['complementary reimagined']);
  const plan2 = localAliasSearchPlan('mod', '机械动力蒸汽与铁轨');
  assert.equal(plan2?.keywords?.[0], 'create steam n rails');
  const plan3 = localAliasSearchPlan('mod', '神化');
  assert.deepEqual(plan3?.keywords, ['apotheosis']);

  // Balanced-brace fallback when trailing prose contains braces
  const extracted = extractJsonObject('Here is the result: {"keywords":["sodium"],"summary_zh":"钠"} (note: {optional} placeholder)');
  assert.deepEqual(extracted, { keywords: ['sodium'], summary_zh: '钠' });

  // Snapshot restore refuses symlinked destination
  const root = await mkdtemp(join(tmpdir(), 'pclbox-v2-snap-'));
  try {
    const installRoot = join(root, 'inst');
    const outside = join(root, 'outside.txt');
    await mkdir(installRoot, { recursive: true });
    await writeFile(outside, 'secret', 'utf8');
    await symlink(outside, join(installRoot, 'options.txt'));
    await assert.rejects(
      () => restoreSnapshotFiles(
        join(root, 'snaps'),
        { installRoot },
        { id: 'snap-test', paths: { 'options.txt': { present: false } } },
        { report() {} },
      ),
      (err) => err?.code === 'UNSAFE_PATH',
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('v2.0: localizer re-scan recognizes generated pack (100% coverage), merges incremental mods, and runs LLM glossary + placeholder self-correction', async () => {
  const root = await mkdtemp(join(tmpdir(), 'pclbox-v2-loc-smart-'));
  try {
    const { gameDir, verId, verDir } = await createNeoForgeInstance(root);
    const dataDir = join(root, 'data');

    const lang1 = { 'effect.jjk.domain': 'Domain Expansion Deals %s Cursed Energy' };
    for (let i = 0; i < 27; i += 1) {
      lang1[`item.jjk.cursed_tool_${i}`] = `Cursed Energy Tool ${i}`;
    }
    await writeFile(join(verDir, 'mods', 'jjk.jar'), makeFabricJar(
      { id: 'jjk', name: 'JJK', version: '1.0.0' },
      [{ name: 'assets/jjk/lang/en_us.json', data: JSON.stringify(lang1) }],
    ));

    let glossaryCalled = false;
    let firstBatchPass = true;
    let retryCalled = false;
    const fakeAi = {
      isAvailable: () => true,
      async complete({ system, prompt }) {
        const parsed = JSON.parse(prompt);
        if (parsed.mods && parsed.terms) {
          glossaryCalled = true;
          return JSON.stringify({ 'Cursed Energy': '咒力', 'Domain Expansion': '领域展开' });
        }
        const out = {};
        if (system.includes('校对专家')) {
          retryCalled = true;
          for (const [k, v] of Object.entries(parsed)) {
            out[k] = v.includes('%s') ? '领域展开造成 %s 点咒力伤害' : `译:${v}`;
          }
          return JSON.stringify(out);
        }
        if (firstBatchPass) {
          assert.match(system, /本整合包统一术语表/);
          assert.match(system, /effect\/jjk/);
        }
        for (const [k, v] of Object.entries(parsed)) {
          if (firstBatchPass && v.includes('%s')) {
            out[k] = '领域展开造成咒力伤害';
          } else {
            out[k] = `译:${v}`;
          }
        }
        firstBatchPass = false;
        return JSON.stringify(out);
      },
    };

    const service = new PclBoxService({ dataDir, ai: fakeAi });
    await service.setSettings({ gameDir, versionId: verId, isolationMode: 'isolated' });

    const job1 = await service.applyLocalizationPack({ useAi: true, includeLayer2: false, autoEnablePack: true });
    const done1 = await service.waitForJob(job1.id);
    assert.equal(done1.status, 'done');
    assert.equal(glossaryCalled, true);
    assert.equal(retryCalled, true);
    assert.equal(done1.result.domainGlossaryCount, 2);
    assert.equal(done1.result.aiRetriedCount, 1);

    const rescan = await service.estimateLocalizationTokens({ includeLayer2: false });
    assert.equal(rescan.missingKeys, 0);
    assert.equal(rescan.alreadyLocalizedKeys, 28);
    assert.equal(rescan.coveragePercent, 100);
    assert.ok(rescan.existingPack?.fileName?.includes('DSH-AutoZhCN'));

    await writeFile(join(verDir, 'mods', 'addon.jar'), makeFabricJar(
      { id: 'addon', name: 'Addon', version: '1.0.0' },
      [{ name: 'assets/addon/lang/en_us.json', data: JSON.stringify({ 'item.addon.ring': 'Cursed Ring' }) }],
    ));
    const incScan = await service.estimateLocalizationTokens({ includeLayer2: false });
    assert.equal(incScan.missingKeys, 1);
    assert.equal(incScan.alreadyLocalizedKeys, 28);

    const job2 = await service.applyLocalizationPack({ useAi: true, includeLayer2: false, autoEnablePack: true });
    const done2 = await service.waitForJob(job2.id);
    assert.equal(done2.status, 'done');
    assert.equal(done2.result.preservedExistingKeys, 28);
    const mergedZip = listZipEntries(await readFile(done2.result.packPath));
    assert.ok(mergedZip.some((e) => e.name === 'assets/jjk/lang/zh_cn.json'));
    assert.ok(mergedZip.some((e) => e.name === 'assets/addon/lang/zh_cn.json'));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('v2.0: Crash Intelligence & Instance Audit detect Oculus missing Embeddium (MemoryIntrinsics ClassNotFoundException)', async () => {
  const log = '[19:35:50] [Render thread/WARN] [mixin/]: Error loading class: net/caffeinemc/mods/sodium/api/memory/MemoryIntrinsics (java.lang.ClassNotFoundException: net.caffeinemc.mods.sodium.api.memory.MemoryIntrinsics)';
  const parsed = analyzeCrashText('logs/latest.log', log, 70);
  assert.equal(parsed.findings.length, 1);
  assert.equal(parsed.findings[0].kind, 'missing-dependency-crash');
  assert.equal(parsed.findings[0].culpritModId, 'embeddium');
  assert.match(parsed.findings[0].remediationZh, /Oculus.*Embeddium/u);

  const root = await mkdtemp(join(tmpdir(), 'pclbox-v2-oculus-'));
  try {
    const { gameDir, verId, verDir } = await createNeoForgeInstance(root);
    await writeFile(join(verDir, 'mods', 'oculus-mc1.20.1-1.8.0.jar'), makeNeoForgeJar('[[mods]]\nmodId="oculus"\nversion="1.8.0"\n'));
    const service = new PclBoxService({ dataDir: join(root, 'data') });
    await service.setSettings({ gameDir, versionId: verId, isolationMode: 'isolated' });
    const audit = await service.auditInstance();
    assert.ok(audit.profile.missingDependencies.some((d) => d.modId === 'embeddium' && d.requiredBy.includes('oculus')));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('v2.0.0: wish-style modify prompt & non-destructive LLM compatibility adaptation never disable mods blindly or search bogus phrases', async () => {
  const { previewPackPlan } = await import('../lib/pack-builder.js');
  const tmpRoot = await mkdtemp(join(tmpdir(), 'dsh-wish-adapt-'));
  try {
    const versionDir = join(tmpRoot, 'versions', 'zshz');
    const modsDir = join(versionDir, 'mods');
    await mkdir(modsDir, { recursive: true });
    await writeFile(join(modsDir, 'oculus-mc1.20.1-1.8.0.jar'), Buffer.from('PK\x05\x06' + '\0'.repeat(18)));
    await writeFile(join(modsDir, 'embeddium-0.3.31+mc1.20.1.jar.disabled'), Buffer.from('PK\x05\x06' + '\0'.repeat(18)));
    await writeFile(join(modsDir, 'OptiFine_1.20.1_HD_U_I6.jar'), Buffer.from('PK\x05\x06' + '\0'.repeat(18)));

    const searchedQueries = [];
    let capturedSystem = '';
    let capturedPrompt = '';

    const fakeCatalog = {
      async getProject(slug) {
        if (['entityculling', 'immediatelyfast', 'ferrite-core', 'jade', 'appleskin', 'xaeros-minimap', 'jei'].includes(slug)) {
          return { id: `proj-${slug}`, slug, title: slug, description: `${slug} mod`, project_type: 'mod', downloads: 100000 };
        }
        throw new Error('not found');
      },
      async getProjectVersions(projectId) {
        return [{
          id: `ver-${projectId}`,
          version_number: '1.0.0',
          game_versions: ['1.20.1'],
          loaders: ['forge'],
          version_type: 'release',
          files: [{ filename: `${projectId}-1.0.0.jar`, primary: true, size: 12345, url: 'https://example.invalid/mod.jar' }],
        }];
      },
      async search(params) {
        searchedQueries.push(params.query);
        return { hits: [] };
      },
    };

    const ctx = {
      async init() {},
      async resolveTargetFull() {
        return {
          valid: true,
          minecraftVersion: '1.20.1',
          loader: 'forge',
          versionId: 'zshz',
          installRoot: versionDir,
          modsDir,
          resourcepacksDir: join(versionDir, 'resourcepacks'),
          shaderpacksDir: join(versionDir, 'shaderpacks'),
          minecraftDir: tmpRoot,
        };
      },
      requireValidTarget() {},
      getBucket: () => ({ entries: [] }),
      settings: { allowBetaVersions: false },
      catalog: fakeCatalog,
      isAiAvailable: () => true,
      ai: {
        async complete({ system, prompt }) {
          capturedSystem = system;
          capturedPrompt = prompt;
          return JSON.stringify({
            detectedThemeZh: '咒术回战动作战斗整合包',
            summaryZh: '识别为 Forge 1.20.1 动作光影整合包：优先恢复已禁用的 Embeddium 修复 Oculus 崩溃，并补充实体剔除与即时渲染优化。',
            compatAdviceZh: ['已优先通过恢复 embeddium 来保活 Oculus，未禁用任何核心玩法模组。'],
            addItems: [
              { slug: 'entityculling', query: 'entityculling', kind: 'mod', reasonZh: '团战与多特效场景显著提升帧率。' },
              { slug: 'immediatelyfast', query: 'immediatelyfast', kind: 'mod', reasonZh: '优化 HUD 与技能粒子渲染开销。' },
            ],
            enableItems: [
              { keyword: 'embeddium', reasonZh: 'Oculus 依赖 Embeddium 提供 Sodium 渲染接口。' },
            ],
            disableKeywords: [],
            configTweaks: [],
          });
        },
      },
      async runPool(items, _limit, fn) {
        const out = [];
        for (const item of items) {
          try {
            out.push({ ok: true, value: await fn(item) });
          } catch (error) {
            out.push({ ok: false, error });
          }
        }
        return out;
      },
    };

    const plan = await previewPackPlan(ctx, {
      mode: 'modify',
      prompt: '我想要改进当前整合包，包括兼容性，修复，我不想禁用模组，而是通过llm模型帮助我调整适配',
      useAi: true,
    });

    assert.equal(plan.canApply, true);
    assert.equal(plan.preserveMods, true);
    assert.equal(plan.detectedTheme, '咒术回战动作战斗整合包');
    assert.ok(plan.compatAdvice.length >= 1, 'should surface LLM compatibility advice');
    assert.ok(!searchedQueries.some((q) => /要改进当前|改进当前/u.test(q)), `must never search bogus wish phrase, got: ${JSON.stringify(searchedQueries)}`);
    assert.ok(!plan.skippedNotes.some((n) => /要改进当前/u.test(n)), 'must not show bogus skippedNote');
    assert.ok(plan.enableItems.some((item) => item.fileName === 'embeddium-0.3.31+mc1.20.1.jar.disabled'), 'should auto-recover disabled embeddium');
    assert.ok(plan.addItems.some((item) => item.slug === 'entityculling' && /团战/.test(item.reasonZh)), 'should preserve per-item AI reasonZh');
    // Preserve-mods mode: even if OptiFine conflict is surfaced, it must default to selected=false
    for (const dis of plan.disableItems) {
      assert.equal(dis.selected, false, `preserveMods must not pre-select disable item: ${dis.fileName}`);
    }
    assert.match(capturedSystem, /保活适配优先/);
    assert.match(capturedPrompt, /"preserveMods":true/);
  } finally {
    await rm(tmpRoot, { recursive: true, force: true });
  }
});
