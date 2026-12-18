import test from 'node:test';
import assert from 'node:assert/strict';
import { makeZip } from './helpers.mjs';
import {
  annotationIssues,
  evaluateVersionRange,
  newModCompatibilityIssues,
  parseForgeModsToml,
  readModJarInfo,
} from '../lib/mod-compat.js';

function forgeToml({ modId, version, dependencies = [] }) {
  const lines = [
    'modLoader="javafml" # comment',
    'loaderVersion="[47,)"',
    'license="MIT"',
    '[[mods]] # inline comment',
    `modId="${modId}"`,
    `version="${version}"`,
    `displayName="${modId}"`,
  ];
  for (const dependency of dependencies) {
    lines.push('[[dependencies.' + modId + ']]');
    lines.push(`modId="${dependency.id}"`);
    lines.push(`mandatory=${dependency.mandatory === false ? 'false' : 'true'}`);
    lines.push(`versionRange="${dependency.range}"`);
  }
  return `${lines.join('\n')}\n`;
}

function u1(value) { return Buffer.from([value]); }
function u2(value) { const data = Buffer.alloc(2); data.writeUInt16BE(value); return data; }
function u4(value) { const data = Buffer.alloc(4); data.writeUInt32BE(value >>> 0); return data; }
function utf8(value) { const data = Buffer.from(value, 'utf8'); return Buffer.concat([u1(1), u2(data.length), data]); }
function classInfo(nameIndex) { return Buffer.concat([u1(7), u2(nameIndex)]); }

function modClass(annotationId) {
  const pool = [
    null,
    utf8('com/example/ExampleMod'),
    classInfo(1),
    utf8('java/lang/Object'),
    classInfo(3),
    utf8('Lnet/minecraftforge/fml/common/Mod;'),
    utf8('value'),
    utf8(annotationId),
    utf8('RuntimeVisibleAnnotations'),
  ];
  const annotations = Buffer.concat([u2(1), u2(5), u2(1), u2(6), Buffer.from('s'), u2(7)]);
  const attribute = Buffer.concat([u2(8), u4(annotations.length), annotations]);
  return Buffer.concat([
    u4(0xcafebabe), u2(0), u2(52), u2(pool.length),
    ...pool.slice(1),
    u2(0x21), u2(2), u2(4), u2(0), u2(0), u2(0), u2(1), attribute,
  ]);
}

function jarFor({ modId, version, dependencies = [], annotationId = null }) {
  const entries = { 'META-INF/mods.toml': forgeToml({ modId, version, dependencies }) };
  if (annotationId) entries['com/example/ExampleMod.class'] = modClass(annotationId);
  return makeZip(entries);
}

test('Forge mods.toml parser handles inline comments, placeholders, and dependency blocks', () => {
  const toml = forgeToml({
    modId: 'alpha', version: '1.0.0',
    dependencies: [{ id: 'beta', range: '[2.0.0,)' }, { id: 'gamma', mandatory: false, range: '[0.0.0-NOT-COMPATIBLE]' }],
  });
  const result = parseForgeModsToml(toml);
  assert.equal(result.modLoader, 'javafml');
  assert.equal(result.mods[0].modId, 'alpha');
  assert.equal(result.dependencies[0].owner, 'alpha');
  assert.equal(result.dependencies[0].modId, 'beta');
  assert.equal(result.dependencies[0].versionRange, '[2.0.0,)');
  assert.equal(result.dependencies[1].mandatory, false);
});

test('Forge version range evaluation covers open ranges and explicit conflicts', () => {
  assert.equal(evaluateVersionRange('[19.0.0.91,)', '19.0.0.96'), 'ok');
  assert.equal(evaluateVersionRange('[19.0.0.91,)', '18.0.0.592'), 'incompatible');
  assert.equal(evaluateVersionRange('[1.0.0,2.0.0)', '1.0.0'), 'ok');
  assert.equal(evaluateVersionRange('[1.0.0,2.0.0)', '2.0.0'), 'incompatible');
  assert.equal(evaluateVersionRange('[1.2.0,)', '1.2.0-hotfix2'), 'ok');
  assert.equal(evaluateVersionRange('[1.2.0,)', '1.1.8-hotfix2'), 'incompatible');
  assert.equal(evaluateVersionRange('[1.0.0,2.0.0)', '2.0.0-beta'), 'ok');
  assert.equal(evaluateVersionRange('[0.0.0-NOT-COMPATIBLE]', '8.0.3'), 'incompatible');
  assert.equal(evaluateVersionRange('*', 'anything'), 'ok');
  assert.equal(evaluateVersionRange('[1.2.3,4.5.6]', 'not-a-numeric-version'), 'unknown');
});

test('Forge version ranges accept MC-prefixed builds, hotfix qualifiers, unions and plain exact versions', () => {
  assert.equal(evaluateVersionRange('[1.1.8-hotfix,1.1.9-alpha),[1.2.0,1.3.0-alpha)', '1.2.0-hotfix2'), 'ok');
  assert.equal(evaluateVersionRange('[1.20.1-1.4.10,)', '1.20.1-1.4.12'), 'ok');
  assert.equal(evaluateVersionRange('[1.20.1-1.4.10,)', '1.20.1-1.4.7'), 'incompatible');
  assert.equal(evaluateVersionRange('[1.3.0,)', '1.20.1-1.4.7'), 'ok');
  assert.equal(evaluateVersionRange('[1.2.107.+,)', '1.2.107.1240'), 'ok');
  assert.equal(evaluateVersionRange('[1.0.0-beta.18,)', '1.0.0-beta.47+1.20.1'), 'ok');
  assert.equal(evaluateVersionRange('[11.,)', '11.1.136'), 'ok');
  assert.equal(evaluateVersionRange('2.11.5', '2.12.32'), 'incompatible');
  assert.equal(evaluateVersionRange('2.11.5', '2.11.5'), 'ok');
  assert.equal(evaluateVersionRange('[1.0.0,2.0.0)', '2.0.0-beta'), 'ok');
});

test('a new missing mandatory dependency is reported', () => {
  const old = readModJarInfo(jarFor({ modId: 'alpha', version: '1.0.0' }), 'Alpha-1.jar');
  const next = readModJarInfo(jarFor({
    modId: 'alpha', version: '2.0.0',
    dependencies: [{ id: 'gamma', range: '[1.0.0,)' }],
  }), 'Alpha-2.jar');
  const issues = newModCompatibilityIssues([old], [next]);
  assert.equal(issues.length, 1);
  assert.equal(issues[0].kind, 'missing-dependency');
  assert.equal(issues[0].requester, 'alpha');
  assert.equal(issues[0].dependency, 'gamma');
});

test('Fabric depends and breaks are evaluated when their mod ids exist', () => {
  const fabricJar = makeZip({
    'fabric.mod.json': JSON.stringify({
      schemaVersion: 1,
      id: 'fabric-example',
      version: '1.0.0',
      depends: { 'cloth-config': '>=11.0.0', fabricloader: '>=0.15.0', minecraft: '1.20.1' },
      breaks: { iris: '<1.7.0' },
    }),
  });
  const fabricInfo = readModJarInfo(fabricJar, 'FabricExample.jar');
  assert.equal(fabricInfo.mods[0].id, 'fabric-example');
  assert.equal(fabricInfo.dependencies.some((dependency) => dependency.modId === 'cloth-config' && dependency.ecosystem === 'fabric'), true);
  assert.equal(fabricInfo.dependencies.some((dependency) => dependency.modId === 'iris' && dependency.conflict), true);
  const clothOld = readModJarInfo(jarFor({ modId: 'cloth-config', version: '10.0.0' }), 'ClothConfig.jar');
  const irisOld = readModJarInfo(jarFor({ modId: 'iris', version: '1.6.0' }), 'Iris.jar');
  const issues = newModCompatibilityIssues([], [fabricInfo, clothOld, irisOld]);
  assert.equal(issues.some((issue) => issue.kind === 'dependency' && issue.dependency === 'cloth-config'), true);
  assert.equal(issues.some((issue) => issue.kind === 'conflict' && issue.dependency === 'iris'), true);
  assert.equal(issues.some((issue) => issue.kind === 'missing-dependency'), false);
});

test('a new dependency violation is reported while pre-existing issues are not', () => {
  const beta = readModJarInfo(jarFor({ modId: 'beta', version: '1.0.0', annotationId: 'beta' }), 'Beta.jar');
  const alphaOld = readModJarInfo(jarFor({
    modId: 'alpha', version: '1.0.0',
    dependencies: [{ id: 'beta', range: '[1.0.0,)' }],
  }), 'Alpha.jar');
  const alphaNew = readModJarInfo(jarFor({
    modId: 'alpha', version: '2.0.0',
    dependencies: [{ id: 'beta', range: '[2.0.0,)' }],
  }), 'Alpha-new.jar');
  assert.deepEqual(newModCompatibilityIssues([alphaOld, beta], [alphaOld, beta]), []);
  const issues = newModCompatibilityIssues([alphaOld, beta], [alphaNew, beta]);
  assert.equal(issues.length, 1);
  assert.equal(issues[0].kind, 'dependency');
  assert.equal(issues[0].requester, 'alpha');
  assert.equal(issues[0].dependency, 'beta');
});

test('installed optional incompatibilities are reported as new conflicts', () => {
  const chloride = readModJarInfo(jarFor({
    modId: 'chloride', version: '2.0.3',
    dependencies: [{ id: 'toastcontrol', mandatory: false, range: '[0.0.0-NOT-COMPATIBLE]' }],
  }), 'Chloride.jar');
  const toast = readModJarInfo(jarFor({ modId: 'toastcontrol', version: '8.0.3' }), 'Toast.jar');
  const issues = newModCompatibilityIssues([], [chloride, toast]);
  assert.equal(issues.length, 1);
  assert.equal(issues[0].kind, 'conflict');
  assert.equal(issues[0].dependency, 'toastcontrol');
});

test('a class @Mod id that disagrees with mods.toml is detected', () => {
  const bad = readModJarInfo(jarFor({ modId: 'lclogfilter', version: '1.2.1', annotationId: 'logfilter' }), 'logfilter.jar');
  const good = readModJarInfo(jarFor({ modId: 'lclogfilter', version: '1.2.1', annotationId: 'lclogfilter' }), 'good.jar');
  assert.equal(bad.annotationMismatches.length, 1);
  assert.equal(bad.annotationMismatches[0].annotationId, 'logfilter');
  assert.equal(annotationIssues([bad]).length, 1);
  assert.equal(good.annotationMismatches.length, 0);
});

test('loader-hybrid wrappers and JarJar nested jars contribute real metadata', () => {
  const inner = jarFor({
    modId: 'taczexpands', version: '1.4.2',
    dependencies: [{ id: 'tacz', range: '[1.2.0,)' }],
  });
  const hybrid = makeZip({ 'META-INF/mod.jar': inner });
  const hybridInfo = readModJarInfo(hybrid, 'Arcana.jar');
  assert.equal(hybridInfo.readable, true);
  assert.equal(hybridInfo.mods[0].id, 'taczexpands');
  assert.equal(hybridInfo.mods[0].version, '1.4.2');
  assert.equal(hybridInfo.mods[0].nested, false);
  assert.equal(hybridInfo.dependencies[0].modId, 'tacz');
  assert.equal(hybridInfo.dependencies[0].versionRange, '[1.2.0,)');

  const nested = makeZip({ 'META-INF/jarjar/nested-lib.jar': jarFor({ modId: 'nestedlib', version: '2.6.3' }) });
  const outer = makeZip([
    { name: 'META-INF/mods.toml', data: forgeToml({ modId: 'parent', version: '1.2.0' }) },
    { name: 'META-INF/jarjar/nested-lib.jar', data: nested },
  ]);
  const nestedInfo = readModJarInfo(outer, 'Parent.jar');
  assert.deepEqual(nestedInfo.mods.filter((mod) => !mod.nested).map((mod) => mod.id), ['parent']);
  assert.equal(nestedInfo.mods.find((mod) => mod.id === 'nestedlib')?.nested, true);
});
