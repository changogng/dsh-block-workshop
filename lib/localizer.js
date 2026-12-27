/**
 * Increment 3: Advanced, token-efficient 3-layer Minecraft Auto Localizer.
 *
 * Cost-optimization pipeline:
 * 1. Non-translatable filter (skips numbers, pure format codes, URLs, symbols).
 * 2. Persistent translation memory (<dataDir>/localize-cache.json) for 0-token reuse.
 * 3. Built-in Minecraft domain glossary for high-frequency UI/material terms (0-token).
 * 4. Cross-mod global string deduplication (translate each unique English string once).
 * 5. Compact indexed batch protocol (omits verbose dot-separated lang keys from LLM I/O,
 *    cutting prompt + completion tokens by ~50–65% vs naive key-value JSON).
 * 6. Format-placeholder guardrail (%s, %1$s, %.1f, §a-§r) to prevent runtime crashes.
 *
 * 3-Layer safe output (never modifies or repacks any mod JAR):
 * - Layer 1: Standard toggleable resource pack (resourcepacks/DSH-AutoZhCN-<ver>.zip) + optional options.txt auto-enable.
 * - Layer 2: FTB Quests SNBT (title/subtitle) & KubeJS lang localization (snapshot-protected).
 * - Layer 3: JVM .class constant-pool hardcoded English UI scanner -> dsh-hardcoded-dictionary.json runtime bridge export.
 */

import { lstat, mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { KIND_META } from './constants.js';
import { PclBoxError, asPclBoxError } from './errors.js';
import { assertNotSymlink, assertPathInside, atomicWriteFile, atomicWriteJson, atomicWriteTextSafe, pathExists, readJsonFile, safeFileName } from './fs-utils.js';
import { listRegularFiles } from './minecraft.js';
import { buildZip, listZipEntries, readZipEntry, validateZipLimits } from './zip.js';
import { estimateTextTokens, extractJsonObject } from './ai.js';

const LANG_JSON_RE = /^assets\/([^/]+)\/lang\/(en_us|zh_cn)\.json$/iu;
const KEYS_PER_BATCH = 24;
const COMPACT_SYSTEM_PROMPT_TOKENS = 135;
const NAIVE_SYSTEM_PROMPT_TOKENS = 210;
const MAX_JARS_TO_SCAN = 300;
const MAX_HARDCODED_CLASSES_PER_JAR = 40;
const MAX_HARDCODED_PER_MOD = 60;
/** In-process cache of JAR scan results, keyed by path/size/mtime/layer3. Pack coverage is applied on top. */
const JAR_SCAN_CACHE = new Map();
const MAX_JAR_SCAN_CACHE_ENTRIES = 800;
const GLOSSARY_STORE_MAX_TERMS = 600;
const PATCHOULI_TEXT_FIELDS = new Set(['name', 'title', 'subtitle', 'text', 'landing_text', 'description', 'caption']);

/** High-frequency Minecraft & modded UI glossary (exact case-insensitive match, 0 Token). */
const BUILTIN_GLOSSARY = new Map(Object.entries({
  'confirm': '确认',
  'cancel': '取消',
  'close': '关闭',
  'back': '返回',
  'done': '完成',
  'save': '保存',
  'reset': '重置',
  'default': '默认',
  'apply': '应用',
  'delete': '删除',
  'remove': '移除',
  'add': '添加',
  'edit': '编辑',
  'search': '搜索',
  'filter': '筛选',
  'settings': '设置',
  'options': '选项',
  'config': '配置',
  'configuration': '配置',
  'general': '常规',
  'advanced': '高级',
  'enabled': '已启用',
  'disabled': '已禁用',
  'enable': '启用',
  'disable': '禁用',
  'on': '开',
  'off': '关',
  'yes': '是',
  'no': '否',
  'none': '无',
  'all': '全部',
  'auto': '自动',
  'manual': '手动',
  'normal': '普通',
  'fast': '流畅',
  'fancy': '高品质',
  'inventory': '物品栏',
  'storage': '存储',
  'energy': '能量',
  'power': '电力',
  'fluid': '流体',
  'liquid': '液体',
  'gas': '气体',
  'heat': '热量',
  'temperature': '温度',
  'speed': '速度',
  'efficiency': '效率',
  'capacity': '容量',
  'input': '输入',
  'output': '输出',
  'input/output': '输入/输出',
  'upgrade': '升级',
  'upgrades': '升级',
  'recipe': '配方',
  'recipes': '配方',
  'crafting': '合成',
  'smelting': '烧炼',
  'fuel': '燃料',
  'progress': '进度',
  'status': '状态',
  'active': '运行中',
  'idle': '空闲',
  'paused': '已暂停',
  'locked': '已锁定',
  'unlocked': '已解锁',
  'owner': '所有者',
  'public': '公开',
  'private': '私有',
  'redstone': '红石',
  'ignored': '忽略',
  'high': '高',
  'low': '低',
  'always active': '始终激活',
  'requires redstone': '需要红石信号',
  'press shift for more info': '按住 Shift 查看更多信息',
  'hold shift for details': '按住 Shift 查看详情',
  'hold shift for more info': '按住 Shift 查看更多信息',
  'right-click to open': '右键打开',
  'shift-right-click': '潜行右键',
  'click to toggle': '点击切换',
  'copper ingot': '铜锭',
  'tin ingot': '锡锭',
  'silver ingot': '银锭',
  'lead ingot': '铅锭',
  'steel ingot': '钢锭',
  'bronze ingot': '青铜锭',
  'aluminum ingot': '铝锭',
  'nickel ingot': '镍锭',
  'zinc ingot': '锌锭',
  'brass ingot': '黄铜锭',
  'uranium ingot': '铀锭',
  'osmium ingot': '锇锭',
  'platinum ingot': '铂锭',
  'electrum ingot': '琥珀金锭',
  'invar ingot': '殷钢锭',
  'constantan ingot': '康铜锭',
  'raw copper': '粗铜',
  'raw iron': '粗铁',
  'raw gold': '粗金',
  'raw tin': '粗锡',
  'raw silver': '粗银',
  'raw lead': '粗铅',
  'raw zinc': '粗锌',
  'copper nugget': '铜粒',
  'steel nugget': '钢粒',
  'brass nugget': '黄铜粒',
  'zinc nugget': '锌粒',
  'copper plate': '铜板',
  'iron plate': '铁板',
  'gold plate': '金板',
  'steel plate': '钢板',
  'brass sheet': '黄铜板',
  'copper sheet': '铜板',
  'iron sheet': '铁板',
  'golden sheet': '金板',
  'copper dust': '铜粉',
  'iron dust': '铁粉',
  'gold dust': '金粉',
  'steel dust': '钢粉',
  'obsidian dust': '黑曜石粉',
  'sulfur': '硫磺',
  'saltpeter': '硝石',
  'wrench': '扳手',
  'hammer': '锤子',
  'crowbar': '撬棍',
  'backpack': '背包',
  'waystone': '传送石碑',
  'waypoint': '路径点',
  'waypoints': '路径点',
  'teleport': '传送',
  'home': '家',
  'spawn': '出生点',
  'biome': '生物群系',
  'dimension': '维度',
  'overworld': '主世界',
  'the nether': '下界',
  'the end': '末地',
  'health': '生命值',
  'armor': '护甲值',
  'damage': '伤害',
  'attack damage': '攻击伤害',
  'attack speed': '攻击速度',
  'durability': '耐久度',
  'enchantment': '附魔',
  'experience': '经验值',
  'level': '等级',
  'tier': '等级',
  'rarity': '稀有度',
  'common': '常见',
  'uncommon': '罕见',
  'rare': '稀有',
  'epic': '史诗',
  'legendary': '传说',
  'whitelist': '白名单',
  'blacklist': '黑名单',
  'sort': '排序',
  'deposit': '存入',
  'withdraw': '取出',
  'craft': '合成',
  'clear': '清空',
  'refresh': '刷新',
  'export': '导出',
  'import': '导入',
  'copy': '复制',
  'paste': '粘贴',
  'undo': '撤销',
  'redo': '重做',
  'warning': '警告',
  'error': '错误',
  'info': '信息',
  'help': '帮助',
  'credits': '致谢',
  'version': '版本',
  'loading...': '加载中…',
  'empty': '空',
  'full': '已满',
}));

/** Maps Minecraft version string (e.g. "1.21.1") to standard resource pack_format. */
export function resolvePackFormat(mcVersion) {
  const parts = String(mcVersion ?? '').split('.').map((n) => Number.parseInt(n, 10));
  const major = parts[0] || 1;
  const minor = parts[1] || 20;
  const patch = parts[2] || 0;
  if (major !== 1) return 34;
  if (minor >= 21) {
    if (patch >= 5) return 55;
    if (patch >= 4) return 46;
    if (patch >= 2) return 42;
    return 34;
  }
  if (minor === 20) {
    if (patch >= 5) return 32;
    if (patch >= 3) return 22;
    if (patch >= 2) return 18;
    return 15;
  }
  if (minor === 19) return patch >= 4 ? 13 : (patch >= 3 ? 12 : 9);
  if (minor === 18) return 8;
  if (minor === 17) return 7;
  if (minor === 16) return 6;
  return 15;
}

function safeParseLangJson(buffer) {
  try {
    const parsed = JSON.parse(buffer.toString('utf8').replace(/^\uFEFF/u, ''));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed;
  } catch {
    return {};
  }
}

/** Returns true when a string contains real human-readable English text worth translating. */
export function isTranslatableEnglish(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 1500) return false;
  // Already contains CJK characters -> skip
  if (/[\u3400-\u9fff]/u.test(trimmed)) return false;
  // Strip Minecraft format specifiers and color codes before checking for letters
  const stripped = trimmed
    .replace(/§[0-9a-fk-or]/giu, '')
    .replace(/%(?:\d+\$)?[-+# 0,(]*\d*(?:\.\d+)?[a-zA-Z%]/gu, '')
    .replace(/\{[0-9a-zA-Z_.-]+\}/gu, '')
    .replace(/https?:\/\/\S+/giu, '')
    .trim();
  if (!stripped) return false;
  // Must contain at least two Latin letters (skips "X", "I", "V", "100%", "+", etc.)
  const letters = stripped.match(/[a-zA-Z]/gu);
  if (!letters || letters.length < 2) return false;
  // Skip pure snake_case or dot.separated technical identifiers without spaces
  if (!/\s/u.test(stripped) && (/^[a-z0-9_.:/-]+$/u.test(stripped) && (stripped.includes('_') || stripped.includes('.') || stripped.includes('/')))) {
    return false;
  }
  return true;
}

/** Extracts Minecraft printf-style placeholders (%s, %1$s, %.2f) to verify translation safety. */
function extractPlaceholders(text) {
  const matches = String(text).match(/%(?:\d+\$)?[-+# 0,(]*\d*(?:\.\d+)?[sdifbBxX%]/gu) ?? [];
  return matches.filter((m) => m !== '%%').sort();
}

/** Ensures translated text preserves exact format placeholders so Minecraft never throws IllegalFormatException. */
export function validateTranslatedString(enText, zhText) {
  if (typeof zhText !== 'string' || !zhText.trim()) return null;
  const enPh = extractPlaceholders(enText);
  const zhPh = extractPlaceholders(zhText);
  if (enPh.length !== zhPh.length) return null;
  for (let i = 0; i < enPh.length; i += 1) {
    if (enPh[i] !== zhPh[i]) return null;
  }
  return zhText;
}

/**
 * Lightweight JVM .class constant-pool UTF-8 reader (zero dependencies, read-only).
 * Extracts plausible hardcoded English UI/tooltip phrases while filtering out
 * class descriptors, method signatures, NBT keys, and package paths.
 */
export function extractHardcodedStringsFromClass(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 16) return [];
  if (buffer.readUInt32BE(0) !== 0xCAFEBABE) return [];
  const cpCount = buffer.readUInt16BE(8);
  let offset = 10;
  const candidates = [];

  for (let i = 1; i < cpCount && offset < buffer.length; i += 1) {
    const tag = buffer[offset];
    offset += 1;
    if (tag === 1) {
      // CONSTANT_Utf8
      if (offset + 2 > buffer.length) break;
      const len = buffer.readUInt16BE(offset);
      offset += 2;
      if (offset + len > buffer.length) break;
      if (len >= 5 && len <= 120) {
        const str = buffer.subarray(offset, offset + len).toString('utf8');
        if (isLikelyHardcodedUiPhrase(str)) {
          candidates.push(str.trim());
        }
      }
      offset += len;
    } else if (tag === 3 || tag === 4 || tag === 9 || tag === 10 || tag === 11 || tag === 12 || tag === 17 || tag === 18) {
      offset += 4;
    } else if (tag === 5 || tag === 6) {
      offset += 8;
      i += 1; // Long & Double occupy two constant pool slots
    } else if (tag === 7 || tag === 8 || tag === 16 || tag === 19 || tag === 20) {
      offset += 2;
    } else if (tag === 15) {
      offset += 3;
    } else {
      break;
    }
  }
  return candidates;
}

function isLikelyHardcodedUiPhrase(str) {
  const s = str.trim();
  if (s.length < 5 || s.length > 120) return false;
  // Must contain at least one space (two words) and start with an uppercase letter or Minecraft color code
  if (!/\s/u.test(s)) return false;
  if (!/^(?:§[0-9a-fk-or])?[A-Z]/u.test(s)) return false;
  // Reject Java descriptors, paths, SQL, exceptions, logs, URLs, or code fragments
  if (/[/{};=<>\\[\]$@]|https?:|Exception|Error:|WARNING|DEBUG|INFO|minecraft:|java\.|net\.|com\.|org\./u.test(s)) return false;
  // Must be printable ASCII/punctuation/§
  if (!/^[A-Za-z0-9§ .,!?:;'"+%()-]+$/u.test(s)) return false;
  // At least two alphabetic words of length >= 2
  const words = s.replace(/§[0-9a-fk-or]/giu, '').match(/[A-Za-z]{2,}/gu);
  return Boolean(words && words.length >= 2);
}

/** Recursively collects up to maxFiles matching files under a directory. */
async function collectFilesRecursive(dir, ext, maxFiles = 200) {
  if (!(await pathExists(dir))) return [];
  const results = [];
  const stack = [dir];
  while (stack.length > 0 && results.length < maxFiles) {
    const current = stack.pop();
    let entries;
    try {
      entries = await readdir(current, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (results.length >= maxFiles) break;
      const fullPath = join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(fullPath);
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith(ext)) {
        results.push(fullPath);
      }
    }
  }
  return results;
}

/** Extracts title/subtitle English strings from FTB Quests SNBT files. */
const SNBT_FIELD_RE = /^(\s*(?:title|subtitle)\s*:\s*")((?:\\.|[^"\\])+)(")/gmu;

function extractSnbtStrings(content) {
  const found = [];
  SNBT_FIELD_RE.lastIndex = 0;
  let match;
  while ((match = SNBT_FIELD_RE.exec(content)) !== null) {
    const val = match[2];
    if (isTranslatableEnglish(val)) found.push(val);
  }
  return found;
}

/** Recursively collects translatable strings from Patchouli book JSON (en_us locale tree). */
function collectPatchouliStrings(node) {
  const found = [];
  const visit = (value) => {
    if (Array.isArray(value)) {
      for (const item of value) visit(item);
      return;
    }
    if (!value || typeof value !== 'object') return;
    for (const [key, child] of Object.entries(value)) {
      if (typeof child === 'string') {
        if (PATCHOULI_TEXT_FIELDS.has(key) && isTranslatableEnglish(child)) found.push(child);
      } else {
        visit(child);
      }
    }
  };
  visit(node);
  return found;
}

/** Returns a copy of a Patchouli JSON value with recognized text fields translated by `lookup`. */
function localizePatchouliJson(node, lookup, counter) {
  if (Array.isArray(node)) return node.map((item) => localizePatchouliJson(item, lookup, counter));
  if (!node || typeof node !== 'object') return node;
  const output = {};
  for (const [key, child] of Object.entries(node)) {
    if (typeof child === 'string' && PATCHOULI_TEXT_FIELDS.has(key) && isTranslatableEnglish(child)) {
      const zh = lookup(child);
      if (zh) {
        output[key] = zh;
        counter.count += 1;
        continue;
      }
      output[key] = child;
      continue;
    }
    output[key] = localizePatchouliJson(child, lookup, counter);
  }
  return output;
}

/** Persistent cross-run domain glossary so repeated runs skip the glossary LLM call. */
async function loadGlossaryStore(dataDir) {
  const raw = await readJsonFile(join(dataDir, 'localize-glossary.json'), null);
  const terms = new Map();
  if (raw && typeof raw === 'object' && raw.terms && typeof raw.terms === 'object') {
    for (const [k, v] of Object.entries(raw.terms)) {
      if (typeof k === 'string' && typeof v === 'string' && k.trim() && v.trim()) terms.set(k.trim(), v.trim());
    }
  }
  return terms;
}

async function saveGlossaryStore(dataDir, terms) {
  const entries = [...terms.entries()].slice(0, GLOSSARY_STORE_MAX_TERMS);
  await atomicWriteJson(join(dataDir, 'localize-glossary.json'), {
    version: 1,
    updatedAt: new Date().toISOString(),
    terms: Object.fromEntries(entries),
  });
}

/** Keeps only stored glossary terms that actually occur in the strings to translate. */
function selectRelevantGlossary(terms, strings) {
  const out = new Map();
  if (!terms || terms.size === 0 || !Array.isArray(strings) || strings.length === 0) return out;
  const haystack = strings.join('\n').toLowerCase();
  for (const [en, zh] of terms.entries()) {
    if (en.length >= 2 && haystack.includes(en.toLowerCase())) out.set(en, zh);
  }
  return out;
}

async function loadTranslationCache(dataDir) {
  const cachePath = join(dataDir, 'localize-cache.json');
  const raw = await readJsonFile(cachePath, null);
  const map = new Map();
  if (raw && typeof raw === 'object' && raw.entries && typeof raw.entries === 'object') {
    for (const [k, v] of Object.entries(raw.entries)) {
      if (typeof k === 'string' && typeof v === 'string' && v.trim()) {
        map.set(k, v);
      }
    }
  }
  return { cachePath, map };
}

async function saveTranslationCache(cachePath, map) {
  const entries = {};
  let count = 0;
  for (const [k, v] of map.entries()) {
    if (count >= 50000) break;
    entries[k] = v;
    count += 1;
  }
  await atomicWriteJson(cachePath, { version: 1, updatedAt: new Date().toISOString(), entries });
}

const PACK_ZH_LANG_RE = /^assets\/([^/]+)\/lang\/zh_cn\.json$/iu;

/** Infers semantic category from a Minecraft lang key so the LLM can disambiguate polysemous words. */
function inferLangKeyCategory(key) {
  const k = String(key ?? '').toLowerCase();
  if (k.startsWith('item.')) return 'item';
  if (k.startsWith('block.')) return 'block';
  if (k.startsWith('effect.')) return 'effect';
  if (k.startsWith('enchantment.')) return 'enchantment';
  if (k.startsWith('entity.')) return 'entity';
  if (k.startsWith('advancement.') || k.startsWith('advancements.')) return 'advancement';
  if (k.startsWith('biome.')) return 'biome';
  if (k.startsWith('key.') || k.includes('keybind')) return 'keybind';
  if (k.includes('tooltip') || k.includes('.desc') || k.includes('.lore')) return 'tooltip';
  if (k.startsWith('gui.') || k.startsWith('screen.') || k.startsWith('menu.') || k.startsWith('config.') || k.startsWith('text.autoconfig.')) return 'gui';
  if (k.startsWith('itemgroup.') || k.startsWith('creativetab.')) return 'tab';
  if (k.startsWith('death.')) return 'death';
  if (k.startsWith('subtitles.')) return 'subtitle';
  return 'text';
}

/**
 * Reads an existing DSH-AutoZhCN-*.zip localization resource pack (if present)
 * so repeated scans accurately reflect already-covered keys and incremental runs merge cleanly.
 */
async function readExistingLocalizationPack(installRoot, preferredFileName = null) {
  const packDir = join(installRoot, KIND_META.resourcepack.dir);
  const files = (await listRegularFiles(packDir)).filter((f) => f.name.toLowerCase().endsWith('.zip'));
  if (files.length === 0) return null;

  // Prefer the exact target pack name, otherwise newest DSH-AutoZhCN-*.zip
  const candidates = files
    .filter((f) => (preferredFileName && f.name === preferredFileName) || /^DSH-AutoZhCN-.*.zip$/iu.test(f.name))
    .sort((a, b) => {
      if (preferredFileName && a.name === preferredFileName) return -1;
      if (preferredFileName && b.name === preferredFileName) return 1;
      return (b.mtimeMs ?? 0) - (a.mtimeMs ?? 0);
    });

  for (const candidate of candidates) {
    try {
      const buf = await readFile(candidate.path);
      const entries = listZipEntries(buf);
      validateZipLimits(entries);
      const byNamespace = new Map();
      const hardcoded = new Map();
      let totalKeys = 0;
      for (const entry of entries) {
        if (entry.isDirectory) continue;
        if (/^dsh-hardcoded-dictionary\.json$/iu.test(entry.name)) {
          const parsedDict = safeParseLangJson(readZipEntry(buf, entry, { maxBytes: 4 * 1024 * 1024 }));
          for (const [k, v] of Object.entries(parsedDict)) {
            if (typeof v === 'string' && v.trim()) hardcoded.set(k, v);
          }
          continue;
        }
        const m = entry.name.match(PACK_ZH_LANG_RE);
        if (!m) continue;
        const ns = m[1].toLowerCase();
        const parsed = safeParseLangJson(readZipEntry(buf, entry, { maxBytes: 8 * 1024 * 1024 }));
        const cleanObj = {};
        for (const [k, v] of Object.entries(parsed)) {
          if (typeof v === 'string' && v.trim()) {
            cleanObj[k] = v;
            totalKeys += 1;
          }
        }
        if (Object.keys(cleanObj).length > 0) byNamespace.set(ns, cleanObj);
      }
      if (totalKeys > 0 || hardcoded.size > 0) {
        return {
          packFileName: candidate.name,
          packPath: candidate.path,
          byNamespace,
          hardcoded,
          totalKeys,
        };
      }
    } catch {
      // Ignore corrupt or unreadable zip
    }
  }
  return null;
}

/**
 * 1-shot LLM Terminology Anchor for large modpacks (>= 25 unique strings).
 * Extracts a consistent domain glossary (e.g., Jujutsu Craft / Create / Mekanism proper nouns)
 * so every concurrent translation batch uses unified, lore-accurate Chinese terminology.
 */
async function extractModpackGlossaryWithAi(ctx, namespaces, sampleStrings, signal) {
  if (!ctx.ai?.complete || sampleStrings.length < 25) return new Map();
  // Pick up to 60 representative short phrases (prioritizing Title Case / recurring terms)
  const wordFreq = new Map();
  for (const s of sampleStrings) {
    const words = s.match(/[A-Z][a-z]{2,}(?:s+[A-Z][a-z]{2,}){0,2}/gu) ?? [];
    for (const w of words) {
      wordFreq.set(w, (wordFreq.get(w) ?? 0) + 1);
    }
  }
  const topTerms = [...wordFreq.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 35)
    .map(([term]) => term);
  const shortSamples = sampleStrings
    .filter((s) => s.length >= 4 && s.length <= 48)
    .slice(0, 30);
  const termsForAnchor = [...new Set([...topTerms, ...shortSamples])].slice(0, 45);
  if (termsForAnchor.length < 8) return new Map();

  const systemPrompt = [
    '你是资深 Minecraft 模组与动漫/奇幻整合包本地化总监（简体中文）。',
    '根据给出的模组命名空间列表与高频英文词条，提炼 8~24 个最核心的专有名词/体系术语中英对照表（如术式名、机器名、核心资源、维度、Boss、机制名称），确保后续分批翻译术语 100% 统一且符合官方/MCMOD/原作惯用译名。',
    '只返回一个 JSON 对象 {"English Term":"中文译名",...}，不要任何解释或 Markdown。',
  ].join('');
  try {
    const raw = await ctx.ai.complete({
      system: systemPrompt,
      prompt: JSON.stringify({ mods: namespaces.slice(0, 30), terms: termsForAnchor }),
      signal,
      maxTokens: 900,
    });
    const parsed = extractJsonObject(raw);
    const glossary = new Map();
    if (parsed && typeof parsed === 'object') {
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof k === 'string' && typeof v === 'string' && k.trim() && v.trim() && glossary.size < 28) {
          glossary.set(k.trim(), v.trim());
        }
      }
    }
    return glossary;
  } catch {
    return new Map();
  }
}

/** Internal shared scanner used by both read-only estimate and apply pipeline. */
async function scanInstanceLocalization(ctx, options = {}) {
  const target = await ctx.resolveTargetFull();
  ctx.requireValidTarget(target);
  const { map: cacheMap } = await loadTranslationCache(ctx.dataDir);
  const defaultPackBase = safeFileName(`DSH-AutoZhCN-${target.versionId}`, 'DSH-AutoZhCN');
  const preferredPackName = defaultPackBase.toLowerCase().endsWith('.zip') ? defaultPackBase : `${defaultPackBase}.zip`;
  const existingPack = options.ignoreExistingPack
    ? null
    : await readExistingLocalizationPack(target.installRoot, preferredPackName);

  const selectedModSet = Array.isArray(options.selectedMods) && options.selectedMods.length > 0
    ? new Set(options.selectedMods.map((s) => String(s)))
    : null;
  const includeLayer2 = options.includeLayer2 !== false;
  const includeLayer3 = Boolean(options.includeLayer3);

  const modsDir = join(target.installRoot, KIND_META.mod.dir);
  const allJarFiles = (await listRegularFiles(modsDir))
    .filter((file) => file.name.toLowerCase().endsWith('.jar'))
    .slice(0, MAX_JARS_TO_SCAN);
  const jarFiles = selectedModSet
    ? allJarFiles.filter((file) => selectedModSet.has(file.name))
    : allJarFiles;

  let scanCacheHits = 0;
  const outcomes = await ctx.runPool(jarFiles, 8, async (file) => {
    const cacheKey = `${file.path}|${file.size ?? ''}|${file.mtimeMs ?? ''}|${includeLayer3 ? 'l3' : 'l1'}`;
    let raw = JAR_SCAN_CACHE.get(cacheKey) ?? null;
    if (raw) {
      scanCacheHits += 1;
    } else {
      const buffer = await readFile(file.path);
      const entries = listZipEntries(buffer);
      validateZipLimits(entries);
      const byNamespace = new Map();
      const classEntries = [];

      for (const entry of entries) {
        if (entry.isDirectory) continue;
        const match = entry.name.match(LANG_JSON_RE);
        if (match) {
          const ns = match[1].toLowerCase();
          const lang = match[2].toLowerCase();
          if (!byNamespace.has(ns)) byNamespace.set(ns, {});
          byNamespace.get(ns)[lang] = entry;
        } else if (includeLayer3 && entry.name.endsWith('.class') && classEntries.length < MAX_HARDCODED_CLASSES_PER_JAR) {
          // Prioritize client/gui/screen/tooltip classes for hardcoded UI text
          if (/gui|screen|hud|tooltip|menu|widget|client|overlay|config/iu.test(entry.name)) {
            classEntries.push(entry);
          }
        }
      }

      let totalKeys = 0;
      let skippedNonText = 0;
      const enItems = []; // { ns, key, en, category } not already translated inside the mod
      const namespaces = [];

      for (const [ns, pair] of byNamespace.entries()) {
        if (!pair.en_us) continue;
        namespaces.push(ns);
        const enMap = safeParseLangJson(readZipEntry(buffer, pair.en_us, { maxBytes: 4 * 1024 * 1024 }));
        const zhMap = pair.zh_cn
          ? safeParseLangJson(readZipEntry(buffer, pair.zh_cn, { maxBytes: 4 * 1024 * 1024 }))
          : {};
        for (const [key, value] of Object.entries(enMap)) {
          if (typeof value !== 'string' || !value.trim()) continue;
          totalKeys += 1;
          const zhVal = zhMap[key];
          const alreadyInMod = typeof zhVal === 'string' && zhVal.trim() && zhVal.trim() !== value.trim();
          if (alreadyInMod) continue;
          if (!isTranslatableEnglish(value)) {
            skippedNonText += 1;
            continue;
          }
          enItems.push({ ns, key, en: value, category: inferLangKeyCategory(key) });
        }
      }

      // Layer 3: read-only JVM .class constant-pool scan for hardcoded UI phrases
      const hardcodedAll = [];
      if (includeLayer3 && classEntries.length > 0) {
        const hardcodedSeen = new Set();
        for (const cls of classEntries) {
          if (hardcodedAll.length >= MAX_HARDCODED_PER_MOD) break;
          try {
            const classBuf = readZipEntry(buffer, cls, { maxBytes: 512 * 1024 });
            for (const phrase of extractHardcodedStringsFromClass(classBuf)) {
              if (hardcodedSeen.has(phrase)) continue;
              hardcodedSeen.add(phrase);
              hardcodedAll.push(phrase);
              if (hardcodedAll.length >= MAX_HARDCODED_PER_MOD) break;
            }
          } catch {
            // Ignore malformed class entry
          }
        }
      }

      raw = { fileName: file.name, namespaces, totalKeys, skippedNonText, enItems, hardcodedAll };
      JAR_SCAN_CACHE.set(cacheKey, raw);
      if (JAR_SCAN_CACHE.size > MAX_JAR_SCAN_CACHE_ENTRIES) {
        JAR_SCAN_CACHE.delete(JAR_SCAN_CACHE.keys().next().value);
      }
    }

    // Coverage by an existing generated pack depends on that pack, not the JAR, so it is
    // applied on top of the cached JAR extraction.
    let packCoveredKeys = 0;
    const missingItems = [];
    for (const item of raw.enItems) {
      const packZhVal = existingPack?.byNamespace?.get(item.ns)?.[item.key];
      // A generated pack may deliberately keep a proper noun unchanged
      // (e.g. "Minecraft" or "<VAR:...>"). Any non-empty value in our pack is
      // an explicit translation decision, not an untranslated gap.
      if (typeof packZhVal === 'string' && packZhVal.trim()) {
        packCoveredKeys += 1;
        continue;
      }
      missingItems.push(item);
    }
    const hardcodedSet = new Set();
    let hardcodedCoveredCount = 0;
    for (const phrase of raw.hardcodedAll) {
      const packZh = existingPack?.hardcoded?.get(phrase);
      if (typeof packZh === 'string' && packZh.trim()) {
        hardcodedCoveredCount += 1;
        continue;
      }
      hardcodedSet.add(phrase);
    }

    return {
      fileName: raw.fileName,
      namespaces: raw.namespaces,
      totalKeys: raw.totalKeys,
      skippedNonText: raw.skippedNonText,
      packCoveredKeys,
      missingItems,
      hardcodedPhrases: [...hardcodedSet],
      hardcodedCoveredCount,
    };
  });

  // Layer 2: FTB Quests, KubeJS & Patchouli books scan
  const ftbDir = join(target.installRoot, 'config', 'ftbquests');
  const kubeDir = join(target.installRoot, 'kubejs');
  const patchouliDir = join(target.installRoot, 'patchouli_books');
  const patchouliCfgDir = join(target.installRoot, 'config', 'patchouli_books');
  const [hasFtbQuests, hasKubeJs, hasPatchouliRoot, hasPatchouliCfg] = await Promise.all([
    pathExists(ftbDir),
    pathExists(kubeDir),
    pathExists(patchouliDir),
    pathExists(patchouliCfgDir),
  ]);
  const hasPatchouli = hasPatchouliRoot || hasPatchouliCfg;
  let patchouliFiles = 0;
  const patchouliEntries = []; // { filePath, zhPath, strings: string[] }
  let patchouliStringCount = 0;
  if (includeLayer2 && hasPatchouli) {
    const seenPatchouliFiles = new Set();
    const roots = [];
    if (hasPatchouliRoot) roots.push(patchouliDir);
    if (hasPatchouliCfg) roots.push(patchouliCfgDir);
    for (const rootDir of roots) {
      const jsonFiles = await collectFilesRecursive(rootDir, '.json', 120);
      for (const filePath of jsonFiles) {
        seenPatchouliFiles.add(filePath);
        const normalized = filePath.replace(/\\/gu, '/');
        if (!/\/en_us\//iu.test(normalized)) continue;
        const zhPath = filePath.replace(/([\\/])en_us([\\/])/iu, '$1zh_cn$2');
        if (await pathExists(zhPath)) continue;
        try {
          const parsed = JSON.parse((await readFile(filePath, 'utf8')).replace(/^\uFEFF/u, ''));
          const strings = [...new Set(collectPatchouliStrings(parsed))];
          if (strings.length === 0) continue;
          patchouliEntries.push({ filePath, zhPath, strings });
          patchouliStringCount += strings.length;
        } catch {
          // Ignore malformed Patchouli book JSON
        }
      }
    }
    patchouliFiles = seenPatchouliFiles.size;
  }

  const ftbQuestEntries = []; // { filePath, strings: string[] }
  let ftbQuestStringCount = 0;
  if (includeLayer2 && hasFtbQuests) {
    const snbtFiles = await collectFilesRecursive(ftbDir, '.snbt', 120);
    for (const filePath of snbtFiles) {
      try {
        const text = await readFile(filePath, 'utf8');
        const strs = extractSnbtStrings(text);
        if (strs.length > 0) {
          ftbQuestEntries.push({ filePath, strings: strs });
          ftbQuestStringCount += strs.length;
        }
      } catch {
        // Ignore unreadable SNBT file
      }
    }
  }

  const kubeLangItems = []; // { ns, key, en }
  let kubePackCovered = 0;
  if (includeLayer2 && hasKubeJs) {
    const kubeAssetsDir = join(kubeDir, 'assets');
    const enFiles = await collectFilesRecursive(kubeAssetsDir, 'en_us.json', 40);
    for (const filePath of enFiles) {
      try {
        const raw = await readFile(filePath);
        const enMap = safeParseLangJson(raw);
        const zhPath = filePath.replace(/en_us\.json$/iu, 'zh_cn.json');
        const zhMap = (await pathExists(zhPath)) ? safeParseLangJson(await readFile(zhPath)) : {};
        const nsMatch = filePath.replace(/\\/gu, '/').match(/kubejs\/assets\/([^/]+)\/lang\/en_us\.json$/iu);
        const ns = nsMatch ? nsMatch[1].toLowerCase() : 'kubejs';
        for (const [key, value] of Object.entries(enMap)) {
          if (typeof value !== 'string' || !value.trim()) continue;
          const zhVal = zhMap[key];
          if (typeof zhVal === 'string' && zhVal.trim() && zhVal.trim() !== value.trim()) continue;
          if (!isTranslatableEnglish(value)) continue;
          const packZhVal = existingPack?.byNamespace?.get(ns)?.[key];
          if (typeof packZhVal === 'string' && packZhVal.trim() && packZhVal.trim() !== value.trim()) {
            kubePackCovered += 1;
            continue;
          }
          kubeLangItems.push({ ns, key, en: value });
        }
      } catch {
        // Ignore malformed KubeJS lang file
      }
    }
  }

  // Aggregate & run zero-token optimization accounting
  const modReports = [];
  const allLayer1Items = [];
  const allHardcodedMap = new Map(); // phrase -> Set(fileName)
  const allNamespacesSet = new Set();
  const stringContextMap = new Map(); // en -> { ns, category }
  let totalKeys = 0;
  let skippedNonText = 0;
  let alreadyLocalizedKeys = 0;
  let modsWithMissing = 0;
  let modsWithHardcoded = 0;
  let hardcodedCovered = 0;

  for (const outcome of outcomes) {
    if (!outcome.ok || !outcome.value) continue;
    const item = outcome.value;
    totalKeys += item.totalKeys;
    skippedNonText += item.skippedNonText;
    alreadyLocalizedKeys += item.packCoveredKeys ?? 0;
    hardcodedCovered += item.hardcodedCoveredCount ?? 0;
    for (const ns of item.namespaces) allNamespacesSet.add(ns);
    if (item.missingItems.length > 0) {
      modsWithMissing += 1;
      allLayer1Items.push(...item.missingItems);
    }
    if (item.hardcodedPhrases.length > 0) {
      modsWithHardcoded += 1;
      for (const phrase of item.hardcodedPhrases) {
        if (!allHardcodedMap.has(phrase)) allHardcodedMap.set(phrase, new Set());
        allHardcodedMap.get(phrase).add(item.fileName);
      }
    }
    if (item.missingItems.length > 0 || item.hardcodedPhrases.length > 0) {
      let cachedForMod = 0;
      for (const m of item.missingItems) {
        if (cacheMap.has(m.en) || BUILTIN_GLOSSARY.has(m.en.trim().toLowerCase())) cachedForMod += 1;
      }
      modReports.push({
        fileName: item.fileName,
        namespaces: item.namespaces,
        totalKeys: item.totalKeys,
        missingKeys: item.missingItems.length,
        packCoveredKeys: item.packCoveredKeys ?? 0,
        cachedKeys: cachedForMod,
        hardcodedCount: item.hardcodedPhrases.length,
      });
    }
  }
  modReports.sort((a, b) => (b.missingKeys + b.hardcodedCount) - (a.missingKeys + a.hardcodedCount));

  // Build global deduplicated translation worklist across all enabled layers
  const allSourceStrings = [];
  let naiveKeyChars = 0;
  for (const item of allLayer1Items) {
    allSourceStrings.push(item.en);
    if (!stringContextMap.has(item.en)) stringContextMap.set(item.en, { ns: item.ns, category: item.category || 'text' });
    naiveKeyChars += item.ns.length + item.key.length + item.en.length + 10;
  }
  for (const item of kubeLangItems) {
    allSourceStrings.push(item.en);
    if (!stringContextMap.has(item.en)) stringContextMap.set(item.en, { ns: item.ns, category: inferLangKeyCategory(item.key) });
    naiveKeyChars += item.ns.length + item.key.length + item.en.length + 10;
  }
  for (const entry of ftbQuestEntries) {
    for (const s of entry.strings) {
      allSourceStrings.push(s);
      if (!stringContextMap.has(s)) stringContextMap.set(s, { ns: 'ftbquests', category: 'quest' });
      naiveKeyChars += s.length + 18;
    }
  }
  for (const entry of patchouliEntries) {
    for (const s of entry.strings) {
      allSourceStrings.push(s);
      if (!stringContextMap.has(s)) stringContextMap.set(s, { ns: 'patchouli', category: 'book' });
      naiveKeyChars += s.length + 16;
    }
  }
  for (const phrase of allHardcodedMap.keys()) {
    allSourceStrings.push(phrase);
    if (!stringContextMap.has(phrase)) stringContextMap.set(phrase, { ns: 'ui', category: 'gui' });
    naiveKeyChars += phrase.length + 16;
  }

  let cacheHits = 0;
  let glossaryHits = 0;
  const uniquePendingSet = new Set();
  for (const text of allSourceStrings) {
    if (cacheMap.has(text)) {
      cacheHits += 1;
      continue;
    }
    if (BUILTIN_GLOSSARY.has(text.trim().toLowerCase())) {
      glossaryHits += 1;
      continue;
    }
    uniquePendingSet.add(text);
  }
  const uniqueToTranslate = [...uniquePendingSet];
  const nonZeroTokenTotal = allSourceStrings.length - cacheHits - glossaryHits;
  const dedupSaved = Math.max(0, nonZeroTokenTotal - uniqueToTranslate.length);

  // Calculate Naive vs Optimized Token Consumption
  const naivePayloadTokens = allSourceStrings.length > 0
    ? Math.max(1, Math.ceil(naiveKeyChars / 3.8))
    : 0;
  const naiveBatches = allSourceStrings.length > 0 ? Math.ceil(allSourceStrings.length / 40) : 0;
  const naiveInputTokens = allSourceStrings.length > 0 ? naivePayloadTokens + naiveBatches * NAIVE_SYSTEM_PROMPT_TOKENS : 0;
  const naiveOutputTokens = allSourceStrings.length > 0 ? Math.ceil(naivePayloadTokens * 0.95) : 0;
  const naiveTotalTokens = naiveInputTokens + naiveOutputTokens;

  let compactPayloadTokens = 0;
  for (const text of uniqueToTranslate) {
    compactPayloadTokens += estimateTextTokens(text) + 3; // "12:" index prefix
  }
  const batches = uniqueToTranslate.length > 0 ? Math.ceil(uniqueToTranslate.length / KEYS_PER_BATCH) : 0;
  const inputTokens = uniqueToTranslate.length > 0 ? compactPayloadTokens + batches * COMPACT_SYSTEM_PROMPT_TOKENS : 0;
  // Compact indexed JSON output omits verbose keys -> ~0.78x compact payload tokens
  const outputTokens = uniqueToTranslate.length > 0 ? Math.ceil(compactPayloadTokens * 0.78) : 0;
  const totalTokens = inputTokens + outputTokens;
  const savedPercent = naiveTotalTokens > 0
    ? Math.max(0, Math.min(99, Math.round(((naiveTotalTokens - totalTokens) / naiveTotalTokens) * 100)))
    : 0;

  const translatableTotal = Math.max(0, totalKeys - skippedNonText);
  const coveragePercent = translatableTotal > 0
    ? Math.max(0, Math.min(100, Math.round(((translatableTotal - allLayer1Items.length) / translatableTotal) * 100)))
    : 100;

  return {
    target,
    jarFiles,
    cacheMap,
    existingPack,
    allNamespaces: [...allNamespacesSet],
    stringContextMap,
    modReports,
    allLayer1Items,
    kubeLangItems,
    ftbQuestEntries,
    patchouliEntries,
    allHardcodedMap,
    summary: {
      target: {
        minecraftVersion: target.minecraftVersion,
        loader: target.loader,
        versionId: target.versionId,
      },
      scannedMods: jarFiles.length,
      modsWithMissing,
      totalKeys,
      missingKeys: allLayer1Items.length,
      alreadyLocalizedKeys,
      coveragePercent,
      existingPack: existingPack
        ? {
          fileName: existingPack.packFileName,
          coveredKeys: alreadyLocalizedKeys,
          totalPackKeys: existingPack.totalKeys,
          hardcodedDictionaryKeys: existingPack.hardcoded?.size ?? 0,
        }
        : null,
      topMods: modReports.slice(0, 20),
      layer2Detected: {
        ftbQuests: hasFtbQuests,
        ftbQuestFiles: ftbQuestEntries.length,
        ftbQuestStrings: ftbQuestStringCount,
        kubeJs: hasKubeJs,
        kubeJsKeys: kubeLangItems.length,
        kubeJsCoveredKeys: kubePackCovered,
        patchouliBooks: hasPatchouli,
        patchouliFiles,
        patchouliFilesToWrite: patchouliEntries.length,
        patchouliStrings: patchouliStringCount,
      },
      layer3Detected: {
        enabled: includeLayer3,
        modsWithHardcoded,
        hardcodedStrings: allHardcodedMap.size,
        coveredHardcodedStrings: hardcodedCovered,
      },
      optimization: {
        totalCandidates: allSourceStrings.length,
        skippedNonText,
        cacheHits,
        glossaryHits,
        dedupSaved,
        uniqueToTranslate: uniqueToTranslate.length,
        jarCacheHits: scanCacheHits,
        jarCacheMisses: jarFiles.length - scanCacheHits,
        naiveTotalTokens,
        savedPercent,
      },
      tokenEstimate: {
        willUseAi: uniqueToTranslate.length > 0,
        mode: uniqueToTranslate.length > 0 ? 'ai' : 'local',
        inputTokens,
        outputTokens,
        totalTokens,
        batches,
        naiveTotalTokens,
        savedPercent,
        label: 'auto-localize-compact',
      },
    },
    uniqueToTranslate,
  };
}

/**
 * Read-only localization gap scanner & advanced token-savings estimator.
 */
export async function estimateLocalizationTokens(ctx, options = {}) {
  await ctx.init();
  const scan = await scanInstanceLocalization(ctx, options);
  return scan.summary;
}

/** Translates a single compact indexed batch using DSH AI with mod context, domain glossary, and smart retry. */
async function translateCompactBatch(ctx, batchStrings, signal, { stringContextMap = null, domainGlossary = null, modNamespaces = [] } = {}) {
  const indexedInput = {};
  const contextHints = [];
  for (let i = 0; i < batchStrings.length; i += 1) {
    indexedInput[String(i)] = batchStrings[i];
    const meta = stringContextMap?.get(batchStrings[i]);
    if (meta) contextHints.push(`${i}:${meta.category}/${meta.ns}`);
  }
  const glossaryBlock = domainGlossary && domainGlossary.size > 0
    ? `本整合包统一术语表（必须严格遵循）：${JSON.stringify(Object.fromEntries(domainGlossary))}。`
    : '';
  const modsBlock = modNamespaces.length > 0
    ? `当前涉及模组：${modNamespaces.slice(0, 16).join(', ')}。`
    : '';
  const hintBlock = contextHints.length > 0
    ? `词条语义分类（编号:类型/模组）：${contextHints.slice(0, 50).join(', ')}。请结合类型区分多义词（如 block/Chest→箱子、item/Chest→胸甲、effect/Domain→领域）。`
    : '';

  const systemPrompt = [
    '你是资深 Minecraft 模组与整合包汉化专家（简体中文，严格遵循 Minecraft 官方、MCMOD 百科及原作动漫/奇幻惯用译名）。',
    modsBlock,
    glossaryBlock,
    hintBlock,
    '输入是编号字典 {"0":"English",...}，只返回包含全部编号的 JSON 对象 {"0":"中文",...}，不要任何解释、注释或 Markdown 代码块。',
    '严格保留所有格式占位符（%s、%d、%1$s、%.1f）、颜色代码（§a-§r）和换行符，不得增删或改写占位符顺序。',
  ].filter(Boolean).join('');

  const outputBudget = (texts) => Math.min(8192, Math.max(4096, Math.ceil(
    texts.reduce((sum, text) => sum + estimateTextTokens(text) + 3, 0) * 1.35,
  ) + 300));
  const rawReply = await ctx.ai.complete({
    system: systemPrompt,
    prompt: JSON.stringify(indexedInput),
    signal,
    maxTokens: outputBudget(batchStrings),
  });
  const parsed = extractJsonObject(rawReply);
  const translated = new Map();
  const retryItems = [];
  for (let i = 0; i < batchStrings.length; i += 1) {
    const en = batchStrings[i];
    const candidate = parsed && typeof parsed === 'object' ? parsed[String(i)] : null;
    const valid = validateTranslatedString(en, candidate);
    if (valid) translated.set(en, valid);
    else retryItems.push({ en, hadPlaceholderError: Boolean(candidate && typeof candidate === 'string') });
  }

  // Smart Retry & Self-Correction Pass for any dropped or placeholder-mismatched strings
  let retriedCount = 0;
  if (retryItems.length > 0 && retryItems.length <= 25 && !signal?.aborted) {
    try {
      const retryInput = {};
      for (let i = 0; i < retryItems.length; i += 1) retryInput[String(i)] = retryItems[i].en;
      const retrySystem = [
        '你是资深 Minecraft 模组汉化校对专家。以下是上一轮漏译或占位符校验未通过的词条，请逐条补全为自然准确的简体中文。',
        glossaryBlock,
        '极其重要：必须原样保留每条英文中的所有 %s、%d、%1$s、%.1f、§ 颜色代码，不可漏掉任何编号。只返回 JSON 对象 {"0":"中文",...}。',
      ].filter(Boolean).join('');
      const retryRaw = await ctx.ai.complete({
        system: retrySystem,
        prompt: JSON.stringify(retryInput),
        signal,
        maxTokens: outputBudget(retryItems.map((item) => item.en)),
      });
      const retryParsed = extractJsonObject(retryRaw);
      if (retryParsed && typeof retryParsed === 'object') {
        for (let i = 0; i < retryItems.length; i += 1) {
          const en = retryItems[i].en;
          const valid = validateTranslatedString(en, retryParsed[String(i)]);
          if (valid) {
            translated.set(en, valid);
            retriedCount += 1;
          }
        }
      }
    } catch {
      // Non-fatal: preserve already-validated entries from pass 1
    }
  }
  return { translated, retriedCount };
}

/**
 * Translates with adaptive retries. Truncated/malformed model replies are retried
 * in smaller batches before anything is reported as complete. Only strings that
 * still have no valid translation after the final split remain unresolved.
 */
async function translateStringsResilient(ctx, strings, options, stats, depth = 0) {
  if (!strings.length) return new Map();
  let outcome = { translated: new Map(), retriedCount: 0 };
  try {
    outcome = await translateCompactBatch(ctx, strings, ctx.lifecycleSignal, options);
    stats.aiBatchesRun += 1;
    stats.aiRetriedCount += outcome.retriedCount ?? 0;
  } catch (error) {
    stats.batchErrors.push(`${asPclBoxError(error).message}（${strings.length} 条）`);
  }
  const translated = new Map(outcome.translated instanceof Map ? outcome.translated : []);
  for (const [en, zh] of translated.entries()) stats.resolvedMap.set(en, zh);
  const missing = strings.filter((text) => !translated.has(text));
  if (missing.length > 0 && strings.length > 1 && depth < 4 && !ctx.lifecycleSignal?.aborted) {
    const half = Math.ceil(missing.length / 2);
    const chunks = [missing.slice(0, half), missing.slice(half)].filter((chunk) => chunk.length > 0);
    const outcomes = await ctx.runPool(chunks, 2, async (chunk) => (
      translateStringsResilient(ctx, chunk, options, stats, depth + 1)
    ));
    for (const result of outcomes) {
      if (!result.ok || !(result.value instanceof Map)) continue;
      for (const [en, zh] of result.value.entries()) translated.set(en, zh);
    }
  } else if (missing.length > 0) {
    for (const text of missing) stats.unresolved.add(text);
  }
  return translated;
}

/** Atomically enables the generated resource pack in options.txt (and optionally sets lang:zh_cn). */
function updateOptionsTxtForResourcePack(existingText, packEntryName, setZhCn) {
  const lines = existingText ? existingText.split(/\r?\n/u) : [];
  let foundPacks = false;
  let foundLang = false;
  const quotedEntry = `"${packEntryName}"`;

  const updated = lines.map((line) => {
    if (line.startsWith('resourcePacks:')) {
      foundPacks = true;
      const rawList = line.slice('resourcePacks:'.length).trim();
      try {
        const parsed = JSON.parse(rawList);
        if (Array.isArray(parsed)) {
          if (!parsed.includes(packEntryName)) parsed.push(packEntryName);
          return `resourcePacks:${JSON.stringify(parsed)}`;
        }
      } catch {
        // Fallback string append if non-JSON
        if (!rawList.includes(packEntryName) && rawList.endsWith(']')) {
          const inner = rawList.slice(1, -1).trim();
          return `resourcePacks:[${inner ? `${inner},` : ''}${quotedEntry}]`;
        }
      }
      return line;
    }
    if (setZhCn && line.startsWith('lang:')) {
      foundLang = true;
      return 'lang:zh_cn';
    }
    return line;
  });

  if (!foundPacks) updated.push(`resourcePacks:["vanilla",${quotedEntry}]`);
  if (setZhCn && !foundLang) updated.push('lang:zh_cn');
  return `${updated.filter((l, idx, arr) => !(idx === arr.length - 1 && l === '')).join('\n')}\n`;
}

/**
 * Generates the non-destructive Chinese localization resource pack (+ optional Layer 2 & Layer 3)
 * inside a snapshot-protected background job with automatic rollback on failure.
 */
export async function applyLocalizationPack(ctx, input = {}, job) {
  await ctx.init();
  const scan = await scanInstanceLocalization(ctx, {
    selectedMods: input.selectedMods,
    includeLayer2: input.includeLayer2 !== false,
    includeLayer3: Boolean(input.includeLayer3),
  });
  const { target, cacheMap, existingPack, allNamespaces, stringContextMap, allLayer1Items, kubeLangItems, ftbQuestEntries, patchouliEntries, allHardcodedMap } = scan;
  const useAi = input.useAi !== false;
  const autoEnablePack = input.autoEnablePack !== false;
  const setLangZhCn = input.setLangZhCn !== false;
  const maxKeys = Math.max(1, Math.min(50000, Number(input.maxKeys) || 50000));

  const totalCandidates = scan.summary.optimization.totalCandidates;
  if (totalCandidates === 0) {
    const msg = scan.summary.alreadyLocalizedKeys > 0
      ? `当前实例的英文词条已全部由汉化资源包（${scan.summary.existingPack?.fileName ?? 'DSH-AutoZhCN'}）覆盖，无需重复翻译。`
      : '当前实例没有检测到需要汉化的英文词条。';
    throw new PclBoxError('NOTHING_TO_TRANSLATE', msg, { status: 400 });
  }

  const pendingStrings = scan.uniqueToTranslate.slice(0, maxKeys);
  const aiAvailable = ctx.isAiAvailable();
  if (useAi && pendingStrings.length > 0 && !aiAvailable) {
    throw new PclBoxError('AI_UNAVAILABLE', '当前 DSH 没有可用的默认模型，无法执行 AI 翻译；你可以关闭 AI 仅导出缓存与术语库词条。', { status: 503 });
  }

  const bucket = ctx.getBucket(target.gameDir, true);
  job.report({ phaseKey: 'snapshot', current: 0, total: 1, item: '一键汉化前快照', message: '正在创建汉化前安全快照' });
  const snapshot = await ctx.createSnapshot(target, bucket, {
    reason: 'update',
    label: `一键全量汉化前（${totalCandidates} 词条）`,
  });

  const resolvedMap = new Map();
  // Seed from local translation cache and built-in glossary (0 token)
  for (const [k, v] of cacheMap.entries()) resolvedMap.set(k, v);

  let aiTranslatedCount = 0;
  let domainGlossaryCount = 0;
  let domainGlossaryReused = 0;
  const translationStats = {
    aiBatchesRun: 0,
    aiRetriedCount: 0,
    batchErrors: [],
    unresolved: new Set(),
    resolvedMap,
  };

  if (useAi && pendingStrings.length > 0 && ctx.ai?.complete) {
    let domainGlossary = new Map();
    const glossaryStore = await loadGlossaryStore(ctx.dataDir);
    const storedGlossary = selectRelevantGlossary(glossaryStore, pendingStrings);
    for (const [en, zh] of storedGlossary.entries()) domainGlossary.set(en, zh);
    domainGlossaryReused = storedGlossary.size;
    if (pendingStrings.length >= 25) {
      const needFreshGlossary = storedGlossary.size < 6;
      if (needFreshGlossary) {
        job.report({
          phaseKey: 'translating',
          current: 0,
          total: Math.ceil(pendingStrings.length / KEYS_PER_BATCH) + 1,
          item: '提炼整合包专有名词术语表',
          message: '正在使用 LLM 提炼整合包统一术语表以保证跨批次译名一致',
        });
        const freshGlossary = await extractModpackGlossaryWithAi(ctx, allNamespaces, pendingStrings, ctx.lifecycleSignal);
        for (const [en, zh] of freshGlossary.entries()) {
          glossaryStore.set(en, zh);
          domainGlossary.set(en, zh);
        }
        if (freshGlossary.size > 0) {
          try {
            await saveGlossaryStore(ctx.dataDir, glossaryStore);
          } catch {
            // Glossary persistence is best-effort; translation continues with the in-memory map.
          }
        }
      }
      domainGlossaryCount = domainGlossary.size;
    }

    const batches = [];
    for (let i = 0; i < pendingStrings.length; i += KEYS_PER_BATCH) {
      batches.push(pendingStrings.slice(i, i + KEYS_PER_BATCH));
    }
    const batchJobs = batches.map((strings, index) => ({ index, strings }));
    let completedBatches = 0;
    job.report({
      phaseKey: 'translating',
      current: 0,
      total: batches.length,
      item: `准备并发翻译 ${batches.length} 批（上下文增强 + 术语锚定）`,
      message: `正在并发翻译去重词条（0/${batches.length}）`,
    });
    const batchOutcomes = await ctx.runPool(batchJobs, 3, async ({ index, strings }) => {
      const translated = await translateStringsResilient(ctx, strings, {
        stringContextMap,
        domainGlossary,
        modNamespaces: allNamespaces,
      }, translationStats);
      completedBatches += 1;
      job.report({
        phaseKey: 'translating',
        current: completedBatches,
        total: batches.length,
        item: `已完成 ${completedBatches}/${batches.length} 批（批次 #${index + 1}）`,
        message: `正在并发翻译去重词条批次 ${completedBatches}/${batches.length}`,
      });
      return translated;
    });
    for (const outcome of batchOutcomes) {
      if (outcome.ok && outcome.value instanceof Map) {
        for (const [en, zh] of outcome.value.entries()) {
          resolvedMap.set(en, zh);
          cacheMap.set(en, zh);
          aiTranslatedCount += 1;
        }
      } else if (!outcome.ok) {
        translationStats.batchErrors.push(asPclBoxError(outcome.error).message);
      }
    }
    if (aiTranslatedCount > 0) {
      const cachePath = join(ctx.dataDir, 'localize-cache.json');
      await saveTranslationCache(cachePath, cacheMap);
    }
  }

  const untranslated = pendingStrings.filter((en) => (
    !resolvedMap.has(en) && !BUILTIN_GLOSSARY.has(en.trim().toLowerCase())
  ));
  const untranslatedCount = untranslated.length;
  if (untranslatedCount > 0) {
    job.report({
      phaseKey: 'packaging',
      current: 0,
      total: 1,
      item: `仍有 ${untranslatedCount} 条未翻译`,
      message: `AI 批次已重试与拆分，仍有 ${untranslatedCount} 条未翻译；本次会保留已有成果并明确标记为部分完成`,
    });
  }

  // Helper to resolve any English string from cache -> AI result -> built-in glossary
  const lookupZh = (en) => {
    if (resolvedMap.has(en)) return resolvedMap.get(en);
    const gl = BUILTIN_GLOSSARY.get(en.trim().toLowerCase());
    if (gl) return gl;
    return null;
  };

  // Assemble Layer 1 + KubeJS resource pack files
  job.report({ phaseKey: 'packaging', current: 0, total: 1, item: '打包汉化资源包', message: '正在生成零侵入中文资源包 ZIP' });
  const byNamespace = new Map();
  let preservedExistingKeys = 0;
  if (existingPack?.byNamespace) {
    for (const [ns, entries] of existingPack.byNamespace.entries()) {
      byNamespace.set(ns, { ...entries });
      preservedExistingKeys += Object.keys(entries).length;
    }
  }
  let layer1TranslatedKeys = 0;

  for (const item of [...allLayer1Items, ...kubeLangItems]) {
    const zh = lookupZh(item.en);
    if (!zh) continue;
    if (!byNamespace.has(item.ns)) byNamespace.set(item.ns, {});
    byNamespace.get(item.ns)[item.key] = zh;
    layer1TranslatedKeys += 1;
  }

  // Assemble Layer 3 hardcoded runtime bridge dictionary
  const hardcodedDict = {};
  if (existingPack?.hardcoded) {
    for (const [en, zh] of existingPack.hardcoded.entries()) hardcodedDict[en] = zh;
  }
  let layer3TranslatedCount = 0;
  if (input.includeLayer3 && allHardcodedMap.size > 0) {
    for (const phrase of allHardcodedMap.keys()) {
      const zh = lookupZh(phrase);
      if (zh) {
        hardcodedDict[phrase] = zh;
        layer3TranslatedCount += 1;
      }
    }
  }

  const packFormat = resolvePackFormat(target.minecraftVersion);
  const zipEntries = [
    {
      name: 'pack.mcmeta',
      data: `${JSON.stringify({
        pack: {
          pack_format: packFormat,
          description: `DSH 方块工坊一键智能汉化包 (${target.versionId})`,
        },
      }, null, 2)}\n`,
    },
  ];

  for (const [ns, entries] of byNamespace.entries()) {
    zipEntries.push({
      name: `assets/${ns}/lang/zh_cn.json`,
      data: `${JSON.stringify(entries, null, 2)}\n`,
    });
  }

  if (Object.keys(hardcodedDict).length > 0) {
    zipEntries.push({
      name: 'dsh-hardcoded-dictionary.json',
      data: `${JSON.stringify(hardcodedDict, null, 2)}\n`,
    });
  }

  // Layer 2: FTB Quests SNBT in-place localization (snapshot-backed)
  let ftbQuestsUpdatedFiles = 0;
  let ftbQuestsTranslatedStrings = 0;
  const ftbBackups = []; // in-memory rollback buffer for this job
  let patchouliFilesWritten = 0;
  let patchouliTranslatedStrings = 0;
  const patchouliCreated = []; // files (and directories) created by this job, removed on failure

  try {
    if (input.includeLayer2 !== false && ftbQuestEntries.length > 0) {
      const ftbRoot = resolve(target.installRoot, 'config', 'ftbquests');
      for (const entry of ftbQuestEntries) {
        assertPathInside(ftbRoot, entry.filePath, 'FTB Quests 目录');
        const st = await lstat(entry.filePath);
        if (st.isSymbolicLink() || !st.isFile()) continue;
        const original = await readFile(entry.filePath, 'utf8');
        let changed = false;
        SNBT_FIELD_RE.lastIndex = 0;
        const nextContent = original.replace(SNBT_FIELD_RE, (full, prefix, val, suffix) => {
          const zh = lookupZh(val);
          if (!zh) return full;
          changed = true;
          ftbQuestsTranslatedStrings += 1;
          const escaped = zh.replace(/\\/gu, '\\\\').replace(/"/gu, '\\"');
          return `${prefix}${escaped}${suffix}`;
        });
        if (changed) {
          ftbBackups.push({ filePath: entry.filePath, original });
          const tmp = `${entry.filePath}.pclbox.tmp`;
          await writeFile(tmp, nextContent, 'utf8');
          await rename(tmp, entry.filePath);
          ftbQuestsUpdatedFiles += 1;
        }
      }
    }

    // Layer 2: Patchouli books — write zh_cn locale copies beside en_us (never overwriting)
    if (input.includeLayer2 !== false && patchouliEntries.length > 0) {
      for (const entry of patchouliEntries) {
        assertPathInside(target.installRoot, entry.filePath, 'Patchouli 书籍目录');
        assertPathInside(target.installRoot, entry.zhPath, 'Patchouli 书籍目录');
        if (await pathExists(entry.zhPath)) continue;
        const st = await lstat(entry.filePath);
        if (st.isSymbolicLink() || !st.isFile()) continue;
        let parsed;
        try {
          parsed = JSON.parse((await readFile(entry.filePath, 'utf8')).replace(/^\uFEFF/u, ''));
        } catch {
          continue;
        }
        const counter = { count: 0 };
        const localized = localizePatchouliJson(parsed, lookupZh, counter);
        if (counter.count === 0) continue;
        const zhDir = dirname(entry.zhPath);
        const dirExisted = await pathExists(zhDir);
        await mkdir(zhDir, { recursive: true });
        if (!dirExisted) patchouliCreated.push({ dir: zhDir });
        await atomicWriteFile(entry.zhPath, `${JSON.stringify(localized, null, 2)}\n`);
        patchouliCreated.push({ file: entry.zhPath });
        patchouliFilesWritten += 1;
        patchouliTranslatedStrings += counter.count;
      }
    }

    zipEntries.push({
      name: 'dsh-localize-manifest.json',
      data: `${JSON.stringify({
        generatedAt: new Date().toISOString(),
        minecraftVersion: target.minecraftVersion,
        loader: target.loader,
        versionId: target.versionId,
        layer1Namespaces: byNamespace.size,
        layer1TranslatedKeys,
        layer2FtbQuestFiles: ftbQuestsUpdatedFiles,
        layer2FtbQuestStrings: ftbQuestsTranslatedStrings,
        layer2PatchouliFiles: patchouliFilesWritten,
        layer2PatchouliStrings: patchouliTranslatedStrings,
        layer3HardcodedEntries: layer3TranslatedCount,
        aiBatchesRun: translationStats.aiBatchesRun,
        aiTranslatedCount,
        domainGlossaryReused,
        untranslatedCount,
        complete: untranslatedCount === 0,
        batchErrors: translationStats.batchErrors.slice(0, 12),
        optimization: scan.summary.optimization,
      }, null, 2)}\n`,
    });

    const packDir = join(target.installRoot, KIND_META.resourcepack.dir);
    await mkdir(packDir, { recursive: true });
    const baseName = safeFileName(input.packFileName || `DSH-AutoZhCN-${target.versionId}`, 'DSH-AutoZhCN');
    const packFileName = baseName.toLowerCase().endsWith('.zip') ? baseName : `${baseName}.zip`;
    const packPath = resolve(packDir, packFileName);
    assertPathInside(packDir, packPath, '资源包目录');
    if (await pathExists(packPath)) {
      const packStat = await lstat(packPath);
      if (packStat.isSymbolicLink()) {
        throw new PclBoxError('UNSAFE_PATH', '目标资源包路径是符号链接，已拒绝覆盖。', { status: 400 });
      }
    }

    const zipBuffer = buildZip(zipEntries);
    await atomicWriteFile(packPath, zipBuffer);

    let optionsUpdated = false;
    if (autoEnablePack) {
      const optionsPath = resolve(target.installRoot, 'options.txt');
      await assertNotSymlink(optionsPath, 'options.txt');
      const existing = (await pathExists(optionsPath)) ? await readFile(optionsPath, 'utf8') : '';
      const nextOptions = updateOptionsTxtForResourcePack(existing, `file/${packFileName}`, setLangZhCn);
      await atomicWriteTextSafe(target.installRoot, optionsPath, nextOptions, 'options.txt');
      optionsUpdated = true;
    }

    job.report({
      phaseKey: 'done',
      message: untranslatedCount > 0
        ? `部分完成：已保存 ${aiTranslatedCount} 条 AI 译文，仍有 ${untranslatedCount} 条未翻译；可直接再次运行以增量补齐`
        : `汉化完成：本次新增 ${aiTranslatedCount} 条 AI 译文，剩余未翻译 0 条`,
    });

    return {
      snapshot,
      packFileName,
      packPath,
      packFormat,
      optionsUpdated,
      layer1Namespaces: byNamespace.size,
      layer1TranslatedKeys,
      layer2FtbQuestFiles: ftbQuestsUpdatedFiles,
      layer2FtbQuestStrings: ftbQuestsTranslatedStrings,
      layer2PatchouliFiles: patchouliFilesWritten,
      layer2PatchouliStrings: patchouliTranslatedStrings,
      layer3HardcodedEntries: layer3TranslatedCount,
      aiBatchesRun: translationStats.aiBatchesRun,
      aiTranslatedCount,
      aiRetriedCount: translationStats.aiRetriedCount,
      domainGlossaryCount,
      domainGlossaryReused,
      preservedExistingKeys,
      batchErrors: translationStats.batchErrors,
      untranslatedCount,
      untranslatedSamples: untranslated.slice(0, 12),
      complete: untranslatedCount === 0,
      optimization: scan.summary.optimization,
    };
  } catch (error) {
    // Restore any modified FTB Quests SNBT files and snapshot on failure
    for (const bak of ftbBackups) {
      try {
        await writeFile(bak.filePath, bak.original, 'utf8');
      } catch {
        // Best-effort restore before full snapshot rollback
      }
    }
    for (const created of [...patchouliCreated].reverse()) {
      try {
        if (created.file) await rm(created.file, { force: true });
        else if (created.dir) await rm(created.dir, { recursive: true, force: true });
      } catch {
        // Best-effort cleanup before full snapshot rollback
      }
    }
    try {
      await ctx.autoRollbackUpdate(target, snapshot, job);
    } catch {
      // Preserve original error
    }
    throw error;
  }
}
