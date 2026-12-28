import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { detectTranslationQualityIssues, extractHardcodedStringsFromClass, validateTranslatedString } from '../lib/localizer.js';
import { listZipEntries, readZipEntry } from '../lib/zip.js';
import { makeService, makeZip } from './helpers.mjs';

function makeFakeClassWithUtf8(strings) {
  const parts = [];
  const header = Buffer.alloc(10);
  header.writeUInt32BE(0xCAFEBABE, 0);
  header.writeUInt16BE(0, 4);
  header.writeUInt16BE(61, 6);
  header.writeUInt16BE(strings.length + 1, 8);
  parts.push(header);
  for (const str of strings) {
    const buf = Buffer.from(str, 'utf8');
    const tag = Buffer.alloc(3);
    tag[0] = 1; // CONSTANT_Utf8
    tag.writeUInt16BE(buf.length, 1);
    parts.push(tag, buf);
  }
  return Buffer.concat(parts);
}

test('v2.3: hardcoded extractor covers single-word labels, leading placeholders, positional placeholders and multi-line tooltips', () => {
  const cls = makeFakeClassWithUtf8([
    'java/lang/String',
    'Open Arcane Crafting',
    'Settings',
    'Inventory',
    'Minecraft',
    'String',
    'NullPointerException',
    'minecraft:textures/gui/button.png',
    'config_key_name',
    '%s joined the game',
    'Deals %1$s damage to %2$s',
    'Line one\nLine two',
    '已翻译按钮',
    'Right Click To Open',
  ]);
  const extracted = extractHardcodedStringsFromClass(cls);
  assert.ok(extracted.includes('Open Arcane Crafting'));
  assert.ok(extracted.includes('Settings'));
  assert.ok(extracted.includes('Inventory'));
  assert.ok(extracted.includes('%s joined the game'));
  assert.ok(extracted.includes('Deals %1$s damage to %2$s'));
  assert.ok(extracted.includes('Line one\nLine two'));
  assert.ok(extracted.includes('Right Click To Open'));
  assert.ok(!extracted.includes('Minecraft'));
  assert.ok(!extracted.includes('String'));
  assert.ok(!extracted.includes('NullPointerException'));
  assert.ok(!extracted.includes('java/lang/String'));
  assert.ok(!extracted.includes('minecraft:textures/gui/button.png'));
  assert.ok(!extracted.includes('config_key_name'));
  assert.ok(!extracted.includes('已翻译按钮'));
});

test('v2.3: translation validation protects placeholders, newlines and color codes; heuristics flag broken or untranslated values', () => {
  assert.equal(validateTranslatedString('Line one\nLine two', '第一行\n第二行'), '第一行\n第二行');
  assert.equal(validateTranslatedString('Line one\nLine two', '第一行 第二行'), null);
  assert.equal(validateTranslatedString('§aReady§r to start', '§a准备就绪§r'), '§a准备就绪§r');
  assert.equal(validateTranslatedString('§aReady§r to start', '准备就绪'), null);
  assert.deepEqual(detectTranslationQualityIssues('Open the menu', 'Open the menu'), ['untranslated']);
  assert.deepEqual(detectTranslationQualityIssues('Confirm', 'Confirm'), []);
  assert.deepEqual(detectTranslationQualityIssues('Confirm', '确认'), []);
  assert.deepEqual(detectTranslationQualityIssues('Starlight Blade', '星光之刃'), []);
  assert.ok(detectTranslationQualityIssues('Domain Expansion', '领域展开的的的').includes('repetition'));
  assert.ok(detectTranslationQualityIssues('Arcane Altar', '锟斤拷').includes('garbled'));
  assert.ok(detectTranslationQualityIssues('Deals %s damage', '造成伤害').includes('format'));
  assert.ok(detectTranslationQualityIssues('Open the menu', '???.Open').length > 0);
  assert.deepEqual(detectTranslationQualityIssues('Confirm', '译:Confirm'), []);
});

test('v2.3: layer 3 scans every class with priority, reports classes/samples, and quality audit regenerates low-quality/OOC translations', async (t) => {
  const calls = [];
  const fakeAi = {
    isAvailable: () => true,
    async complete({ system, prompt }) {
      const parsed = JSON.parse(prompt);
      calls.push({ system, parsed });
      if (system.includes('本地化质检专家')) {
        const retranslate = [];
        const notes = {};
        for (const [index, pair] of Object.entries(parsed)) {
          if (pair && typeof pair === 'object' && pair.en === 'Malevolent Shrine') {
            retranslate.push(Number(index));
            notes[index] = 'OOC 译名，不符合原著';
          }
        }
        return JSON.stringify({ retranslate, notes });
      }
      if (system.includes('本地化总监')) {
        return JSON.stringify({ 'Cursed Energy': '咒力', 'Domain Expansion': '领域展开' });
      }
      const map = {
        'Malevolent Shrine': '伏魔御厨子',
        'Domain Expansion': '领域展开',
        Settings: '设置',
        'Line one\nLine two': '第一行\n第二行',
        'Right Click To Open': '右键打开',
        'Cursed Energy': '咒力',
        'Satoru Gojo': '五条悟',
      };
      const out = {};
      for (const [index, en] of Object.entries(parsed)) out[index] = map[en] ?? `汉化:${en}`;
      return JSON.stringify(out);
    },
  };
  const { gameDir, service } = await makeService(t, { serviceOptions: { ai: fakeAi } });
  const versionDir = join(gameDir, 'versions', '1.21.1-fabric');
  const modJar = makeZip({
    'fabric.mod.json': JSON.stringify({
      schemaVersion: 1,
      id: 'jjk',
      name: 'Jujutsu Craft',
      description: 'Jujutsu Kaisen mod for Minecraft',
      version: '1.0.0',
    }),
    'com/example/content/ModContentCatalog.class': makeFakeClassWithUtf8([
      'Settings',
      'Right Click To Open',
      'Line one\nLine two',
      'Minecraft',
      'NullPointerException',
    ]),
    'assets/jjk/lang/en_us.json': JSON.stringify({
      'item.jjk.cursed_energy': 'Cursed Energy',
      'item.jjk.domain': 'Domain Expansion',
      'item.jjk.gojo': 'Satoru Gojo',
      'item.jjk.shrine': 'Malevolent Shrine',
      'gui.jjk.settings': 'Settings',
    }),
    'assets/jjk/lang/zh_cn.json': JSON.stringify({
      'item.jjk.cursed_energy': '咒力',
      'item.jjk.domain': '领域展开的的的',
      'item.jjk.gojo': '五条悟',
      'item.jjk.shrine': '邪恶神社',
      'gui.jjk.settings': 'Settings',
    }),
  });
  await writeFile(join(versionDir, 'mods', 'jjk.jar'), modJar);
  await writeFile(join(versionDir, 'options.txt'), 'lang:en_us\n');

  const scan = await service.estimateLocalizationTokens({ includeLayer2: false, includeLayer3: true });
  assert.equal(scan.qualityAudit.enabled, true);
  assert.equal(scan.qualityAudit.heuristicIssues, 1);
  assert.equal(scan.qualityAudit.samples[0].key, 'item.jjk.domain');
  assert.equal(scan.qualityAudit.reviewCandidates, 3);
  assert.equal(scan.layer3Detected.classesScanned, 1);
  assert.equal(scan.layer3Detected.hardcodedStrings, 3);
  assert.ok(scan.layer3Detected.samples.includes('Settings'));
  assert.equal(scan.missingKeys, 2);

  const job = await service.applyLocalizationPack({
    useAi: true,
    includeLayer2: false,
    includeLayer3: true,
    qualityAudit: true,
    autoEnablePack: false,
  });
  const done = await service.waitForJob(job.id);
  assert.equal(done.status, 'done', done.error?.message);
  assert.equal(done.result.qualityReviewed, 3);
  assert.equal(done.result.qualityFlaggedByAi, 1);
  assert.equal(done.result.qualityHeuristicIssues, 1);
  assert.equal(done.result.qualityRegenerated, 2);
  assert.ok(done.result.qualityReviewDetails.some((item) => item.en === 'Malevolent Shrine'));

  const zipBuf = await readFile(done.result.packPath);
  const entries = listZipEntries(zipBuf);
  const zh = JSON.parse(readZipEntry(zipBuf, entries.find((entry) => entry.name === 'assets/jjk/lang/zh_cn.json')).toString('utf8'));
  assert.equal(zh['item.jjk.domain'], '领域展开');
  assert.equal(zh['item.jjk.shrine'], '伏魔御厨子');
  assert.equal(zh['gui.jjk.settings'], '设置');
  assert.equal(zh['item.jjk.cursed_energy'], undefined);
  assert.equal(zh['item.jjk.gojo'], undefined);

  const dict = JSON.parse(readZipEntry(zipBuf, entries.find((entry) => entry.name === 'dsh-hardcoded-dictionary.json')).toString('utf8'));
  assert.equal(dict.Settings, '设置');
  assert.equal(dict['Right Click To Open'], '右键打开');
  assert.equal(dict['Line one\nLine two'], '第一行\n第二行');

  const reviewCall = calls.find((call) => call.system.includes('本地化质检专家'));
  assert.ok(reviewCall);
  assert.match(reviewCall.system, /Jujutsu Craft/u);
  assert.match(reviewCall.system, /咒力/u);
  const translationCall = calls.find((call) => (
    !call.system.includes('本地化质检专家')
    && !call.system.includes('本地化总监')
    && call.parsed
    && Object.values(call.parsed).includes('Malevolent Shrine')
  ));
  assert.ok(translationCall);
  assert.match(translationCall.system, /Jujutsu Craft/u);
  assert.match(translationCall.system, /本整合包统一术语表/u);
  assert.match(translationCall.system, /领域展开/u);

  // AI reviewer verdicts are cached and a rescan sees a clean, covered instance.
  const after = await service.estimateLocalizationTokens({ includeLayer2: false, includeLayer3: true });
  assert.equal(after.missingKeys, 0);
  assert.equal(after.qualityAudit.heuristicIssues, 0);
  assert.equal(after.layer3Detected.hardcodedStrings, 0);
  assert.ok(after.layer3Detected.coveredHardcodedStrings >= 3);
  assert.equal(after.optimization.uniqueToTranslate, 0);
});
