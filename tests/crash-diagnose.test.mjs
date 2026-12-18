import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, utimes, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { diagnosePostUpdateCrash } from '../lib/crash-diagnose.js';
import { testTempDir } from './helpers.mjs';

test('diagnosePostUpdateCrash attributes MixinApplyError with file, line number, confidence, and ignores pre-update reports', async (t) => {
  const installRoot = await testTempDir(t);
  await mkdir(join(installRoot, 'crash-reports'), { recursive: true });
  await mkdir(join(installRoot, 'logs'), { recursive: true });

  const oldCrashPath = join(installRoot, 'crash-reports', 'crash-2025-01-01-old.txt');
  await writeFile(oldCrashPath, 'MixinApplyError: mixins.oldmod.json from mod oldmod\n', 'utf8');
  const oldTime = new Date('2025-01-01T00:00:00Z');
  await utimes(oldCrashPath, oldTime, oldTime);

  const snapshotTime = new Date('2025-06-01T12:00:00Z');
  const newCrashPath = join(installRoot, 'crash-reports', 'crash-2025-06-01-new.txt');
  const crashBody = [
    '---- Minecraft Crash Report ----',
    'Time: 2025-06-01 12:05:00',
    'Description: Initializing game',
    'org.spongepowered.asm.mixin.transformer.throwables.MixinTransformerError: An unexpected critical error was encountered',
    'Caused by: org.spongepowered.asm.mixin.injection.throwables.InvalidInjectionException: Critical injection failure on com.tacz.guns.client.renderer.GunRenderer in mixins.arcana.json from mod arcana',
    'Suspected Mods: Arcana (arcana), Timeless and Classics Zero (tacz)',
  ].join('\n');
  await writeFile(newCrashPath, crashBody, 'utf8');
  const newTime = new Date('2025-06-01T12:05:00Z');
  await utimes(newCrashPath, newTime, newTime);

  const report = await diagnosePostUpdateCrash({
    installRoot,
    sinceTimestamp: snapshotTime.toISOString(),
    recentUpdates: [{ title: 'TACZ', modId: 'tacz', versionNumber: '1.1.4' }],
    snapshotId: 'snap-test-123',
  });

  assert.equal(report.readOnly, true);
  assert.equal(report.found, true);
  // Old crash report BEFORE snapshotTime must be ignored.
  assert.equal(report.reportsChecked.some((r) => r.file.includes('old')), false);
  assert.equal(report.reportsChecked.some((r) => r.file === 'crash-reports/crash-2025-06-01-new.txt'), true);
  assert.equal(report.recommendedRollbackSnapshotId, 'snap-test-123');

  const mixinFinding = report.findings.find((f) => f.culpritModId === 'arcana');
  assert.ok(mixinFinding);
  assert.equal(mixinFinding.confidence, 'high');
  assert.equal(mixinFinding.mixinConfig, 'mixins.arcana.json');
  assert.equal(mixinFinding.file, 'crash-reports/crash-2025-06-01-new.txt');
  assert.equal(mixinFinding.line, 4);
  assert.ok(mixinFinding.relatedUpdates.some((u) => u.modId === 'tacz'));
  assert.ok(report.suspectedMods.includes('Arcana (arcana)'));
});
