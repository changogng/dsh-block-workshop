import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { deflateRawSync } from 'node:zlib';
import { crc32, extractZipEntries, findWorldRoot, listZipEntries, readZipEntry, validateZipLimits } from '../lib/zip.js';
import { loaderFromLibraries, resolveInstallBase } from '../lib/minecraft.js';
import { PclBoxService } from '../lib/service.js';
import { makeFixtureGame, makeZip, testTempDir } from './helpers.mjs';

test('zip round-trips stored and deflated entries and verifies CRC', async (t) => {
  const file = Buffer.from('hello PCL Box\n'.repeat(30));
  const archive = makeZip([
    { name: 'a/hello.txt', data: file, method: 8 },
    { name: 'b/stored.txt', data: Buffer.from('stored') },
    { name: 'empty/' },
  ]);
  const entries = listZipEntries(archive);
  assert.deepEqual(entries.map((entry) => entry.name), ['a/hello.txt', 'b/stored.txt', 'empty']);
  assert.equal(entries[0].method, 8);
  assert.equal(readZipEntry(archive, entries[0]).toString(), file.toString());
  assert.equal(readZipEntry(archive, entries[1]).toString(), 'stored');
  validateZipLimits(entries);
  const destination = join(await testTempDir(t), 'out');
  const count = await extractZipEntries(archive, entries, destination, (entry) => entry.name);
  assert.equal(count.count, 2);
  assert.equal(await import('node:fs/promises').then((fs) => fs.readFile(join(destination, 'a/hello.txt'), 'utf8')), file.toString());
});

test('zip rejects traversal, absolute paths, symlinks, and corrupt data', () => {
  assert.throws(() => listZipEntries(makeZip({ '../evil.txt': 'oops' })), (error) => error.code === 'UNSAFE_ARCHIVE_PATH');
  assert.throws(() => listZipEntries(makeZip({ 'C:/evil.txt': 'oops' })), (error) => error.code === 'UNSAFE_ARCHIVE_PATH');
  assert.throws(() => listZipEntries(makeZip({ '/evil.txt': 'oops' })), (error) => error.code === 'UNSAFE_ARCHIVE_PATH');
  const corrupt = Buffer.from(makeZip({ 'hello.txt': 'hello world' }));
  corrupt[0] = 0;
  assert.throws(() => readZipEntry(corrupt, listZipEntries(corrupt)[0]), (error) => error.code === 'BAD_ARCHIVE');
  const good = makeZip({ 'hello.txt': 'hello world' });
  const entries = listZipEntries(good);
  const broken = Buffer.from(good);
  broken[30 + entries[0].name.length] ^= 0xff;
  assert.throws(() => readZipEntry(broken, entries[0]), (error) => error.code === 'BAD_ARCHIVE');
  const symlink = Buffer.from(makeZip({ 'link': 'target' }));
  const symlinkEntries = listZipEntries(symlink);
  // Convert external attributes in the central directory to a Unix symlink mode.
  const centralOffset = symlink.readUInt32LE(symlink.length - 6);
  symlink.writeUInt32LE((0o120777 << 16) >>> 0, centralOffset + 38);
  assert.equal(listZipEntries(symlink).find((entry) => entry.name === 'link').isSymlink, true);
  assert.throws(() => validateZipLimits(listZipEntries(symlink)), (error) => error.code === 'UNSAFE_ARCHIVE_PATH');
  assert.ok(symlinkEntries.length === 1);
});

test('zip limit checks reject zip bombs and unsupported methods', () => {
  const archive = makeZip({ 'big.txt': 'x'.repeat(5000) });
  const entries = listZipEntries(archive);
  assert.throws(() => validateZipLimits(entries, { maxBytes: 100 }), (error) => error.code === 'ARCHIVE_TOO_LARGE');
  assert.throws(() => validateZipLimits(entries, { maxEntries: 0 }), (error) => error.code === 'ARCHIVE_TOO_LARGE');
  const unsupported = { ...entries[0], method: 99 };
  assert.throws(() => validateZipLimits([unsupported]), (error) => error.code === 'ZIP_UNSUPPORTED_METHOD');
});

test('zip validation preserves PclBoxError codes and TypeError for malformed entries', () => {
  assert.throws(() => validateZipLimits([{ flags: 1, method: 0 }]), (error) => error.name === 'PclBoxError' && error.code === 'ENCRYPTED_ARCHIVE');
  const misleadingName = '加密压缩算法level.dat链接';
  assert.throws(() => validateZipLimits([{ flags: 0, isSymlink: true, rawName: misleadingName, method: 0 }]), (error) => error.code === 'UNSAFE_ARCHIVE_PATH' && error.message.includes(misleadingName));
  assert.throws(() => findWorldRoot([]), (error) => error.name === 'PclBoxError' && error.code === 'NOT_A_WORLD');
  assert.throws(() => validateZipLimits([null]), TypeError);
  assert.throws(() => validateZipLimits([], null), TypeError);
  assert.throws(() => findWorldRoot([null]), TypeError);
  assert.throws(() => findWorldRoot([{}]), TypeError);
});

test('world root detection prefers the shallowest level.dat and strips its folder', () => {
  const archive = makeZip({
    'Packed World/level.dat': 'level',
    'Packed World/region/r.0.0.mca': 'region',
    'Packed World/nested/level.dat': 'nested-level',
    'Packed World/data/raids.dat': 'raids',
  });
  const entries = listZipEntries(archive);
  const root = findWorldRoot(entries);
  assert.equal(root.prefix, 'Packed World/');
  assert.equal(root.suggestedName, 'Packed World');
  assert.equal(root.entries.length, 4);
  assert.deepEqual(root.entries.map((entry) => entry.name.slice(root.prefix.length)), ['level.dat', 'region/r.0.0.mca', 'nested/level.dat', 'data/raids.dat']);
  assert.throws(() => findWorldRoot(listZipEntries(makeZip({ 'readme.txt': 'no world' }))), (error) => error.code === 'NOT_A_WORLD');
});

test('version profiles detect loader, game version, and isolation', async (t) => {
  const temp = await testTempDir(t);
  const game = await makeFixtureGame(join(temp, 'game'));
  const service = new PclBoxService({ dataDir: join(temp, 'data'), env: { USERPROFILE: game, APPDATA: join(game, 'none') } });
  const inspected = await service.inspectPath(game);
  assert.equal(inspected.valid, true);
  assert.equal(inspected.versions.length, 2);
  const fabric = inspected.versions.find((version) => version.id === '1.21.1-fabric');
  assert.equal(fabric.loader, 'fabric');
  assert.equal(fabric.minecraftVersion, '1.21.1');
  assert.equal(fabric.isolated, true);
  const vanilla = inspected.versions.find((version) => version.id === '1.21.1');
  assert.equal(vanilla.loader, 'vanilla');
  assert.equal(vanilla.isolated, false);
  const settings = await service.setSettings({ gameDir: game, versionId: '1.21.1-fabric' });
  assert.equal(settings.versionId, '1.21.1-fabric');
  const bootstrap = await service.getBootstrap();
  assert.equal(bootstrap.target.valid, true);
  assert.ok(bootstrap.target.installRoot.endsWith('1.21.1-fabric'));
  await service.setSettings({ isolationMode: 'shared' });
  assert.equal((await service.getBootstrap()).target.installRoot, game);
});

test('loader inference covers Fabric, Quilt, Forge, NeoForge, and vanilla', () => {
  assert.equal(loaderFromLibraries([{ name: 'net.fabricmc:fabric-loader:0.16.0' }]), 'fabric');
  assert.equal(loaderFromLibraries([{ name: 'org.quiltmc:quilt-loader:0.26.0' }]), 'quilt');
  assert.equal(loaderFromLibraries([{ name: 'net.minecraftforge:forge:1.20.1-47.2.0' }]), 'forge');
  assert.equal(loaderFromLibraries([{ name: 'net.neoforged:neoforge:21.1.0' }]), 'neoforge');
  assert.equal(loaderFromLibraries([]), 'vanilla');
  const version = { id: 'v', versionDir: 'D:/v' };
  assert.equal(resolveInstallBase('D:/g', version, 'auto').root, resolve('D:/g'));
  assert.equal(resolveInstallBase('D:/g', { ...version, isolated: true }, 'auto').root, resolve('D:/v'));
});
