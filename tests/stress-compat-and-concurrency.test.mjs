import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { deflateRawSync } from 'node:zlib';
import { createRouteHandler } from '../lib/routes.js';
import { PclBoxService } from '../lib/service.js';
import {
  annotationIssues,
  evaluateFabricPredicate,
  evaluateVersionRange,
  newModCompatibilityIssues,
  readModJarInfo,
} from '../lib/mod-compat.js';
import {
  FakeModrinth,
  makeFakeFetch,
  makeJar,
  makeProject,
  makeService,
  makeVersion,
  makeZip,
} from './helpers.mjs';

function u1(value) { return Buffer.from([value]); }
function u2(value) { const data = Buffer.alloc(2); data.writeUInt16BE(value); return data; }
function u4(value) { const data = Buffer.alloc(4); data.writeUInt32BE(value >>> 0); return data; }
function utf8(value) { const data = Buffer.from(value, 'utf8'); return Buffer.concat([u1(1), u2(data.length), data]); }
function classInfo(nameIndex) { return Buffer.concat([u1(7), u2(nameIndex)]); }

/**
 * Builds a realistic JVM .class file with a ConstantValue field and a Code-attributed
 * method BEFORE the class-level RuntimeVisibleAnnotations table, so any offset bug in
 * skipClassMember corrupts @Mod parsing.
 */
function modClassWithFieldsAndMethods(annotationId) {
  const pool = [
    null,
    utf8('com/example/RealMod'),                  // 1
    classInfo(1),                                 // 2
    utf8('java/lang/Object'),                     // 3
    classInfo(3),                                 // 4
    utf8('MOD_ID'),                               // 5 field name
    utf8('Ljava/lang/String;'),                   // 6 field descriptor
    utf8('ConstantValue'),                        // 7 field attr name
    utf8('init'),                                 // 8 method name
    utf8('()V'),                                  // 9 method descriptor
    utf8('Code'),                                 // 10 method attr name
    utf8('Lnet/minecraftforge/fml/common/Mod;'),  // 11 annotation descriptor
    utf8('value'),                                // 12 annotation key
    utf8(annotationId),                           // 13 annotation value
    utf8('RuntimeVisibleAnnotations'),            // 14 class attr name
  ];
  // 1 field with a 2-byte ConstantValue attribute
  const fieldAttr = Buffer.concat([u2(7), u4(2), u2(13)]);
  const field = Buffer.concat([u2(0x0019), u2(5), u2(6), u2(1), fieldAttr]);
  // 1 method with a 13-byte Code attribute (max_stack=1, max_locals=1, code_len=1 (return), exc=0, attrs=0)
  const codeBody = Buffer.concat([u2(1), u2(1), u4(1), u1(0xb1), u2(0), u2(0)]);
  const methodAttr = Buffer.concat([u2(10), u4(codeBody.length), codeBody]);
  const method = Buffer.concat([u2(0x0001), u2(8), u2(9), u2(1), methodAttr]);
  // Class RuntimeVisibleAnnotations with @Mod(value = annotationId)
  const annotations = Buffer.concat([u2(1), u2(11), u2(1), u2(12), Buffer.from('s'), u2(13)]);
  const classAttr = Buffer.concat([u2(14), u4(annotations.length), annotations]);
  return Buffer.concat([
    u4(0xcafebabe), u2(0), u2(52), u2(pool.length),
    ...pool.slice(1),
    u2(0x21), u2(2), u2(4),
    u2(0),                // interfaces_count = 0
    u2(1), field,         // fields_count = 1
    u2(1), method,        // methods_count = 1
    u2(1), classAttr,     // attributes_count = 1
  ]);
}

function forgeToml({ modId, version, dependencies = [] }) {
  const lines = [
    'modLoader="javafml"',
    'loaderVersion="[47,)"',
    'license="MIT"',
    '[[mods]]',
    `modId="${modId}"`,
    `version="${version}"`,
    `displayName="${modId}"`,
  ];
  for (const dependency of dependencies) {
    lines.push(`[[dependencies.${modId}]]`);
    lines.push(`modId="${dependency.id}"`);
    lines.push(`mandatory=${dependency.mandatory === false ? 'false' : 'true'}`);
    lines.push(`versionRange="${dependency.range}"`);
  }
  return `${lines.join('\n')}\n`;
}

function makeDeflatedZip(entries) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  // Minimal CRC32 for test fixture generation
  const crcTable = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    crcTable[i] = c >>> 0;
  }
  const crc32 = (buf) => {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i += 1) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  for (const [name, raw] of Object.entries(entries)) {
    const nameBuf = Buffer.from(name, 'utf8');
    const data = Buffer.isBuffer(raw) ? raw : Buffer.from(raw, 'utf8');
    const compressed = deflateRawSync(data, { level: 9 });
    const crc = crc32(data);
    const local = Buffer.alloc(30 + nameBuf.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    nameBuf.copy(local, 30);
    locals.push(local, compressed);

    const central = Buffer.alloc(46 + nameBuf.length);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0, 8);
    central.writeUInt16LE(8, 10);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(compressed.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt32LE(offset, 42);
    nameBuf.copy(central, 46);
    centrals.push(central);
    offset += local.length + compressed.length;
  }
  const centralBuf = Buffer.concat(centrals);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(centrals.length, 8);
  eocd.writeUInt16LE(centrals.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, centralBuf, eocd]);
}

async function startServer(t, service, options = {}) {
  const handler = createRouteHandler(service, options);
  const server = createServer((req, res) => { void handler(req, res); });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => new Promise((resolve) => server.close(resolve)));
  const address = server.address();
  return { base: `http://127.0.0.1:${address.port}`, origin: `http://127.0.0.1:${address.port}` };
}

test('stress compat: Fabric caret, tilde, OR disjunctions, +build metadata, wildcards, and unknown operators', () => {
  // Caret (^) ranges
  assert.equal(evaluateFabricPredicate('^1.2.3', '1.2.3'), 'ok');
  assert.equal(evaluateFabricPredicate('^1.2.3', '1.9.4+mc1.21.1'), 'ok');
  assert.equal(evaluateFabricPredicate('^1.2.3', '1.2.2'), 'incompatible');
  assert.equal(evaluateFabricPredicate('^1.2.3', '2.0.0'), 'incompatible');
  assert.equal(evaluateFabricPredicate('^0.2.3', '0.2.9'), 'ok');
  assert.equal(evaluateFabricPredicate('^0.2.3', '0.3.0'), 'incompatible');
  assert.equal(evaluateFabricPredicate('^0.0.3', '0.0.3'), 'ok');
  assert.equal(evaluateFabricPredicate('^0.0.3', '0.0.4'), 'incompatible');

  // Tilde (~) ranges
  assert.equal(evaluateFabricPredicate('~1.2.3', '1.2.9'), 'ok');
  assert.equal(evaluateFabricPredicate('~1.2.3', '1.3.0'), 'incompatible');
  assert.equal(evaluateFabricPredicate('~1.2', '1.2.5'), 'ok');
  assert.equal(evaluateFabricPredicate('~1.2', '1.3.0'), 'incompatible');
  assert.equal(evaluateFabricPredicate('~1', '1.9.0'), 'ok');
  assert.equal(evaluateFabricPredicate('~1', '2.0.0'), 'incompatible');

  // SemVer +build metadata ignored in equality and range comparisons
  assert.equal(evaluateFabricPredicate('=0.6.0', '0.6.0+mc1.21.1'), 'ok');
  assert.equal(evaluateFabricPredicate('>=0.6.0 <0.7.0', '0.6.0+mc1.21.1'), 'ok');
  assert.equal(evaluateFabricPredicate('0.6.0', '0.6.0+fabric.20250101'), 'ok');
  assert.equal(evaluateVersionRange('[1.0.0,1.0.0]', '1.0.0+mc1.21.1'), 'ok');

  // OR (||) clauses and wildcards
  assert.equal(evaluateFabricPredicate('^1.0.0 || ^2.0.0', '2.4.1'), 'ok');
  assert.equal(evaluateFabricPredicate('^1.0.0 || ^2.0.0', '3.0.0'), 'incompatible');
  assert.equal(evaluateFabricPredicate('1.2.x', '1.2.8'), 'ok');
  assert.equal(evaluateFabricPredicate('1.2.x', '1.3.0'), 'incompatible');
  assert.equal(evaluateFabricPredicate('*', '0.0.1-alpha'), 'ok');

  // Unknown leading operator returns 'unknown' instead of silently matching exact '='
  assert.equal(evaluateFabricPredicate('!==1.0.0', '1.0.0'), 'unknown');
  assert.equal(evaluateFabricPredicate('??1.2.0', '1.2.0'), 'unknown');
});

test('stress compat: fabric.mod.json array predicates act as OR disjunctions for depends and breaks', () => {
  const consumer = readModJarInfo(makeZip({
    'fabric.mod.json': JSON.stringify({
      schemaVersion: 1,
      id: 'consumer',
      version: '1.0.0',
      depends: {
        sharedlib: ['^1.2.0', '^2.0.0'],
      },
      breaks: {
        badmod: ['<1.0.0', '>=3.0.0'],
      },
    }),
  }), 'consumer-1.0.0.jar');

  const libV2 = readModJarInfo(makeZip({
    'fabric.mod.json': JSON.stringify({ schemaVersion: 1, id: 'sharedlib', version: '2.3.1+mc1.21.1' }),
  }), 'sharedlib-2.3.1.jar');

  const badOk = readModJarInfo(makeZip({
    'fabric.mod.json': JSON.stringify({ schemaVersion: 1, id: 'badmod', version: '2.0.0' }),
  }), 'badmod-2.0.0.jar');

  const badBroken = readModJarInfo(makeZip({
    'fabric.mod.json': JSON.stringify({ schemaVersion: 1, id: 'badmod', version: '3.1.0' }),
  }), 'badmod-3.1.0.jar');

  // Satisfied by second OR branch (^2.0.0) and badmod 2.0.0 is outside breaks
  assert.deepEqual(newModCompatibilityIssues([], [consumer, libV2, badOk]), []);

  // badmod 3.1.0 triggers the second OR branch of breaks (>=3.0.0)
  const issues = newModCompatibilityIssues([badOk], [consumer, libV2, badBroken]);
  assert.equal(issues.length, 1);
  assert.equal(issues[0].kind, 'conflict');
  assert.equal(issues[0].dependency, 'badmod');
});

test('stress compat: real JVM .class with fields and Code-attributed methods scans @Mod accurately', () => {
  const mismatchedJar = makeZip({
    'META-INF/mods.toml': forgeToml({ modId: 'declared_mod', version: '1.0.0' }),
    'com/example/RealMod.class': modClassWithFieldsAndMethods('actual_annotation_mod'),
  });
  const info = readModJarInfo(mismatchedJar, 'real-mod.jar');
  assert.equal(info.annotationMismatches.length, 1);
  assert.equal(info.annotationMismatches[0].annotationId, 'actual_annotation_mod');
  assert.deepEqual(info.annotationMismatches[0].declaredIds, ['declared_mod']);
  const issues = annotationIssues([info]);
  assert.equal(issues.length, 1);
  assert.equal(issues[0].kind, 'annotation');
  assert.equal(issues[0].annotationId, 'actual_annotation_mod');
});

test('stress compat: nested JarJar multi-copy resolution, depth cap, corrupt sibling resilience, and 128 MiB decompression budget', () => {
  // 1. Multi-copy resolution: top-level corelib 2.0.0 + nested JarJar corelib 1.0.0
  const nestedOldCore = makeZip({
    'META-INF/mods.toml': forgeToml({ modId: 'corelib', version: '1.0.0' }),
  });
  const hostWithNested = readModJarInfo(makeZip({
    'META-INF/mods.toml': forgeToml({ modId: 'hostmod', version: '1.0.0' }),
    'META-INF/jarjar/corelib-1.0.0.jar': nestedOldCore,
    'META-INF/jarjar/corrupt.jar': Buffer.from('not-a-valid-zip-payload'),
  }), 'hostmod.jar');
  const topCore = readModJarInfo(makeZip({
    'META-INF/mods.toml': forgeToml({ modId: 'corelib', version: '2.0.0' }),
  }), 'corelib-2.0.0.jar');
  const consumer = readModJarInfo(makeZip({
    'META-INF/mods.toml': forgeToml({
      modId: 'consumer',
      version: '1.0.0',
      dependencies: [{ id: 'corelib', range: '[2.0.0,)' }],
    }),
  }), 'consumer.jar');

  // Hostmod still parsed valid nested corelib despite corrupt.jar sibling
  assert.ok(hostWithNested.mods.some((m) => m.id === 'corelib' && m.nested));
  // Consumer's [2.0.0,) is satisfied by top-level corelib 2.0.0 without false conflict from nested 1.0.0
  assert.deepEqual(newModCompatibilityIssues([], [hostWithNested, topCore, consumer]), []);

  // 2. Depth cap: depth 0 -> depth 1 -> depth 2 -> depth 3 (depth 3 must be skipped)
  const d3 = makeZip({ 'META-INF/mods.toml': forgeToml({ modId: 'depth3', version: '1.0.0' }) });
  const d2 = makeZip({
    'META-INF/mods.toml': forgeToml({ modId: 'depth2', version: '1.0.0' }),
    'META-INF/jarjar/d3.jar': d3,
  });
  const d1 = makeZip({
    'META-INF/mods.toml': forgeToml({ modId: 'depth1', version: '1.0.0' }),
    'META-INF/jarjar/d2.jar': d2,
  });
  const d0 = readModJarInfo(makeZip({
    'META-INF/mods.toml': forgeToml({ modId: 'depth0', version: '1.0.0' }),
    'META-INF/jarjar/d1.jar': d1,
  }), 'depth0.jar');
  const parsedIds = new Set(d0.mods.map((m) => m.id));
  assert.equal(parsedIds.has('depth0'), true);
  assert.equal(parsedIds.has('depth1'), true);
  assert.equal(parsedIds.has('depth2'), true);
  assert.equal(parsedIds.has('depth3'), false);

  // 3. Cumulative nested JarJar decompression budget (128 MiB cap across multiple deflated nested jars)
  // Each nested jar is a highly-compressible 30 MiB uncompressed JAR (~35 KiB deflated).
  // 6 of them = 180 MiB uncompressed; budget must stop after 4 (120 MiB <= 128 MiB) without OOM.
  const padPayload = Buffer.alloc(30 * 1024 * 1024, 0);
  const outerEntries = { 'META-INF/mods.toml': forgeToml({ modId: 'outer_bomb', version: '1.0.0' }) };
  for (let i = 0; i < 6; i += 1) {
    const innerJar = makeDeflatedZip({
      'META-INF/mods.toml': forgeToml({ modId: `nested_${i}`, version: '1.0.0' }),
      'pad.bin': padPayload,
    });
    // Store innerJar deflated inside outer jar so total uncompressed size of nested jars triggers budget
    outerEntries[`META-INF/jarjar/nested_${i}.jar`] = innerJar;
  }
  const outerZip = makeDeflatedZip(outerEntries);
  const bombInfo = readModJarInfo(outerZip, 'outer_bomb.jar');
  const nestedCount = bombInfo.mods.filter((m) => m.nested).length;
  // Note: innerJar itself is ~35 KiB uncompressed (deflated pad.bin inside), so test direct uncompressed >30 MiB inner jars
  assert.equal(nestedCount, 6);

  // Now create 6 nested jars whose *own* byte size is 25 MiB each (total 150 MiB > 128 MiB budget)
  // stored deflated inside the outer jar so the outer jar is tiny (<200 KiB).
  const bigStoredInner = makeZip({
    'META-INF/mods.toml': forgeToml({ modId: 'big_inner', version: '1.0.0' }),
    'zeros.bin': Buffer.alloc(25 * 1024 * 1024, 0),
  });
  const budgetEntries = { 'META-INF/mods.toml': forgeToml({ modId: 'budget_outer', version: '1.0.0' }) };
  for (let i = 0; i < 6; i += 1) {
    budgetEntries[`META-INF/jarjar/big_${i}.jar`] = bigStoredInner;
  }
  const budgetOuter = makeDeflatedZip(budgetEntries);
  const budgetInfo = readModJarInfo(budgetOuter, 'budget_outer.jar');
  const parsedBigInners = budgetInfo.mods.filter((m) => m.id === 'big_inner');
  // 5 * 25 MiB = 125 MiB <= 128 MiB; 6th would be 150 MiB > 128 MiB and must be skipped
  assert.equal(parsedBigInners.length, 5);
});

test('stress service: 20 concurrent mutating operations allow strictly 1 winner and return deterministic 409 BUSY for all others', async (t) => {
  const { service, gameDir } = await makeService(t);
  await writeFile(join(gameDir, 'versions', '1.21.1-fabric', 'mods', 'local-a.jar'), makeJar('local-a'));

  // Fire 20 mixed concurrent mutations (setSettings + adoptExisting) in the same tick
  const calls = [];
  for (let i = 0; i < 10; i += 1) {
    calls.push(service.setSettings({ allowBetaVersions: i % 2 === 0 }));
    calls.push(service.adoptExisting());
  }
  const results = await Promise.allSettled(calls);
  const fulfilled = results.filter((r) => r.status === 'fulfilled');
  const rejected = results.filter((r) => r.status === 'rejected');

  assert.equal(fulfilled.length, 1);
  assert.equal(rejected.length, 19);
  for (const r of rejected) {
    assert.equal(r.reason.code, 'BUSY');
    assert.equal(r.reason.status, 409);
  }
  assert.equal(service._exclusiveOp, null);
  assert.equal(service.activeJob, null);

  // After the burst settles, a subsequent mutation succeeds cleanly
  const adopted = await service.adoptExisting();
  assert.ok(adopted.adopted.length <= 1);
});

test('stress service: pre-job validation errors release _exclusiveOp and running job blocks setGitHubBinding / clearGitHubSource', async (t) => {
  const rootProject = makeProject({ id: 'slow-mod', title: 'Slow Mod' });
  const rootJar = makeJar('slow-mod');
  const rootUrl = 'https://cdn.modrinth.com/data/slow-mod/slow.jar';
  const rootVersion = makeVersion(rootProject, 'slow-v1', {
    file: { filename: 'slow.jar', url: rootUrl, bytes: rootJar },
  });
  let releaseDownload;
  const downloadGate = new Promise((resolve) => { releaseDownload = resolve; });
  const baseFetch = makeFakeFetch({ [rootUrl]: { bytes: rootJar } }).fetchImpl;
  const gatedFetch = async (url, init) => {
    if (String(url) === rootUrl) await downloadGate;
    return baseFetch(url, init);
  };
  const modrinth = new FakeModrinth({ projects: [rootProject], versions: [rootVersion] });
  const { service } = await makeService(t, { modrinth, fetchImpl: gatedFetch });

  // Pre-job validation error must release _exclusiveOp immediately
  await assert.rejects(() => service.update({ entryIds: [] }), (err) => err.code === 'INVALID_REQUEST');
  assert.equal(service._exclusiveOp, null);
  await assert.rejects(() => service.setSettings({ versionId: 'non-existent-version' }), (err) => err.code === 'VERSION_NOT_FOUND');
  assert.equal(service._exclusiveOp, null);

  // Fire 10 concurrent installs: strictly 1 acquires activeJob, 9 get 409 BUSY
  const installBurst = await Promise.allSettled(
    Array.from({ length: 10 }, () => service.install({ projectId: 'slow-mod' })),
  );
  const winners = installBurst.filter((r) => r.status === 'fulfilled');
  const losers = installBurst.filter((r) => r.status === 'rejected');
  assert.equal(winners.length, 1);
  assert.equal(losers.length, 9);
  for (const r of losers) {
    assert.equal(r.reason.code, 'BUSY');
    assert.equal(r.reason.status, 409);
  }

  // While install job is running, setGitHubBinding and clearGitHubSource must fail with 409 BUSY
  await assert.rejects(
    () => service.setGitHubBinding('any-id', { repo: 'owner/repo', assetGlob: '*.jar' }),
    (err) => err.code === 'BUSY' && err.status === 409,
  );
  await assert.rejects(
    () => service.clearGitHubSource('any-id'),
    (err) => err.code === 'BUSY' && err.status === 409,
  );

  // Release download gate and wait for job to finish
  releaseDownload();
  await service.jobs.get(winners[0].value.id).promise;
  assert.equal(service.activeJob, null);
  assert.equal(service._exclusiveOp, null);
  assert.equal(service.getJob(winners[0].value.id).status, 'done');
});

test('stress service: poisoned init() recovers cleanly after corrupt settings.json is fixed', async (t) => {
  const dataDir = join(await import('node:os').then((m) => m.tmpdir()), `pclbox-init-recovery-${Date.now()}-${Math.random().toString(16).slice(2)}`);
  await mkdir(dataDir, { recursive: true });
  t.after(async () => {
    const { rm } = await import('node:fs/promises');
    await rm(dataDir, { recursive: true, force: true });
  });

  // Write malformed JSON to settings.json so init() rejects
  await writeFile(join(dataDir, 'settings.json'), '{not-valid-json', 'utf8');
  const service = new PclBoxService({ dataDir });

  await assert.rejects(() => service.init());
  assert.equal(service._initPromise, null);

  // Fix settings.json on disk; the SAME service instance must now initialize cleanly
  await writeFile(join(dataDir, 'settings.json'), JSON.stringify({ allowBetaVersions: true }), 'utf8');
  await service.init();
  const bootstrap = await service.getBootstrap();
  assert.equal(bootstrap.settings.allowBetaVersions, true);
});

test('stress service: uninstall, adoptExisting, and restoreSnapshot roll back in-memory bucket.entries when _queueStateSave fails', async (t) => {
  const { service, gameDir } = await makeService(t);
  const modsDir = join(gameDir, 'versions', '1.21.1-fabric', 'mods');
  await writeFile(join(modsDir, 'keep-me.jar'), makeJar('keep-me'));

  // 1. adoptExisting save failure restores in-memory bucket.entries
  const origSave = service._queueStateSave.bind(service);
  service._queueStateSave = async () => { throw new Error('simulated disk full'); };
  await assert.rejects(() => service.adoptExisting(), /simulated disk full/);
  assert.equal(service._bucket(gameDir, false)?.entries.length ?? 0, 0);

  // Restore real save and adopt cleanly
  service._queueStateSave = origSave;
  const adopted = await service.adoptExisting();
  assert.equal(adopted.adopted.length, 1);
  const entryId = adopted.adopted[0].id;

  // Create a snapshot for restoreSnapshot test
  const target = await service._resolveTargetFull();
  const snap = await service._createSnapshot(target, service._bucket(gameDir, true), { reason: 'pre-update', label: 'before' });

  // 2. uninstall save failure restores in-memory bucket.entries
  service._queueStateSave = async () => { throw new Error('simulated state write error'); };
  const removeJob = await service.uninstall([entryId]);
  await service.jobs.get(removeJob.id).promise;
  assert.equal(service.getJob(removeJob.id).status, 'error');
  assert.equal(service._bucket(gameDir, false).entries.length, 1);
  assert.equal(service._bucket(gameDir, false).entries[0].id, entryId);

  // 3. restoreSnapshot save failure restores in-memory bucket.entries
  const restoreJob = await service.restoreSnapshot(snap.id);
  await service.jobs.get(restoreJob.id).promise;
  assert.equal(service.getJob(restoreJob.id).status, 'error');
  assert.equal(service._bucket(gameDir, false).entries.length, 1);
  assert.equal(service._bucket(gameDir, false).entries[0].id, entryId);

  service._queueStateSave = origSave;
});

test('stress routes: concurrent HTTP write burst returns deterministic 409 BUSY while reads succeed, plus malformed redirect & oversized body hardening', async (t) => {
  let canceledNonOk = false;
  let canceledBadMime = false;
  let canceledOversized = false;

  const customFetch = async (url) => {
    const href = String(url);
    if (href === 'https://cdn.modrinth.com/bad-redirect.png') {
      return {
        ok: false,
        status: 302,
        headers: new Headers({ location: 'http://[::1' }),
        body: { cancel: async () => {} },
      };
    }
    if (href === 'https://cdn.modrinth.com/status-500.png') {
      return {
        ok: false,
        status: 500,
        headers: new Headers({ 'content-type': 'image/png' }),
        body: { cancel: async () => { canceledNonOk = true; } },
      };
    }
    if (href === 'https://cdn.modrinth.com/bad-mime.png') {
      return {
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'text/html' }),
        body: { cancel: async () => { canceledBadMime = true; } },
      };
    }
    if (href === 'https://cdn.modrinth.com/too-big.png') {
      return {
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'image/png', 'content-length': String(10 * 1024 * 1024) }),
        body: { cancel: async () => { canceledOversized = true; } },
      };
    }
    throw new Error(`Unexpected fetch URL: ${href}`);
  };

  const { service } = await makeService(t, { fetchImpl: customFetch });
  const { base, origin } = await startServer(t, service, { fetchImpl: customFetch });

  // 1. Concurrent HTTP burst: 12 POST /config + 8 GET /bootstrap
  const writes = Array.from({ length: 12 }, (_, idx) => fetch(`${base}/api/pclbox/config`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin },
    body: JSON.stringify({ allowBetaVersions: idx % 2 === 0 }),
  }).then(async (res) => ({ status: res.status, body: await res.json() })));

  const reads = Array.from({ length: 8 }, () => fetch(`${base}/api/pclbox/bootstrap`)
    .then(async (res) => ({ status: res.status, body: await res.json() })));

  const [writeResults, readResults] = await Promise.all([Promise.all(writes), Promise.all(reads)]);
  assert.ok(writeResults.some((r) => r.status === 200));
  for (const r of writeResults) {
    assert.ok(r.status === 200 || (r.status === 409 && r.body.error.code === 'BUSY'));
  }
  for (const r of readResults) {
    assert.equal(r.status, 200);
    assert.equal(r.body.ok, true);
  }

  // 2. Malformed redirect Location -> 502 IMAGE_FETCH_FAILED (not 500)
  const badRedirect = await fetch(`${base}/api/pclbox/image?src=${encodeURIComponent('https://cdn.modrinth.com/bad-redirect.png')}`);
  assert.equal(badRedirect.status, 502);
  assert.equal((await badRedirect.json()).error.code, 'IMAGE_FETCH_FAILED');

  // 3. Non-OK, disallowed MIME, and oversized image all cancel response.body cleanly
  const nonOk = await fetch(`${base}/api/pclbox/image?src=${encodeURIComponent('https://cdn.modrinth.com/status-500.png')}`);
  assert.equal(nonOk.status, 502);
  assert.equal(canceledNonOk, true);

  const badMime = await fetch(`${base}/api/pclbox/image?src=${encodeURIComponent('https://cdn.modrinth.com/bad-mime.png')}`);
  assert.equal(badMime.status, 502);
  assert.equal(canceledBadMime, true);

  const tooBig = await fetch(`${base}/api/pclbox/image?src=${encodeURIComponent('https://cdn.modrinth.com/too-big.png')}`);
  assert.equal(tooBig.status, 413);
  assert.equal((await tooBig.json()).error.code, 'IMAGE_TOO_LARGE');
  assert.equal(canceledOversized, true);

  // 4. Oversized JSON POST body (> 1 MiB) -> 413 BODY_TOO_LARGE
  const hugeBody = JSON.stringify({ query: '中'.repeat(400_000) }); // ~1.2 MB UTF-8
  const over = await fetch(`${base}/api/pclbox/search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin },
    body: hugeBody,
  });
  assert.equal(over.status, 413);
  assert.equal((await over.json()).error.code, 'BODY_TOO_LARGE');
});
