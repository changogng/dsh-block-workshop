// Builds the rust-anything input domain for the zip-rs crate from real ZIP values.
import { writeFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { crc32, listZipEntries, readZipEntry, validateZipLimits, findWorldRoot, buildZip } from '../../lib/zip.js';
import { makeZip } from '../../tests/helpers.mjs';

const here = dirname(fileURLToPath(import.meta.url));

// Same encoding index.cjs uses for structured values.
const enc = (v) => {
  if (v === undefined) return { $undefined: true };
  if (typeof v === 'number') return Number.isFinite(v) && !Object.is(v, -0) ? v : { $num: Object.is(v, -0) ? '-0' : String(v) };
  if (typeof v === 'string') return v;
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(enc);
  if (Buffer.isBuffer(v)) return { $buffer: Array.from(v) };
  if (v instanceof Uint8Array) return { $bytes: Array.from(v) };
  return Object.fromEntries(Object.entries(v).filter(([, x]) => typeof x !== 'function').map(([k, x]) => [k, enc(x)]));
};

const b = (s) => Buffer.from(s);
const archive = makeZip([
  { name: 'a/hello.txt', data: Buffer.from('hello PCL Box\n'.repeat(30)), method: 8 },
  { name: 'b/stored.txt', data: Buffer.from('stored') },
  { name: 'empty/' },
]);
const world = makeZip({
  'Packed World/level.dat': 'level',
  'Packed World/region/r.0.0.mca': 'region',
  'Packed World/nested/level.dat': 'nested-level',
  'Packed World/data/raids.dat': 'raids',
});
const simple = makeZip({ 'x.txt': 'ok' });
const stored = makeZip({ 'plain.txt': '1234567890' });
const big = makeZip({ 'big.txt': 'x'.repeat(5000) });
const corrupt = Buffer.from(simple); corrupt[0] = 0;
const symlink = Buffer.from(makeZip({ 'link': 'target' }));
{
  const cd = symlink.readUInt32LE(symlink.length - 6);
  symlink.writeUInt32LE((0o120777 << 16) >>> 0, cd + 38);
}
const tiny = Buffer.from([1, 2, 3]);
const empty = Buffer.alloc(0);
const zip64 = Buffer.from(simple); { const e = zip64.length - 22; zip64.writeUInt16LE(0xffff, e + 10); }
const encrypted = Buffer.from(simple); { const e = encrypted.length - 22; const cd = encrypted.readUInt32LE(e + 16); encrypted.writeUInt16LE(encrypted.readUInt16LE(cd + 8) | 1, cd + 8); }

const bufs = [archive, world, simple, stored, big, corrupt, symlink, tiny, empty, zip64, encrypted];
const entriesArchive = listZipEntries(archive);
const entriesWorld = listZipEntries(world);
const entriesSimple = listZipEntries(simple);
const entriesBig = listZipEntries(big);
const entriesSymlink = listZipEntries(symlink);
const entriesEncrypted = listZipEntries(encrypted);
const unsupported = entriesBig.map((e) => ({ ...e, method: 99 }));
const flagsSet = entriesSimple.map((e) => ({ ...e, flags: e.flags | 1 }));
const symlinkFlag = entriesSimple.map((e) => ({ ...e, isSymlink: true }));

const longText = 'hello PCL Box\n'.repeat(30);
const rand = (() => { let s = 0x12345678; return Array.from({ length: 90 }, () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s & 0xff; }); })();
const inputArrays = [
  [{ name: 'a.txt', data: b('hello') }, { name: 'dir/b.txt', data: b(longText) }],
  [{ name: 'dir/hello.txt', data: b(longText) }],
  [{ name: 'rand.bin', data: Buffer.from(rand) }],
  [{ name: 's.txt', data: 'text data' }],
  [{ name: 's.txt', data: undefined }, { name: 'empty', data: Buffer.alloc(0) }],
  [{ name: '目录/你好.txt', data: '中文内容' }],
  [{ name: './a//b.txt', data: 'x' }, { name: 'a\\back.txt', data: 'y' }],
  [{ name: 'kept.txt', data: 'kept' }],
  [{ name: 'x.txt', data: b('ok') }],
];
const inputMaps = [
  { 's.txt': 'hello', 'b.txt': Buffer.from(longText) },
  { 'only.txt': Buffer.from('only') },
  {},
  { '目录/你好.txt': '中文内容' },
];

const domain = {
  params: {
    crc32: { data: [archive, archive.subarray(0, 22), b('hello'), b(''), Buffer.alloc(64, 0x41), Buffer.from(rand)].map(enc) },
    listZipEntries: { buffer: bufs.map(enc) },
    validateZipLimits: {
      entries: [entriesArchive, entriesWorld, entriesSimple, entriesBig, entriesSymlink, entriesEncrypted, unsupported, flagsSet, symlinkFlag].map(enc),
      options: [undefined, {}, { maxBytes: 100 }, { maxEntries: 0 }, { maxEntries: 5 }].map(enc),
    },
    readZipEntry: {
      buffer: bufs.map(enc),
      entry: [entriesArchive[0], entriesArchive[1], entriesSimple[0], entriesBig[0], entriesSymlink[0], entriesEncrypted[0], { ...entriesSimple[0], flags: entriesSimple[0].flags | 1 }, { ...entriesSimple[0], isSymlink: true }, { ...entriesSimple[0], method: 99 }].map(enc),
      options: [undefined, {}, { maxEntryBytes: 1024 * 1024 }, { maxEntryBytes: 4 }].map(enc),
    },
    findWorldRoot: { entries: [entriesWorld, entriesArchive, entriesSimple, entriesSymlink].map(enc) },
    buildZip: { inputs: [...inputArrays, ...inputMaps].map(enc) },
  },
};

// Sanity: round-trip each buildZip input through the original.
for (const i of [...inputArrays, ...inputMaps]) { const z = buildZip(i); const es = listZipEntries(z); for (const e of es) readZipEntry(z, e); }
for (const e of entriesWorld) readZipEntry(world, e);
for (const e of entriesArchive) readZipEntry(archive, e);

const raPath = join(here, 'rust-anything.json');
const ra = JSON.parse(readFileSync(raPath, 'utf8'));
ra.domain = domain;
writeFileSync(raPath, JSON.stringify(ra, null, 2) + '\n');
writeFileSync(join(here, 'domain.json'), JSON.stringify(domain, null, 2) + '\n');
console.log('domain written', Object.keys(domain.params).map((k) => k + ':' + Object.entries(domain.params[k]).map(([p, v]) => p + '=' + v.length).join(',')).join(' | '));
