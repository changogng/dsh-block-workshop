/** Builds the browser module into the CommonJS-body format expected by DSH's module loader. */

import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const require = createRequire(import.meta.url);
const packageJson = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
const moduleId = String(packageJson.name ?? '').trim();
if (!moduleId) throw new Error('package.json must declare a non-empty name for the client module id.');

async function loadEsbuild() {
  const candidates = [
    process.env.ESBUILD_PATH,
    'esbuild',
    'C:/DSH/node_modules/.pnpm/esbuild@0.28.1/node_modules/esbuild/lib/main.js',
    'C:/DSH/node_modules/.pnpm/esbuild@0.25.12/node_modules/esbuild/lib/main.js',
  ].filter(Boolean);
  for (const candidate of candidates) {
    try {
      const resolved = candidate.startsWith('C:') || candidate.startsWith('/') ? candidate : require.resolve(candidate);
      return await import(pathToFileURL(resolved).href);
    } catch {
      // Try the next known build tool location.
    }
  }
  throw new Error('esbuild was not found; set ESBUILD_PATH to its lib/main.js file.');
}

const esbuild = await loadEsbuild();
const result = await esbuild.build({
  entryPoints: [join(root, 'src', 'entry.jsx')],
  absWorkingDir: root,
  bundle: true,
  write: false,
  platform: 'browser',
  format: 'cjs',
  target: ['es2020'],
  jsx: 'automatic',
  external: ['react', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'react-dom'],
  loader: { '.css': 'text' },
  charset: 'utf8',
  legalComments: 'none',
  logLevel: 'info',
});
const code = result.outputFiles[0].text;
const wrapped = [
  'window.__ModuleLoader__.load({',
  `  id: ${JSON.stringify(moduleId)},`,
  '  factory(require) {',
  '    var module = { exports: {} };',
  '    var exports = module.exports;',
  code.replace(/\r\n/g, '\n'),
  '    return module.exports.default ?? module.exports;',
  '  },',
  '});',
  '',
].join('\n');
await writeFile(join(root, 'client.js'), wrapped, 'utf8');
console.log(`Built client.js (${(Buffer.byteLength(wrapped) / 1024).toFixed(1)} KiB)`);
