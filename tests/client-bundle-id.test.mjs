import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('client bundle registers under the installed package name so the sidebar slot is discovered', async () => {
  const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  const client = await readFile(new URL('../client.js', import.meta.url), 'utf8');

  assert.equal(typeof packageJson.name, 'string');
  assert.ok(packageJson.name.length > 0);
  assert.ok(client.includes(`id: ${JSON.stringify(packageJson.name)},`), 'client module id must equal package.json name');
  assert.equal((client.match(/__ModuleLoader__\.load\(/gu) ?? []).length, 1);
});
