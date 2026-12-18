import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { FakeModrinth, makeFakeFetch, makeProject, makeService, makeVersion, makeZip } from './helpers.mjs';

function forgeTestJar(modId, version, dependencies = []) {
  const depBlocks = dependencies.map((dep) => [
    `[[dependencies.${modId}]]`,
    `modId="${dep.id}"`,
    `mandatory=${dep.mandatory !== false}`,
    `versionRange="${dep.range ?? '[0,)'}"`,
    'ordering="NONE"',
    'side="BOTH"',
  ].join('\n')).join('\n\n');
  const toml = [
    'modLoader="javafml"',
    'loaderVersion="[47,)"',
    'license="MIT"',
    '[[mods]]',
    `modId="${modId}"`,
    `version="${version}"`,
    `displayName="${modId}"`,
    depBlocks,
  ].filter(Boolean).join('\n\n');
  return makeZip({ 'META-INF/mods.toml': `${toml}\n` });
}

function makeHarness(t, { solverLimits } = {}) {
  const projects = [];
  const versions = [];
  const bodies = {};
  const requestedUrls = [];
  const fakeFetch = makeFakeFetch(bodies);
  const fetchImpl = async (url, init) => {
    requestedUrls.push(String(url));
    return fakeFetch.fetchImpl(url, init);
  };
  const modrinth = new FakeModrinth({ projects, versions });

  const publish = (project, versionId, versionNumber, date, {
    dependencies = [],
    versionType = 'release',
    jar = forgeTestJar(project.id, versionNumber),
  } = {}) => {
    const url = `https://cdn.modrinth.com/data/${project.id}/versions/${versionId}/${project.id}-${versionNumber}.jar`;
    const filename = `${project.id}-${versionNumber}.jar`;
    bodies[url] = { bytes: jar };
    versions.push(makeVersion(project, versionId, {
      versionNumber,
      versionType,
      date,
      file: { filename, url, bytes: jar },
      dependencies,
    }));
    return { url, filename };
  };

  return makeService(t, { modrinth, fetchImpl, serviceOptions: solverLimits ? { solverLimits } : undefined }).then(({ service, gameDir, dataDir }) => ({
    service,
    gameDir,
    dataDir,
    installRoot: join(gameDir, 'versions/1.21.1-fabric'),
    modsDir: join(gameDir, 'versions/1.21.1-fabric/mods'),
    projects,
    versions,
    bodies,
    requestedUrls,
    publish,
  }));
}

test('E2E: service selects and installs second-newest version when latest conflicts, skips fallback probes for clean mods, and rolls back cleanly', async (t) => {
  const h = await makeHarness(t);
  const engine = makeProject({ id: 'engine', title: 'Engine Core' });
  const plugin = makeProject({ id: 'plugin', title: 'Engine Plugin' });
  const clean = makeProject({ id: 'clean', title: 'Clean Mod' });
  h.projects.push(engine, plugin, clean);

  // Initial installed versions: engine 1.0.0, plugin 1.0.0 (needs engine [1.0,2.0)), clean 1.0.0.
  h.publish(engine, 'engine-1', '1.0.0', '2025-01-01T00:00:00.000Z');
  h.publish(plugin, 'plugin-1', '1.0.0', '2025-01-01T00:00:00.000Z', {
    jar: forgeTestJar('plugin', '1.0.0', [{ id: 'engine', range: '[1.0.0,2.0.0)' }]),
  });
  h.publish(clean, 'clean-1', '1.0.0', '2025-01-01T00:00:00.000Z');

  for (const project of [engine, plugin, clean]) {
    const inst = await h.service.waitForJob((await h.service.install({ projectId: project.id, versionId: `${project.id}-1` })).id);
    assert.equal(inst.status, 'done', inst.error?.message);
  }

  // Publish updates:
  // - engine 3.0.0 (latest, incompatible with plugin 2.0.0) & engine 2.0.0 (second-newest, compatible with plugin 2.0.0!)
  // - plugin 2.0.0 (latest, requires engine [2.0.0,3.0.0))
  // - clean 2.0.0 (latest) & clean 1.5.0 (older, MUST NOT be downloaded because clean is in a conflict-free component)
  h.publish(engine, 'engine-2', '2.0.0', '2025-03-01T00:00:00.000Z');
  h.publish(engine, 'engine-3', '3.0.0', '2025-06-01T00:00:00.000Z');
  h.publish(plugin, 'plugin-2', '2.0.0', '2025-05-01T00:00:00.000Z', {
    jar: forgeTestJar('plugin', '2.0.0', [{ id: 'engine', range: '[2.0.0,3.0.0)' }]),
  });
  const cleanFallback = h.publish(clean, 'clean-15', '1.5.0', '2025-03-01T00:00:00.000Z');
  h.publish(clean, 'clean-2', '2.0.0', '2025-06-01T00:00:00.000Z');

  h.requestedUrls.length = 0;
  const check = await h.service.checkUpdates({ force: true });
  assert.equal(check.updates.length, 3);

  const job = await h.service.waitForJob((await h.service.update({ all: true })).id);
  assert.equal(job.status, 'done', job.error?.message);
  assert.equal(job.result.deferred.length, 0);
  assert.equal(job.result.updated.length, 3);
  assert.equal(job.result.solverStats.limitReached, false);

  // Verify engine picked fallback 2.0.0, while plugin and clean picked their latest 2.0.0.
  const engineUpd = job.result.updated.find((u) => u.title === 'Engine Core');
  const pluginUpd = job.result.updated.find((u) => u.title === 'Engine Plugin');
  const cleanUpd = job.result.updated.find((u) => u.title === 'Clean Mod');
  assert.equal(engineUpd.selectedVersionId, 'engine-2');
  assert.equal(engineUpd.usedFallback, true);
  assert.equal(pluginUpd.selectedVersionId, 'plugin-2');
  assert.equal(pluginUpd.usedFallback, false);
  assert.equal(cleanUpd.selectedVersionId, 'clean-2');
  assert.equal(cleanUpd.usedFallback, false);

  // Verify files on disk: engine-2.0.0.jar written, engine-3.0.0.jar and engine-1.0.0.jar absent.
  assert.equal(existsSync(join(h.modsDir, 'engine-2.0.0.jar')), true);
  assert.equal(existsSync(join(h.modsDir, 'plugin-2.0.0.jar')), true);
  assert.equal(existsSync(join(h.modsDir, 'clean-2.0.0.jar')), true);
  assert.equal(existsSync(join(h.modsDir, 'engine-3.0.0.jar')), false);
  assert.equal(existsSync(join(h.modsDir, 'engine-1.0.0.jar')), false);

  // Verify budgeted lazy expansion: clean-1.5.0.jar was NEVER downloaded!
  assert.equal(h.requestedUrls.includes(cleanFallback.url), false);
  assert.equal(job.result.solverStats.fallbackDownloads, 1);

  // Verify ledger (in-memory & state.json) records engine-2, plugin-2, clean-2.
  const bootstrap = await h.service.getBootstrap();
  assert.equal(bootstrap.installed.find((e) => e.projectId === 'engine').versionId, 'engine-2');
  assert.equal(bootstrap.installed.find((e) => e.projectId === 'plugin').versionId, 'plugin-2');
  assert.equal(bootstrap.installed.find((e) => e.projectId === 'clean').versionId, 'clean-2');
  const persisted = JSON.parse(await readFile(join(h.dataDir, 'state.json'), 'utf8'));
  const bucket = Object.values(persisted.targets)[0];
  assert.equal(bucket.entries.find((e) => e.projectId === 'engine').versionId, 'engine-2');

  // Verify snapshot rollback cleanly restores all 3 mods back to 1.0.0.
  assert.ok(job.result.snapshot?.id);
  const rb = await h.service.waitForJob((await h.service.restoreSnapshot(job.result.snapshot.id)).id);
  assert.equal(rb.status, 'done', rb.error?.message);
  assert.equal(existsSync(join(h.modsDir, 'engine-1.0.0.jar')), true);
  assert.equal(existsSync(join(h.modsDir, 'plugin-1.0.0.jar')), true);
  assert.equal(existsSync(join(h.modsDir, 'clean-1.0.0.jar')), true);
  assert.equal(existsSync(join(h.modsDir, 'engine-2.0.0.jar')), false);
  const afterRb = await h.service.getBootstrap();
  assert.equal(afterRb.installed.find((e) => e.projectId === 'engine').versionId, 'engine-1');
  assert.equal(afterRb.installed.find((e) => e.projectId === 'plugin').versionId, 'plugin-1');
});

test('E2E: multi-node candidate (root + auto-dependency) is evaluated by solver and installs fallback with its dependency', async (t) => {
  const h = await makeHarness(t);
  const app = makeProject({ id: 'appmod', title: 'App Mod' });
  const guard = makeProject({ id: 'guardmod', title: 'Guard Mod' });
  const helper = makeProject({ id: 'helperlib', title: 'Helper Lib' });
  h.projects.push(app, guard, helper);

  // Installed: appmod 1.0.0 and guardmod 1.0.0 (guardmod only allows helperlib <2.0.0).
  h.publish(app, 'app-1', '1.0.0', '2025-01-01T00:00:00.000Z');
  h.publish(guard, 'guard-1', '1.0.0', '2025-01-01T00:00:00.000Z', {
    jar: forgeTestJar('guardmod', '1.0.0', [{ id: 'helperlib', mandatory: false, range: '[1.0.0,2.0.0)' }]),
  });

  for (const project of [app, guard]) {
    const inst = await h.service.waitForJob((await h.service.install({ projectId: project.id, versionId: `${project.id.replace('mod', '')}-1` })).id);
    assert.equal(inst.status, 'done', inst.error?.message);
  }

  // helperlib versions (pinned by appmod's required dependencies):
  h.publish(helper, 'helper-15', '1.5.0', '2025-02-01T00:00:00.000Z');
  h.publish(helper, 'helper-20', '2.0.0', '2025-05-01T00:00:00.000Z');

  // appmod 3.0.0 requires helperlib 2.0.0 (conflicts with guardmod 1.0.0!).
  // appmod 2.0.0 requires helperlib 1.5.0 (compatible with guardmod 1.0.0!).
  h.publish(app, 'app-2', '2.0.0', '2025-03-01T00:00:00.000Z', {
    dependencies: [{ project_id: 'helperlib', version_id: 'helper-15', dependency_type: 'required' }],
    jar: forgeTestJar('appmod', '2.0.0', [{ id: 'helperlib', range: '[1.5.0,2.0.0)' }]),
  });
  h.publish(app, 'app-3', '3.0.0', '2025-06-01T00:00:00.000Z', {
    dependencies: [{ project_id: 'helperlib', version_id: 'helper-20', dependency_type: 'required' }],
    jar: forgeTestJar('appmod', '3.0.0', [{ id: 'helperlib', range: '[2.0.0,3.0.0)' }]),
  });

  await h.service.checkUpdates({ force: true });
  const job = await h.service.waitForJob((await h.service.update({ all: true })).id);
  assert.equal(job.status, 'done', job.error?.message);
  assert.equal(job.result.deferred.length, 0);
  assert.equal(job.result.updated.length, 1);
  assert.equal(job.result.updated[0].selectedVersionId, 'app-2');
  assert.equal(job.result.updated[0].usedFallback, true);

  // Both appmod-2.0.0.jar AND its auto-dependency helperlib-1.5.0.jar must be installed!
  assert.equal(existsSync(join(h.modsDir, 'appmod-2.0.0.jar')), true);
  assert.equal(existsSync(join(h.modsDir, 'helperlib-1.5.0.jar')), true);
  assert.equal(existsSync(join(h.modsDir, 'appmod-3.0.0.jar')), false);
  assert.equal(existsSync(join(h.modsDir, 'helperlib-2.0.0.jar')), false);
});

test('E2E: fallback candidate expansion respects stable-only release channel', async (t) => {
  const h = await makeHarness(t);
  const core = makeProject({ id: 'coremod', title: 'Core Mod' });
  const ext = makeProject({ id: 'extmod', title: 'Ext Mod' });
  h.projects.push(core, ext);

  h.publish(core, 'core-1', '1.0.0', '2025-01-01T00:00:00.000Z');
  h.publish(ext, 'ext-1', '1.0.0', '2025-01-01T00:00:00.000Z', {
    jar: forgeTestJar('extmod', '1.0.0', [{ id: 'coremod', range: '[1.0.0,3.0.0)' }]),
  });
  for (const [proj, vid] of [[core, 'core-1'], [ext, 'ext-1']]) {
    const inst = await h.service.waitForJob((await h.service.install({ projectId: proj.id, versionId: vid })).id);
    assert.equal(inst.status, 'done', inst.error?.message);
  }

  // core-3 (release) breaks ext-1; core-25-beta (beta) is compatible; core-2 (release) is compatible.
  // With allowBetaVersions = false, solver MUST skip core-25-beta and install core-2.
  h.publish(core, 'core-2', '2.0.0', '2025-03-01T00:00:00.000Z', { versionType: 'release' });
  h.publish(core, 'core-25-beta', '2.5.0-beta', '2025-04-01T00:00:00.000Z', { versionType: 'beta' });
  h.publish(core, 'core-3', '3.0.0', '2025-06-01T00:00:00.000Z', { versionType: 'release' });

  await h.service.checkUpdates({ force: true });
  const job = await h.service.waitForJob((await h.service.update({ all: true })).id);
  assert.equal(job.status, 'done', job.error?.message);
  assert.equal(job.result.updated.length, 1);
  assert.equal(job.result.updated[0].selectedVersionId, 'core-2');
  assert.equal(existsSync(join(h.modsDir, 'coremod-2.0.0.jar')), true);
  assert.equal(existsSync(join(h.modsDir, 'coremod-2.5.0-beta.jar')), false);
});

test('E2E: exhausting probe/search budget surfaces solverStats.limitReached, warning, and explicit job message', async (t) => {
  // Set maxFallbackDownloads = 0 so conflict expansion immediately hits budget cap.
  const h = await makeHarness(t, { solverLimits: { maxFallbackDownloads: 0 } });
  const engine = makeProject({ id: 'engine', title: 'Engine Core' });
  const plugin = makeProject({ id: 'plugin', title: 'Engine Plugin' });
  const clean = makeProject({ id: 'clean', title: 'Clean Mod' });
  h.projects.push(engine, plugin, clean);

  h.publish(engine, 'engine-1', '1.0.0', '2025-01-01T00:00:00.000Z');
  h.publish(plugin, 'plugin-1', '1.0.0', '2025-01-01T00:00:00.000Z', {
    jar: forgeTestJar('plugin', '1.0.0', [{ id: 'engine', range: '[1.0.0,2.0.0)' }]),
  });
  h.publish(clean, 'clean-1', '1.0.0', '2025-01-01T00:00:00.000Z');

  for (const project of [engine, plugin, clean]) {
    const inst = await h.service.waitForJob((await h.service.install({ projectId: project.id, versionId: `${project.id}-1` })).id);
    assert.equal(inst.status, 'done', inst.error?.message);
  }

  h.publish(engine, 'engine-2', '2.0.0', '2025-03-01T00:00:00.000Z');
  h.publish(engine, 'engine-3', '3.0.0', '2025-06-01T00:00:00.000Z');
  h.publish(plugin, 'plugin-2', '2.0.0', '2025-05-01T00:00:00.000Z', {
    jar: forgeTestJar('plugin', '2.0.0', [{ id: 'engine', range: '[2.0.0,3.0.0)' }]),
  });
  h.publish(clean, 'clean-2', '2.0.0', '2025-06-01T00:00:00.000Z');

  await h.service.checkUpdates({ force: true });
  const job = await h.service.waitForJob((await h.service.update({ all: true })).id);
  assert.equal(job.status, 'done', job.error?.message);

  // Clean mod still updated safely; conflicting pair deferred because probe budget was 0.
  assert.equal(job.result.updated.length, 1);
  assert.equal(job.result.updated[0].title, 'Clean Mod');
  assert.equal(job.result.deferred.length, 2);

  // Must NOT silently claim optimal: solverStats, warnings, and job.message all surface limitReached.
  assert.equal(job.result.solverStats.limitReached, true);
  assert.equal(job.result.solverStats.expansionBudgetHit, true);
  assert.equal(job.result.warnings.some((w) => w.code === 'SOLVER_LIMIT_REACHED'), true);
  assert.ok(job.message.includes('上限'));
});


test('E2E: corrupted fallback candidate fails hash verification before solver and next valid candidate succeeds without rollback', async (t) => {
  const h = await makeHarness(t);
  const engine = makeProject({ id: 'engine', title: 'Engine Core' });
  const plugin = makeProject({ id: 'plugin', title: 'Engine Plugin' });
  h.projects.push(engine, plugin);

  h.publish(engine, 'engine-1', '1.0.0', '2025-01-01T00:00:00.000Z');
  h.publish(plugin, 'plugin-1', '1.0.0', '2025-01-01T00:00:00.000Z', {
    jar: forgeTestJar('plugin', '1.0.0', [{ id: 'engine', range: '[1.0.0,2.0.0)' }]),
  });
  for (const proj of [engine, plugin]) {
    const inst = await h.service.waitForJob((await h.service.install({ projectId: proj.id, versionId: `${proj.id}-1` })).id);
    assert.equal(inst.status, 'done', inst.error?.message);
  }

  // engine-3 conflicts; engine-25 is compatible metadata-wise BUT served with corrupted bytes;
  // engine-2 is valid and compatible!
  h.publish(engine, 'engine-2', '2.0.0', '2025-03-01T00:00:00.000Z');
  const corrupt = h.publish(engine, 'engine-25', '2.5.0', '2025-04-01T00:00:00.000Z');
  h.bodies[corrupt.url] = { bytes: forgeTestJar('engine', '2.5.0-tampered') };
  h.publish(engine, 'engine-3', '3.0.0', '2025-06-01T00:00:00.000Z');
  h.publish(plugin, 'plugin-2', '2.0.0', '2025-05-01T00:00:00.000Z', {
    jar: forgeTestJar('plugin', '2.0.0', [{ id: 'engine', range: '[2.0.0,3.0.0)' }]),
  });

  await h.service.checkUpdates({ force: true });
  const job = await h.service.waitForJob((await h.service.update({ all: true })).id);
  assert.equal(job.status, 'done', job.error?.message);
  assert.equal(job.result.deferred.length, 0);
  assert.equal(job.result.updated.length, 2);
  assert.equal(job.result.updated.find((u) => u.title === 'Engine Core').selectedVersionId, 'engine-2');
  assert.equal(job.result.solverStats.rejectedCorruptCandidates, 1);
  assert.equal(existsSync(join(h.modsDir, 'engine-2.0.0.jar')), true);
  assert.equal(existsSync(join(h.modsDir, 'engine-2.5.0.jar')), false);
  assert.ok(job.message.includes('Engine Core'));
});

test('E2E: second-round expansion resolves conflict introduced by Round 1 fallback against previously clean mod', async (t) => {
  const h = await makeHarness(t);
  const engine = makeProject({ id: 'engine', title: 'Engine Core' });
  const plugin = makeProject({ id: 'plugin', title: 'Engine Plugin' });
  const helper = makeProject({ id: 'helper', title: 'Helper Lib' });
  const bridge = makeProject({ id: 'bridge', title: 'Bridge Mod' });
  h.projects.push(engine, plugin, helper, bridge);

  // Installed: engine 1.0, plugin 1.0 (needs engine [1.0,2.0)), helper 1.0, bridge 1.0 (no dep on helper yet).
  h.publish(engine, 'engine-1', '1.0.0', '2025-01-01T00:00:00.000Z');
  h.publish(plugin, 'plugin-1', '1.0.0', '2025-01-01T00:00:00.000Z', {
    jar: forgeTestJar('plugin', '1.0.0', [{ id: 'engine', range: '[1.0.0,2.0.0)' }]),
  });
  h.publish(helper, 'helper-1', '1.0.0', '2025-01-01T00:00:00.000Z');
  h.publish(bridge, 'bridge-1', '1.0.0', '2025-01-01T00:00:00.000Z');
  for (const proj of [engine, plugin, helper, bridge]) {
    const inst = await h.service.waitForJob((await h.service.install({ projectId: proj.id, versionId: `${proj.id}-1` })).id);
    assert.equal(inst.status, 'done', inst.error?.message);
  }

  // Round 1 latest:
  // - engine 3.0 conflicts with plugin 2.0 (needs engine [2.0,3.0)).
  // - engine 2.0 (fallback) declares optional incompatibility with bridge >= 2.0.0!
  //   Note: engine 3.0 and engine 1.0 have NO reference to bridge, so bridge is in a
  //   completely separate "clean" component in Round 1!
  // - bridge 2.0 (latest) has no conflicts in Round 1, so Round 1 does NOT expand bridge.
  // - Once Round 1 picks engine 2.0 + plugin 2.0, bridge 2.0 is deferred due to engine 2.0!
  // - Round 2 sees bridge deferred, expands bridge to find bridge 1.5 (compatible with engine 2.0!),
  //   and updates ALL FOUR mods!
  h.publish(engine, 'engine-2', '2.0.0', '2025-03-01T00:00:00.000Z', {
    jar: forgeTestJar('engine', '2.0.0', [{ id: 'bridge', mandatory: false, range: '[1.0.0,2.0.0)' }]),
  });
  h.publish(engine, 'engine-3', '3.0.0', '2025-06-01T00:00:00.000Z');
  h.publish(plugin, 'plugin-2', '2.0.0', '2025-05-01T00:00:00.000Z', {
    jar: forgeTestJar('plugin', '2.0.0', [{ id: 'engine', range: '[2.0.0,3.0.0)' }]),
  });
  h.publish(helper, 'helper-2', '2.0.0', '2025-06-01T00:00:00.000Z');
  h.publish(bridge, 'bridge-15', '1.5.0', '2025-03-01T00:00:00.000Z');
  h.publish(bridge, 'bridge-2', '2.0.0', '2025-06-01T00:00:00.000Z');

  await h.service.checkUpdates({ force: true });
  const job = await h.service.waitForJob((await h.service.update({ all: true })).id);
  assert.equal(job.status, 'done', job.error?.message);
  assert.equal(job.result.deferred.length, 0);
  assert.equal(job.result.updated.length, 4);
  assert.equal(job.result.solverStats.expansionRounds, 2);
  assert.equal(job.result.updated.find((u) => u.title === 'Engine Core').selectedVersionId, 'engine-2');
  assert.equal(job.result.updated.find((u) => u.title === 'Bridge Mod').selectedVersionId, 'bridge-15');
  assert.equal(existsSync(join(h.modsDir, 'engine-2.0.0.jar')), true);
  assert.equal(existsSync(join(h.modsDir, 'bridge-1.5.0.jar')), true);
  assert.equal(existsSync(join(h.modsDir, 'helper-2.0.0.jar')), true);
  assert.equal(existsSync(join(h.modsDir, 'plugin-2.0.0.jar')), true);
});
