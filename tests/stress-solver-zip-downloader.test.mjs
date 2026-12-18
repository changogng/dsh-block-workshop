import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateRawSync } from 'node:zlib';
import { solveModUpdates } from '../lib/update-solver.js';
import { crc32, extractZipEntries, listZipEntries, readZipEntry } from '../lib/zip.js';
import { downloadOnce, downloadToTemp, runPool } from '../lib/downloader.js';
import { PclBoxError } from '../lib/errors.js';
import { readModJarInfo } from '../lib/mod-compat.js';
import { makeZip } from './helpers.mjs';

function makeDeflatedZip(entries, { comment = Buffer.alloc(0) } = {}) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const [name, raw] of Object.entries(entries)) {
    const nameBuf = Buffer.from(name, 'utf8');
    const data = Buffer.isBuffer(raw) ? raw : Buffer.from(raw, 'utf8');
    const compressed = deflateRawSync(data);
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
  const eocd = Buffer.alloc(22 + comment.length);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(centrals.length, 8);
  eocd.writeUInt16LE(centrals.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(comment.length, 20);
  if (comment.length > 0) comment.copy(eocd, 22);
  return Buffer.concat([...locals, centralBuf, eocd]);
}

function makeFabricInfo(fileName, id, version, { depends = {}, breaks = {} } = {}) {
  const zip = makeZip({
    'fabric.mod.json': JSON.stringify({ schemaVersion: 1, id, version, depends, breaks }),
  });
  return readModJarInfo(zip, fileName);
}

// =============================================================================
// PART A: update-solver.js large-scale graph, budget, ordering, and depth stress
// =============================================================================

test('stress solver: 60-mod graph (dense 15-mod conflict cluster placed first + 45 clean mods) never starves clean mods on budget exhaustion', () => {
  const baseInfos = [];
  const items = [];

  // Put a 15-mod dense pairwise-conflict cluster FIRST in input order
  const clusterSize = 15;
  for (let i = 0; i < clusterSize; i += 1) {
    const modId = `cluster_${String(i).padStart(2, '0')}`;
    const curFile = `${modId}-1.0.jar`;
    baseInfos.push(makeFabricInfo(curFile, modId, '1.0.0'));
    const breaksLatest = {};
    for (let j = 0; j < clusterSize; j += 1) {
      if (j !== i) breaksLatest[`cluster_${String(j).padStart(2, '0')}`] = '>=1.5.0';
    }
    const latestFile = `${modId}-2.0.jar`;
    const fallbackFile = `${modId}-1.5.jar`;
    items.push({
      id: modId,
      title: modId,
      currentVersionId: `${modId}-v1`,
      currentFileNames: [curFile],
      candidates: [
        {
          versionId: `${modId}-v2`,
          versionNumber: '2.0.0',
          rank: 0,
          infos: [makeFabricInfo(latestFile, modId, '2.0.0', { breaks: breaksLatest })],
          replacedFileNames: [curFile],
        },
        {
          versionId: `${modId}-v1.5`,
          versionNumber: '1.5.0',
          rank: 1,
          infos: [makeFabricInfo(fallbackFile, modId, '1.5.0', { breaks: breaksLatest })],
          replacedFileNames: [curFile],
        },
      ],
    });
  }

  // Append 45 completely independent clean mods AFTER the conflict cluster
  for (let i = 0; i < 45; i += 1) {
    const modId = `clean_${String(i).padStart(2, '0')}`;
    const curFile = `${modId}-1.0.jar`;
    const nextFile = `${modId}-2.0.jar`;
    baseInfos.push(makeFabricInfo(curFile, modId, '1.0.0'));
    items.push({
      id: modId,
      title: modId,
      currentVersionId: `${modId}-v1`,
      currentFileNames: [curFile],
      candidates: [
        {
          versionId: `${modId}-v2`,
          versionNumber: '2.0.0',
          rank: 0,
          infos: [makeFabricInfo(nextFile, modId, '2.0.0')],
          replacedFileNames: [curFile],
        },
      ],
    });
  }

  const solved = solveModUpdates({
    baseInfos,
    items,
    limits: { maxStates: 80, timeBudgetMs: 1000, maxDepth: 24 },
  });

  // All 45 clean mods MUST be selected despite the tight state budget
  const selectedIds = new Set(solved.selected.map((s) => s.id));
  for (let i = 0; i < 45; i += 1) {
    const modId = `clean_${String(i).padStart(2, '0')}`;
    assert.equal(selectedIds.has(modId), true, `Clean mod ${modId} should not be starved`);
  }
  assert.equal(solved.stats.limitReached, true);
  assert.equal(solved.stats.componentsSolved, 46);
  // Any deferred item whose probe had 0 issues under budget exhaustion must be tagged 'budget-exhausted'
  for (const def of solved.deferred) {
    if (def.issues.length === 0) {
      assert.equal(def.reason, 'budget-exhausted');
    } else {
      assert.equal(def.reason, 'incompatible');
    }
  }
});

test('stress solver: 30-mod multi-component graph produces identical deterministic solution across 5 input permutations', () => {
  const baseInfos = [];
  const baseItems = [];

  // 5 independent 4-mod conflict components + 10 clean mods = 30 mods
  for (let comp = 0; comp < 5; comp += 1) {
    const lib = `lib_${comp}`;
    const appA = `appA_${comp}`;
    const appB = `appB_${comp}`;
    const addon = `addon_${comp}`;
    baseInfos.push(
      makeFabricInfo(`${lib}-1.jar`, lib, '1.0.0'),
      makeFabricInfo(`${appA}-1.jar`, appA, '1.0.0', { depends: { [lib]: '>=1.0.0' } }),
      makeFabricInfo(`${appB}-1.jar`, appB, '1.0.0', { depends: { [lib]: '>=1.0.0 <2.0.0' } }),
      makeFabricInfo(`${addon}-1.jar`, addon, '1.0.0', { depends: { [appA]: '>=1.0.0' } }),
    );
    baseItems.push(
      {
        id: lib,
        currentVersionId: `${lib}-1`,
        currentFileNames: [`${lib}-1.jar`],
        candidates: [
          { versionId: `${lib}-2`, rank: 0, infos: [makeFabricInfo(`${lib}-2.jar`, lib, '2.0.0')], replacedFileNames: [`${lib}-1.jar`] },
          { versionId: `${lib}-1.5`, rank: 1, infos: [makeFabricInfo(`${lib}-1.5.jar`, lib, '1.5.0')], replacedFileNames: [`${lib}-1.jar`] },
        ],
      },
      {
        id: appA,
        currentVersionId: `${appA}-1`,
        currentFileNames: [`${appA}-1.jar`],
        candidates: [
          { versionId: `${appA}-2`, rank: 0, infos: [makeFabricInfo(`${appA}-2.jar`, appA, '2.0.0', { depends: { [lib]: '>=2.0.0' } })], replacedFileNames: [`${appA}-1.jar`] },
          { versionId: `${appA}-1.5`, rank: 1, infos: [makeFabricInfo(`${appA}-1.5.jar`, appA, '1.5.0', { depends: { [lib]: '>=1.5.0' } })], replacedFileNames: [`${appA}-1.jar`] },
        ],
      },
      {
        id: appB,
        currentVersionId: `${appB}-1`,
        currentFileNames: [`${appB}-1.jar`],
        candidates: [
          { versionId: `${appB}-1.5`, rank: 0, infos: [makeFabricInfo(`${appB}-1.5.jar`, appB, '1.5.0', { depends: { [lib]: '>=1.5.0 <2.0.0' } })], replacedFileNames: [`${appB}-1.jar`] },
        ],
      },
      {
        id: addon,
        currentVersionId: `${addon}-1`,
        currentFileNames: [`${addon}-1.jar`],
        candidates: [
          { versionId: `${addon}-2`, rank: 0, infos: [makeFabricInfo(`${addon}-2.jar`, addon, '2.0.0', { depends: { [appA]: '>=1.5.0' } })], replacedFileNames: [`${addon}-1.jar`] },
        ],
      },
    );
  }
  for (let i = 0; i < 10; i += 1) {
    const id = `solo_${i}`;
    baseInfos.push(makeFabricInfo(`${id}-1.jar`, id, '1.0.0'));
    baseItems.push({
      id,
      currentVersionId: `${id}-1`,
      currentFileNames: [`${id}-1.jar`],
      candidates: [{ versionId: `${id}-2`, rank: 0, infos: [makeFabricInfo(`${id}-2.jar`, id, '2.0.0')], replacedFileNames: [`${id}-1.jar`] }],
    });
  }

  const canonical = (items) => {
    const res = solveModUpdates({ baseInfos, items });
    return res.selected.map((s) => `${s.id}=${s.versionId}`).sort();
  };

  const baseline = canonical(baseItems);
  // Every single mod in all 5 components (using lib 1.5 + appA 1.5 + appB 1.5 + addon 2.0) + 10 solo mods = 30 updates!
  assert.equal(baseline.length, 30);

  // Test 4 deterministic shuffles including reverse order
  const reversed = [...baseItems].reverse();
  assert.deepEqual(canonical(reversed), baseline);

  for (let seed = 1; seed <= 3; seed += 1) {
    const shuffled = [...baseItems];
    let state = seed * 2654435761;
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const j = state % (i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    assert.deepEqual(canonical(shuffled), baseline);
  }
});

test('stress solver: single 20-mod chain exceeding maxDepth=6 safely falls back to bounded greedy pass for overflow items', () => {
  const baseInfos = [];
  const items = [];
  for (let i = 0; i < 20; i += 1) {
    const id = `chain_${String(i).padStart(2, '0')}`;
    const prevId = i > 0 ? `chain_${String(i - 1).padStart(2, '0')}` : null;
    const depends = prevId ? { [prevId]: '>=1.0.0' } : {};
    baseInfos.push(makeFabricInfo(`${id}-1.jar`, id, '1.0.0', { depends }));
    // Make item 0's latest conflict with item 1's current so fast-path fails and DFS + greedy overflow runs
    const breaks = i === 0 ? { chain_01: '<2.0.0' } : {};
    items.push({
      id,
      currentVersionId: `${id}-1`,
      currentFileNames: [`${id}-1.jar`],
      candidates: [
        { versionId: `${id}-2`, rank: 0, infos: [makeFabricInfo(`${id}-2.jar`, id, '2.0.0', { depends, breaks })], replacedFileNames: [`${id}-1.jar`] },
        { versionId: `${id}-1.5`, rank: 1, infos: [makeFabricInfo(`${id}-1.5.jar`, id, '1.5.0', { depends })], replacedFileNames: [`${id}-1.jar`] },
      ],
    });
  }
  // Force fast-path failure by breaking chain_00 latest against an immutable base mod
  baseInfos.push(makeFabricInfo('anchor.jar', 'anchor', '1.0.0'));
  items[0].candidates[0].infos = [makeFabricInfo('chain_00-2.jar', 'chain_00', '2.0.0', { breaks: { anchor: '>=1.0.0' } })];

  const solved = solveModUpdates({
    baseInfos,
    items,
    limits: { maxDepth: 6, maxStates: 3000, timeBudgetMs: 1000 },
  });
  assert.equal(solved.stats.limitReached, true);
  assert.equal(solved.selected.length, 20);
  assert.equal(solved.selected.find((s) => s.id === 'chain_00').versionId, 'chain_00-1.5');
});

// =============================================================================
// PART B: zip.js fuzzing, EOCD spoofing, 0-byte deflate, and limit enforcement
// =============================================================================

test('stress zip: handles EOCD signature inside ZIP comment, 0-byte deflated files, and rejects overlapping central directory', () => {
  // 1. Fake EOCD signature inside ZIP comment
  const fakeEocd = Buffer.alloc(22);
  fakeEocd.writeUInt32LE(0x06054b50, 0);
  fakeEocd.writeUInt16LE(99, 10);
  const withComment = makeDeflatedZip({
    'hello.txt': 'world',
    'empty-deflated.txt': Buffer.alloc(0),
  }, { comment: Buffer.concat([Buffer.from('comment:'), fakeEocd]) });

  const entries = listZipEntries(withComment);
  assert.equal(entries.length, 2);
  assert.equal(readZipEntry(withComment, entries[0]).toString('utf8'), 'world');
  // 2. 0-byte deflated file must NOT throw ERR_OUT_OF_RANGE on Node 18
  assert.equal(readZipEntry(withComment, entries[1]).length, 0);

  // 3. Central directory overlapping EOCD must be rejected
  const overlap = Buffer.from(makeDeflatedZip({ 'a.txt': 'abc' }));
  const eocdOffset = overlap.length - 22;
  const overlapCdOffset = overlap.readUInt32LE(eocdOffset + 16);
  overlap.writeUInt32LE(eocdOffset - overlapCdOffset + 10, eocdOffset + 12); // centralSize pushes past eocd
  assert.throws(() => listZipEntries(overlap), (err) => err instanceof PclBoxError && err.code === 'BAD_ARCHIVE');

  // 4. Mismatched diskEntries vs entryCount must be rejected
  const splitDisk = Buffer.from(makeDeflatedZip({ 'a.txt': 'abc' }));
  splitDisk.writeUInt16LE(2, splitDisk.length - 22 + 8);
  assert.throws(() => listZipEntries(splitDisk), (err) => err instanceof PclBoxError && err.code === 'BAD_ARCHIVE');
});

test('stress zip: rejects deflate bombs, stored size mismatch, direct encrypted/symlink reads, and enforces extractZipEntries maxBytes', async (t) => {
  // 1. Deflate bomb: declares uncompressedSize = 10, but payload inflates to 16 KiB
  const realPayload = Buffer.alloc(16 * 1024, 0x41);
  const bombZip = Buffer.from(makeDeflatedZip({ 'bomb.txt': realPayload }));
  // Patch central directory uncompressedSize (offset + 24 from CD start) to 10
  const cdOffset = bombZip.readUInt32LE(bombZip.length - 22 + 16);
  bombZip.writeUInt32LE(10, cdOffset + 24);
  const [bombEntry] = listZipEntries(bombZip);
  assert.throws(() => readZipEntry(bombZip, bombEntry), (err) => err instanceof PclBoxError && err.code === 'BAD_ARCHIVE');

  // 2. Stored entry with compressedSize !== uncompressedSize
  const storedZip = Buffer.from(makeZip({ 'plain.txt': '1234567890' }));
  const storedCdOffset = storedZip.readUInt32LE(storedZip.length - 22 + 16);
  storedZip.writeUInt32LE(5, storedCdOffset + 24); // spoof uncompressedSize = 5 while compressedSize = 10
  const [storedEntry] = listZipEntries(storedZip);
  assert.throws(() => readZipEntry(storedZip, storedEntry), (err) => err instanceof PclBoxError && err.code === 'BAD_ARCHIVE');

  // 3. Defense-in-depth: readZipEntry rejects encrypted and symlink entries even without validateZipLimits
  const cleanZip = makeZip({ 'x.txt': 'ok' });
  const [cleanEntry] = listZipEntries(cleanZip);
  assert.throws(
    () => readZipEntry(cleanZip, { ...cleanEntry, flags: cleanEntry.flags | 1 }),
    (err) => err instanceof PclBoxError && err.code === 'ENCRYPTED_ARCHIVE',
  );
  assert.throws(
    () => readZipEntry(cleanZip, { ...cleanEntry, isSymlink: true }),
    (err) => err instanceof PclBoxError && err.code === 'UNSAFE_ARCHIVE_PATH',
  );

  // 4. extractZipEntries enforces cumulative maxBytes
  const dir = await mkdtemp(join(tmpdir(), 'pclbox-zip-limit-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const multiZip = makeZip({
    'a.txt': 'a'.repeat(50),
    'b.txt': 'b'.repeat(50),
    'c.txt': 'c'.repeat(50),
  });
  const multiEntries = listZipEntries(multiZip);
  await assert.rejects(
    () => extractZipEntries(multiZip, multiEntries, dir, (e) => e.name, { maxBytes: 100 }),
    (err) => err instanceof PclBoxError && err.code === 'ARCHIVE_TOO_LARGE',
  );
});

test('stress zip: 200 deterministic mutated ZIP buffers never crash with uncaught non-PclBoxError exceptions', () => {
  const seedZip = makeDeflatedZip({
    'META-INF/mods.toml': 'modLoader="javafml"\n[[mods]]\nmodId="fuzz"\nversion="1.0.0"\n',
    'data/level.dat': Buffer.from([0x1f, 0x8b, 0x08, 0x00, 0x01, 0x02, 0x03]),
    'empty.txt': Buffer.alloc(0),
  });

  let prng = 0x12345678;
  const nextRand = () => {
    prng = (Math.imul(prng, 1664525) + 1013904223) >>> 0;
    return prng;
  };

  for (let iter = 0; iter < 200; iter += 1) {
    let mutated;
    if (iter < 40) {
      // Truncations at various offsets
      const cut = nextRand() % seedZip.length;
      mutated = seedZip.subarray(0, cut);
    } else {
      mutated = Buffer.from(seedZip);
      const flips = 1 + (nextRand() % 6);
      for (let f = 0; f < flips; f += 1) {
        const pos = nextRand() % mutated.length;
        mutated[pos] ^= 1 << (nextRand() % 8);
      }
    }
    try {
      const entries = listZipEntries(mutated);
      for (const entry of entries) {
        readZipEntry(mutated, entry, { maxEntryBytes: 1024 * 1024 });
      }
    } catch (error) {
      assert.ok(
        error instanceof PclBoxError,
        `Iteration ${iter} threw non-PclBoxError: ${error?.name}: ${error?.message}`,
      );
    }
  }
});

// =============================================================================
// PART C: downloader.js abnormal streams, truncation, abort & pool stress
// =============================================================================

function makeStream(chunks, { onCancel, errorAfterChunk = null, delayMs = 0 } = {}) {
  let index = 0;
  return {
    async cancel() {
      onCancel?.();
    },
    [Symbol.asyncIterator]() {
      return {
        async next() {
          if (delayMs > 0) await new Promise((r) => setTimeout(r, delayMs));
          if (errorAfterChunk !== null && index === errorAfterChunk) {
            throw new Error('ECONNRESET: peer reset connection');
          }
          if (index >= chunks.length) return { done: true, value: undefined };
          const value = chunks[index];
          index += 1;
          return { done: false, value };
        },
      };
    },
  };
}

test('stress downloader: truncated stream (Content-Length mismatch) triggers retry, cleans temp files, and succeeds on attempt 2', async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), 'pclbox-dl-trunc-'));
  t.after(() => rm(dataDir, { recursive: true, force: true }));

  const fullPayload = Buffer.alloc(1000, 0x5a);
  let attempts = 0;
  const ctx = {
    dataDir,
    useProxyDownloads: false,
    maxDownloadBytes: 1024 * 1024,
    lifecycle: new AbortController(),
    fetchImpl: async () => {
      attempts += 1;
      if (attempts === 1) {
        // Claims 1000 bytes but closes after 400 bytes
        return {
          ok: true,
          status: 200,
          headers: new Headers({ 'content-length': '1000' }),
          body: makeStream([fullPayload.subarray(0, 400)]),
        };
      }
      return {
        ok: true,
        status: 200,
        headers: new Headers({ 'content-length': '1000' }),
        body: makeStream([fullPayload.subarray(0, 500), fullPayload.subarray(500)]),
      };
    },
  };

  const result = await downloadToTemp(ctx, 'https://cdn.modrinth.com/data/test/mod.jar', { attempts: 3 });
  assert.equal(attempts, 2);
  assert.equal(result.bytes, 1000);
  assert.equal(result.sha1, createHash('sha1').update(fullPayload).digest('hex'));

  // Only the winning temp file should remain in tmp/
  const remaining = await readdir(join(dataDir, 'tmp'));
  assert.equal(remaining.length, 1);
});

test('stress downloader: mid-stream FILE_TOO_LARGE cancels response body, skips retries, and leaves zero orphan temp files', async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), 'pclbox-dl-big-'));
  t.after(() => rm(dataDir, { recursive: true, force: true }));

  let canceled = false;
  let attempts = 0;
  const ctx = {
    dataDir,
    useProxyDownloads: false,
    maxDownloadBytes: 500,
    lifecycle: new AbortController(),
    fetchImpl: async () => {
      attempts += 1;
      return {
        ok: true,
        status: 200,
        headers: new Headers(), // No Content-Length
        body: makeStream(
          [Buffer.alloc(300, 1), Buffer.alloc(300, 2), Buffer.alloc(300, 3)],
          { onCancel: () => { canceled = true; } },
        ),
      };
    },
  };

  await assert.rejects(
    () => downloadToTemp(ctx, 'https://cdn.modrinth.com/data/test/huge.jar', { attempts: 3 }),
    (err) => err instanceof PclBoxError && err.code === 'FILE_TOO_LARGE',
  );
  assert.equal(attempts, 1); // Non-retryable
  assert.equal(canceled, true);
  assert.deepEqual(await readdir(join(dataDir, 'tmp')), []);
});

test('stress downloader: mid-stream ECONNRESET retries cleanly, timeout triggers DOWNLOAD_TIMEOUT, and retry backoff aborts immediately', async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), 'pclbox-dl-abort-'));
  t.after(() => rm(dataDir, { recursive: true, force: true }));

  // 1. Mid-stream ECONNRESET -> retries and succeeds on attempt 2
  let resetAttempts = 0;
  const resetCtx = {
    dataDir,
    useProxyDownloads: false,
    maxDownloadBytes: 1024 * 1024,
    lifecycle: new AbortController(),
    fetchImpl: async () => {
      resetAttempts += 1;
      if (resetAttempts === 1) {
        return {
          ok: true,
          status: 200,
          headers: new Headers(),
          body: makeStream([Buffer.from('part1'), Buffer.from('part2')], { errorAfterChunk: 1 }),
        };
      }
      return {
        ok: true,
        status: 200,
        headers: new Headers(),
        body: makeStream([Buffer.from('ok-payload')]),
      };
    },
  };
  const ok = await downloadToTemp(resetCtx, 'https://cdn.modrinth.com/data/test/reset.jar', { attempts: 3 });
  assert.equal(resetAttempts, 2);
  assert.equal(ok.bytes, 10);
  await rm(ok.tempFile, { force: true });

  // 2. Timeout during stalled fetch
  const timeoutCtx = {
    dataDir,
    useProxyDownloads: false,
    maxDownloadBytes: 1024 * 1024,
    lifecycle: new AbortController(),
    fetchImpl: async (_url, { signal }) => new Promise((_resolve, reject) => {
      const keepAlive = setTimeout(() => {}, 5000);
      signal.addEventListener('abort', () => {
        clearTimeout(keepAlive);
        reject(new Error('aborted'));
      }, { once: true });
    }),
  };
  await assert.rejects(
    () => downloadOnce(timeoutCtx, 'https://cdn.modrinth.com/data/test/stall.jar', { timeoutMs: 50 }),
    (err) => err instanceof PclBoxError && err.code === 'DOWNLOAD_TIMEOUT',
  );

  // 3. Abort during retry backoff wakes immediately (< 150ms instead of waiting 350ms+)
  const abortController = new AbortController();
  const backoffCtx = {
    dataDir,
    useProxyDownloads: false,
    maxDownloadBytes: 1024 * 1024,
    lifecycle: new AbortController(),
    fetchImpl: async () => { throw new Error('temporary network down'); },
  };
  const t0 = Date.now();
  setTimeout(() => abortController.abort(), 30);
  await assert.rejects(
    () => downloadToTemp(backoffCtx, 'https://cdn.modrinth.com/data/test/backoff.jar', { attempts: 3, signal: abortController.signal }),
    (err) => err instanceof PclBoxError && err.code === 'ABORTED',
  );
  const elapsed = Date.now() - t0;
  assert.ok(elapsed < 200, `Expected immediate abort during backoff, took ${elapsed}ms`);
  assert.deepEqual(await readdir(join(dataDir, 'tmp')), []);
});

test('stress downloader: runPool enforces strict concurrency cap (8) across 100 items, preserves order, and isolates failures', async () => {
  let active = 0;
  let maxActive = 0;
  const items = Array.from({ length: 100 }, (_, i) => i);

  const results = await runPool(items, 8, async (item, index) => {
    active += 1;
    if (active > maxActive) maxActive = active;
    await new Promise((r) => setTimeout(r, (item % 5) + 1));
    active -= 1;
    if (item % 7 === 0) throw new Error(`boom-${index}`);
    return item * 2;
  });

  assert.equal(results.length, 100);
  assert.ok(maxActive <= 8 && maxActive >= 2, `Expected peak concurrency in [2, 8], got ${maxActive}`);
  for (let i = 0; i < 100; i += 1) {
    if (i % 7 === 0) {
      assert.equal(results[i].ok, false);
      assert.match(results[i].error.message, new RegExp(`boom-${i}`));
    } else {
      assert.equal(results[i].ok, true);
      assert.equal(results[i].value, i * 2);
    }
  }
});
