// Extra domain inputs for error paths that generated inputs cannot reach cheaply.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { listZipEntries } from '../../lib/zip.js';
import { makeZip } from '../../tests/helpers.mjs';
const here = dirname(fileURLToPath(import.meta.url));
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
const lines = [];
const simple = makeZip({ 'x.txt': 'ok' });
// ZIP64 EOCD fields on a tiny archive.
{
  const zip = Buffer.from(simple);
  const e = zip.length - 22;
  zip.writeUInt16LE(0xffff, e + 8);
  zip.writeUInt16LE(0xffff, e + 10);
  lines.push({ fn: 'listZipEntries', args: [enc(zip)] });
}
// ZIP64 entry-size field in the central directory.
{
  const zip = Buffer.from(simple);
  const e = zip.length - 22;
  const cd = zip.readUInt32LE(e + 16);
  zip.writeUInt32LE(0xffffffff, cd + 20);
  lines.push({ fn: 'listZipEntries', args: [enc(zip)] });
}
// Unsupported method in readZipEntry.
{
  const [entry] = listZipEntries(simple);
  lines.push({ fn: 'readZipEntry', args: [enc(simple), enc({ ...entry, method: 99 }), enc(undefined)] });
}
// ZIP32 entry-count overflow in buildZip (needs more than 0xffff entries).
{
  const many = Array.from({ length: 0x10000 }, () => ({ name: 'a', data: 'x' }));
  lines.push({ fn: 'buildZip', args: [enc(many)] });
}
writeFileSync(join(here, 'extra-inputs.jsonl'), lines.map((line) => JSON.stringify(line)).join('\n') + '\n');
console.log('extra inputs', lines.length, lines.map((l) => l.fn).join(','));
