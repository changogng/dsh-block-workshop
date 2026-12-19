import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathExists } from '../lib/fs-utils.js';
import { FakeModrinth, makeFakeFetch, makeJar, makeProject, makeService, makeVersion } from './helpers.mjs';

async function createIsolatedVersion(gameDir, versionId, mcVersion = '1.21.1') {
  const versionDir = join(gameDir, 'versions', versionId);
  await mkdir(join(versionDir, 'mods'), { recursive: true });
  await writeFile(join(versionDir, `${versionId}.json`), JSON.stringify({
    id: versionId,
    inheritsFrom: mcVersion,
    libraries: [{ name: 'net.fabricmc:fabric-loader:0.16.0' }],
  }));
  return versionDir;
}

test('multi-version isolation: getBootstrap, checkUpdates, install, uninstall, and snapshot restore never leak across isolated versions in the same .minecraft', async (t) => {
  const almanac = makeProject({ id: 'almanac', title: 'Almanac' });
  const attrFix = makeProject({ id: 'attrfix', title: 'AttributeFix' });
  const shared = makeProject({ id: 'shared-mod', title: 'Shared Mod' });
  const zshzMod = makeProject({ id: 'zshz-only', title: 'Zshz Only' });

  const files = {
    almanacV1: makeJar('almanac-1.0'),
    almanacV2: makeJar('almanac-2.0'),
    attrV1: makeJar('attrfix-1.0'),
    attrV2: makeJar('attrfix-2.0'),
    sharedV1: makeJar('shared-1.0'),
    sharedV2: makeJar('shared-2.0'),
    zshzV1: makeJar('zshz-1.0'),
    zshzV2: makeJar('zshz-2.0'),
  };
  const urls = {
    almanacV1: 'https://cdn.modrinth.com/data/almanac/almanac-1.0.jar',
    almanacV2: 'https://cdn.modrinth.com/data/almanac/almanac-2.0.jar',
    attrV1: 'https://cdn.modrinth.com/data/attrfix/attrfix-1.0.jar',
    attrV2: 'https://cdn.modrinth.com/data/attrfix/attrfix-2.0.jar',
    sharedV1: 'https://cdn.modrinth.com/data/shared-mod/shared-1.0.jar',
    sharedV2: 'https://cdn.modrinth.com/data/shared-mod/shared-2.0.jar',
    zshzV1: 'https://cdn.modrinth.com/data/zshz-only/zshz-1.0.jar',
    zshzV2: 'https://cdn.modrinth.com/data/zshz-only/zshz-2.0.jar',
  };

  const versions = [
    makeVersion(almanac, 'almanac-v1', { date: '2025-01-01T00:00:00Z', versionNumber: '1.0.0', file: { filename: 'almanac-1.0.jar', url: urls.almanacV1, bytes: files.almanacV1 } }),
    makeVersion(almanac, 'almanac-v2', { date: '2025-02-01T00:00:00Z', versionNumber: '2.0.0', file: { filename: 'almanac-2.0.jar', url: urls.almanacV2, bytes: files.almanacV2 } }),
    makeVersion(attrFix, 'attrfix-v1', { date: '2025-01-01T00:00:00Z', versionNumber: '1.0.0', file: { filename: 'attrfix-1.0.jar', url: urls.attrV1, bytes: files.attrV1 } }),
    makeVersion(attrFix, 'attrfix-v2', { date: '2025-02-01T00:00:00Z', versionNumber: '2.0.0', file: { filename: 'attrfix-2.0.jar', url: urls.attrV2, bytes: files.attrV2 } }),
    makeVersion(shared, 'shared-v1', { date: '2025-01-01T00:00:00Z', versionNumber: '1.0.0', file: { filename: 'shared-1.0.jar', url: urls.sharedV1, bytes: files.sharedV1 } }),
    makeVersion(shared, 'shared-v2', { date: '2025-02-01T00:00:00Z', versionNumber: '2.0.0', file: { filename: 'shared-2.0.jar', url: urls.sharedV2, bytes: files.sharedV2 } }),
    makeVersion(zshzMod, 'zshz-v1', { date: '2025-01-01T00:00:00Z', versionNumber: '1.0.0', file: { filename: 'zshz-1.0.jar', url: urls.zshzV1, bytes: files.zshzV1 } }),
    makeVersion(zshzMod, 'zshz-v2', { date: '2025-02-01T00:00:00Z', versionNumber: '2.0.0', file: { filename: 'zshz-2.0.jar', url: urls.zshzV2, bytes: files.zshzV2 } }),
  ];

  const bodies = Object.fromEntries(Object.entries(urls).map(([k, u]) => [u, { bytes: files[k] }]));
  const modrinth = new FakeModrinth({ projects: [almanac, attrFix, shared, zshzMod], versions });
  const { service, gameDir } = await makeService(t, { modrinth, fetchImpl: makeFakeFetch(bodies).fetchImpl });

  // Version A (default 1.21.1-fabric): drop 3 v1 mods and adopt them
  const packAModsDir = join(gameDir, 'versions', '1.21.1-fabric', 'mods');
  await writeFile(join(packAModsDir, 'almanac-1.0.jar'), files.almanacV1);
  await writeFile(join(packAModsDir, 'attrfix-1.0.jar'), files.attrV1);
  await writeFile(join(packAModsDir, 'shared-1.0.jar'), files.sharedV1);
  const adoptedA = await service.adoptExisting();
  assert.equal(adoptedA.adopted.length, 3);
  const almanacEntryId = adoptedA.adopted.find((e) => e.projectId === 'almanac').id;

  // Version B (zshz) inside the SAME .minecraft directory: 1 enabled .jar + 2 .jar.disabled
  const zshzDir = await createIsolatedVersion(gameDir, 'zshz');
  await writeFile(join(zshzDir, 'mods', 'zshz-1.0.jar'), files.zshzV1);
  await writeFile(join(zshzDir, 'mods', 'disabled-one.jar.disabled'), files.almanacV1);
  await writeFile(join(zshzDir, 'mods', 'disabled-two.jar.disabled'), files.attrV1);

  // Switch active version to zshz and adopt
  await service.setSettings({ versionId: 'zshz' });
  const adoptedB = await service.adoptExisting();
  assert.equal(adoptedB.adopted.length, 1);

  // 1. getBootstrap() on zshz must show ONLY zshz's 1 enabled mod (NOT 4, and NOT .jar.disabled!)
  const bootB = await service.getBootstrap();
  assert.equal(bootB.installed.length, 1);
  assert.equal(bootB.installed[0].projectId, 'zshz-only');
  assert.equal(bootB.inventory.mods.total, 1);
  assert.equal(bootB.inventory.mods.tracked, 1);

  // 2. checkUpdates() on zshz must return ONLY zshz-only (ZERO updates from 1.21.1-fabric!)
  const updatesB = await service.checkUpdates();
  assert.equal(updatesB.updates.length, 1);
  assert.equal(updatesB.updates[0].projectId, 'zshz-only');

  // 3. Installing shared-mod into zshz must NOT touch 1.21.1-fabric/mods/shared-1.0.jar
  const planShared = await service.planInstall({ projectId: 'shared-mod', kind: 'mod' });
  assert.deepEqual(planShared.nodes[0].replaceEntryIds, []);
  const installJob = await service.install({ projectId: 'shared-mod', kind: 'mod' });
  await service.jobs.get(installJob.id).promise;
  assert.equal(service.getJob(installJob.id).status, 'done');
  assert.equal(await pathExists(join(packAModsDir, 'shared-1.0.jar')), true);
  assert.equal(await pathExists(join(zshzDir, 'mods', 'shared-2.0.jar')), true);

  // 4. Attempting to uninstall Version A's entry while connected to zshz must NOT delete it
  const crossRemove = await service.uninstall([almanacEntryId]);
  await service.jobs.get(crossRemove.id).promise;
  assert.equal(await pathExists(join(packAModsDir, 'almanac-1.0.jar')), true);

  // 5. Updating zshz and restoring its snapshot must NOT wipe Version A's ledger entries
  const updateJobB = await service.update({ all: true });
  await service.jobs.get(updateJobB.id).promise;
  const doneUpdateB = service.getJob(updateJobB.id);
  assert.equal(doneUpdateB.status, 'done');
  assert.equal(await pathExists(join(zshzDir, 'mods', 'zshz-2.0.jar')), true);

  const restoreJobB = await service.restoreSnapshot(doneUpdateB.result.snapshot.id);
  await service.jobs.get(restoreJobB.id).promise;
  assert.equal(service.getJob(restoreJobB.id).status, 'done');
  assert.equal(await pathExists(join(zshzDir, 'mods', 'zshz-1.0.jar')), true);

  // 6. Switch back to Version A: all 3 entries and all 3 updates must still be completely intact!
  await service.setSettings({ versionId: '1.21.1-fabric' });
  const bootA = await service.getBootstrap();
  assert.equal(bootA.installed.length, 3);
  assert.deepEqual(bootA.installed.map((e) => e.projectId).sort(), ['almanac', 'attrfix', 'shared-mod']);
  const updatesA = await service.checkUpdates();
  assert.equal(updatesA.updates.length, 3);
  assert.deepEqual(updatesA.updates.map((u) => u.projectId).sort(), ['almanac', 'attrfix', 'shared-mod']);
});
