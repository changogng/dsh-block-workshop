import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { ROUTE_PREFIX } from '../lib/constants.js';
import { createRouteHandler } from '../lib/routes.js';
import { createMinecraftTool } from '../lib/tool.js';
import { makeJar, makeService, makeZip } from './helpers.mjs';

async function startServer(t, service) {
  const handler = createRouteHandler(service);
  const server = createServer((req, res) => { void handler(req, res); });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => new Promise((resolve) => server.close(resolve)));
  const { port } = server.address();
  return { base: `http://127.0.0.1:${port}`, origin: `http://127.0.0.1:${port}` };
}

test('v2.3: mods can be disabled (.jar.disabled) and re-enabled without removing them; remove still works on disabled mods', async (t) => {
  const { service, gameDir } = await makeService(t);
  const versionDir = join(gameDir, 'versions', '1.21.1-fabric');
  const modsDir = join(versionDir, 'mods');
  await writeFile(join(modsDir, 'mod-a.jar'), makeJar('mod-a'));
  await writeFile(join(modsDir, 'mod-b.jar'), makeJar('mod-b'));
  await writeFile(join(modsDir, 'mod-c.jar'), makeJar('mod-c'));
  await service.adoptExisting();
  let boot = await service.getBootstrap();
  assert.equal(boot.installed.length, 3);
  const byTitle = (title) => boot.installed.find((entry) => entry.title === title);
  const entryA = byTitle('test-mod-a') ?? boot.installed.find((entry) => entry.fileName === 'mod-a.jar');
  const entryB = byTitle('test-mod-b') ?? boot.installed.find((entry) => entry.fileName === 'mod-b.jar');
  const entryC = byTitle('test-mod-c') ?? boot.installed.find((entry) => entry.fileName === 'mod-c.jar');
  assert.ok(entryA && entryB && entryC);

  // Disable A: file is renamed, not deleted or moved to backups.
  const disableJob = await service.disableMods([entryA.id]);
  const disabled = await service.waitForJob(disableJob.id);
  assert.equal(disabled.status, 'done', disabled.error?.message);
  assert.equal(disabled.result.disabled.length, 1);
  assert.equal(existsSync(join(modsDir, 'mod-a.jar')), false);
  assert.equal(existsSync(join(modsDir, 'mod-a.jar.disabled')), true);
  assert.equal(existsSync(join(modsDir, 'mod-b.jar')), true);

  boot = await service.getBootstrap();
  let entryAfter = boot.installed.find((entry) => entry.id === entryA.id);
  assert.equal(entryAfter.disabled, true);
  assert.equal(entryAfter.exists, true);
  assert.match(entryAfter.relativePath, /mod-a\.jar\.disabled$/u);
  assert.ok(entryAfter.disabledAt);
  assert.equal(boot.inventory.mods.tracked, 3);
  assert.equal(boot.inventory.mods.total, 3);

  // Disabled mods are skipped (not updated) while disabled.
  const updates = await service.checkUpdates();
  assert.ok(updates.skipped.some((item) => item.entryId === entryA.id && item.reason === 'disabled'));

  // Conflict: an enabled file with the same name blocks re-enabling.
  await writeFile(join(modsDir, 'mod-a.jar'), Buffer.from('conflict'));
  const conflictJob = await service.enableMods([entryA.id]);
  const conflict = await service.waitForJob(conflictJob.id);
  assert.equal(conflict.status, 'error');
  assert.equal(conflict.error?.code, 'ENABLE_CONFLICT');
  assert.equal(await readFile(join(modsDir, 'mod-a.jar'), 'utf8'), 'conflict');
  assert.equal(existsSync(join(modsDir, 'mod-a.jar.disabled')), true);
  assert.equal((await service.getBootstrap()).installed.find((entry) => entry.id === entryA.id).disabled, true);

  // Remove the conflicting file and re-enable; ledger returns to the enabled path.
  await rm(join(modsDir, 'mod-a.jar'), { force: true });
  const enableJob = await service.enableMods([entryA.id]);
  const enabled = await service.waitForJob(enableJob.id);
  assert.equal(enabled.status, 'done', enabled.error?.message);
  assert.equal(enabled.result.enabled.length, 1);
  assert.equal(existsSync(join(modsDir, 'mod-a.jar')), true);
  assert.equal(existsSync(join(modsDir, 'mod-a.jar.disabled')), false);
  entryAfter = (await service.getBootstrap()).installed.find((entry) => entry.id === entryA.id);
  assert.equal(entryAfter.disabled, false);
  assert.equal(entryAfter.relativePath, entryA.relativePath.replace(/\.disabled$/u, ''));

  // Removing a disabled entry still backs up the .jar.disabled file.
  const disableBJob = await service.disableMods([entryB.id]);
  assert.equal((await service.waitForJob(disableBJob.id)).status, 'done');
  const removeJob = await service.uninstall([entryB.id]);
  const removed = await service.waitForJob(removeJob.id);
  assert.equal(removed.status, 'done', removed.error?.message);
  assert.equal(removed.result.removed.length, 1);
  assert.ok(removed.result.backupDir);
  assert.equal(existsSync(join(modsDir, 'mod-b.jar.disabled')), false);
  assert.equal(existsSync(join(removed.result.backupDir, `${entryB.relativePath}.disabled`)), true);

  // Non-mod entries cannot be disabled, and an enable conflict rolls the ledger back cleanly.
  await mkdir(join(versionDir, 'shaderpacks'), { recursive: true });
  await writeFile(join(versionDir, 'shaderpacks', 'pack.zip'), makeZip({ 'pack.mcmeta': '{}' }));
  await service.adoptExisting();
  boot = await service.getBootstrap();
  const shader = boot.installed.find((entry) => entry.kind === 'shader');
  if (shader) {
    const shaderJob = await service.disableMods([shader.id]);
    const shaderDone = await service.waitForJob(shaderJob.id);
    assert.equal(shaderDone.status, 'done');
    assert.equal(shaderDone.result.skipped[0].reason, 'not-a-mod');
    assert.equal(existsSync(join(versionDir, 'shaderpacks', 'pack.zip')), true);
  }
});

test('v2.3: disable/enable roll back the rename and ledger entry when the state save fails', async (t) => {
  const { service, gameDir } = await makeService(t);
  const versionDir = join(gameDir, 'versions', '1.21.1-fabric');
  const modsDir = join(versionDir, 'mods');
  await writeFile(join(modsDir, 'rollback-mod.jar'), makeJar('rollback-mod'));
  await service.adoptExisting();
  let boot = await service.getBootstrap();
  const entry = boot.installed.find((item) => item.fileName === 'rollback-mod.jar');
  assert.ok(entry);

  const originalSave = service._queueStateSave.bind(service);
  let failNextSave = true;
  service._queueStateSave = async () => {
    if (failNextSave) {
      failNextSave = false;
      throw new Error('simulated disk full');
    }
    return originalSave();
  };
  const job = await service.disableMods([entry.id]);
  const failed = await service.waitForJob(job.id);
  assert.equal(failed.status, 'error');
  assert.equal(existsSync(join(modsDir, 'rollback-mod.jar')), true);
  assert.equal(existsSync(join(modsDir, 'rollback-mod.jar.disabled')), false);
  boot = await service.getBootstrap();
  const restored = boot.installed.find((item) => item.id === entry.id);
  assert.equal(restored.disabled, false);
  assert.equal(restored.relativePath, entry.relativePath);
});

test('v2.3: disable/enable are exposed through the agent tool and HTTP routes', async (t) => {
  const { service, gameDir } = await makeService(t);
  const versionDir = join(gameDir, 'versions', '1.21.1-fabric');
  const modsDir = join(versionDir, 'mods');
  await writeFile(join(modsDir, 'tool-mod.jar'), makeJar('tool-mod'));
  await service.adoptExisting();
  let boot = await service.getBootstrap();
  const entry = boot.installed.find((item) => item.fileName === 'tool-mod.jar');
  const tool = createMinecraftTool(service);

  const toolDisabled = await tool.execute({ action: 'disable_mod', entry_ids: [entry.id] });
  assert.equal(toolDisabled.ok, true);
  assert.equal(toolDisabled.data.status, 'done');
  assert.equal(toolDisabled.data.result.disabled.length, 1);
  assert.match(toolDisabled.data.result.disabled[0].relativePath, /\.jar\.disabled$/u);
  const toolEnabled = await tool.execute({ action: 'enable_mod', entry_ids: [entry.id] });
  assert.equal(toolEnabled.ok, true);
  assert.equal(toolEnabled.data.result.enabled.length, 1);
  assert.equal(existsSync(join(modsDir, 'tool-mod.jar')), true);

  const { base, origin } = await startServer(t, service);
  const post = async (path, body) => {
    const res = await fetch(`${base}${ROUTE_PREFIX}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: origin },
      body: JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };
  const index = await (await fetch(`${base}${ROUTE_PREFIX}/`)).json();
  assert.ok(index.data.endpoints.includes('disable'));
  assert.ok(index.data.endpoints.includes('enable'));
  const viaRoute = await post('/disable', { entryIds: [entry.id] });
  assert.equal(viaRoute.status, 200);
  assert.equal((await service.waitForJob(viaRoute.body.data.id)).result.disabled.length, 1);
  const viaRouteEnable = await post('/enable', { entryIds: [entry.id] });
  assert.equal(viaRouteEnable.status, 200);
  assert.equal((await service.waitForJob(viaRouteEnable.body.data.id)).result.enabled.length, 1);
});
