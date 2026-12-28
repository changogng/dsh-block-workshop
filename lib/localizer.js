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
const MAX_HARDCODED_CLASSES_PER_JAR = 120;
const MAX_HARDCODED_PER_MOD = 200;
const MAX_HARDCODED_PHRASE_LENGTH = 200;
const MAX_LOCALIZED_ITEMS_PER_MOD = 500;
const MAX_REVIEW_CANDIDATES_PER_MOD = 60;
const MAX_REVIEW_CANDIDATES_TOTAL = 240;
const MAX_QUALITY_REVIEW_KEYS = 180;
const QUALITY_REVIEW_BATCH = 20;
/** In-process cache of JAR scan results, keyed by path/size/mtime/layer3. Pack coverage is applied on top. */
const JAR_SCAN_CACHE = new Map();
const MAX_JAR_SCAN_CACHE_ENTRIES = 800;
const GLOSSARY_STORE_MAX_TERMS = 600;
const PATCHOULI_TEXT_FIELDS = new Set(['name', 'title', 'subtitle', 'text', 'landing_text', 'description', 'caption']);
const PRINTF_PLACEHOLDER_RE = /%(?:\d+\$)?[-+# 0,(]*\d*(?:\.\d+)?[sdifbBxX%]/gu;
const BRACE_PLACEHOLDER_RE = /\{[0-9a-zA-Z_.-]+\}/gu;
const COLOR_CODE_RE = /§[0-9a-fk-orx]/giu;
/** Brand names, keyboard keys and technical abbreviations that must not be translated. */
const HARDCODED_STOP_WORDS = new Set([
  'minecraft', 'mojang', 'fabric', 'forge', 'neoforge', 'quilt', 'modrinth', 'curseforge',
  'java', 'windows', 'linux', 'macos', 'json', 'nbt', 'uuid', 'api', 'gui', 'hud', 'fps', 'tps',
  'mspt', 'cpu', 'gpu', 'ram', 'vram', 'shift', 'ctrl', 'alt', 'esc', 'enter', 'tab', 'space',
  'backspace', 'true', 'false', 'null', 'object', 'string', 'integer', 'boolean', 'number', 'float',
  'double', 'long', 'short', 'byte', 'char', 'void', 'list', 'map', 'set', 'array', 'stack', 'tag',
  'class', 'method', 'field', 'type', 'value', 'key', 'name', 'text', 'data', 'file', 'path',
]);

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

/**
 * Curated canonical Simplified Chinese names for popular mods and source IPs.
 * A term is only injected when the instance metadata (mod id / name / description)
 * matches its scope and the term actually occurs in the pending strings, so generic
 * words never leak into unrelated modpacks. AI-extracted project glossaries remain
 * the fallback for mods/IPs not listed here.
 */
const CURATED_TERM_GLOSSARY = Object.freeze([
  // Create (机械动力)
  { en: 'Andesite Alloy', zh: '安山合金', scope: /create|机械动力/iu },
  { en: 'Mechanical Press', zh: '动力辊压机', scope: /create|机械动力/iu },
  { en: 'Mechanical Mixer', zh: '动力搅拌器', scope: /create|机械动力/iu },
  { en: 'Blaze Burner', zh: '烈焰人燃烧室', scope: /create|机械动力/iu },
  { en: 'Brass Casing', zh: '黄铜机壳', scope: /create|机械动力/iu },
  // Applied Energistics 2 (应用能源2)
  { en: 'Certus Quartz', zh: '赛特斯石英', scope: /ae2|applied ?energistics|应用能源/iu },
  { en: 'Fluix Crystal', zh: '福鲁伊克斯水晶', scope: /ae2|applied ?energistics|应用能源/iu },
  { en: 'ME Terminal', zh: 'ME终端', scope: /ae2|applied ?energistics|应用能源/iu },
  // Mekanism (通用机械)
  { en: 'Metallurgic Infuser', zh: '冶金灌注机', scope: /mekanism|通用机械/iu },
  { en: 'Enrichment Chamber', zh: '富集仓', scope: /mekanism|通用机械/iu },
  { en: 'Digital Miner', zh: '数字采矿机', scope: /mekanism|通用机械/iu },
  // Thermal Series (热力系列)
  { en: 'Redstone Flux', zh: '红石通量', scope: /thermal|热力(?:系列|膨胀)?/iu },
  { en: 'Machine Frame', zh: '机器框架', scope: /thermal|热力(?:系列|膨胀)?/iu },
  // Botania (植物魔法)
  { en: 'Mana Pool', zh: '魔力池', scope: /botania|植物魔法/iu },
  { en: 'Rune Altar', zh: '符文祭坛', scope: /botania|植物魔法/iu },
  { en: 'Livingwood', zh: '活木', scope: /botania|植物魔法/iu },
  // Twilight Forest (暮色森林)
  { en: 'Twilight Forest', zh: '暮色森林', scope: /twilight ?forest|暮色森林/iu },
  { en: 'Uncrafting Table', zh: '拆解台', scope: /twilight ?forest|暮色森林/iu },
  // Farmer's Delight (农夫乐事)
  { en: 'Cooking Pot', zh: '厨锅', scope: /farmer'?s ?delight|农夫乐事/iu },
  { en: 'Cutting Board', zh: '砧板', scope: /farmer'?s ?delight|农夫乐事/iu },
  // Ars Nouveau (新生魔艺)
  { en: 'Source Gem', zh: '魔源宝石', scope: /ars ?nouveau|新生魔艺/iu },
  // Tinkers' Construct (匠魂)
  { en: "Tinkers' Construct", zh: '匠魂', scope: /tinkers|匠魂/iu },
  { en: 'Smeltery', zh: '冶炼炉', scope: /tinkers|匠魂/iu },
  // Jujutsu Kaisen (咒术回战)
  { en: 'Cursed Energy', zh: '咒力', scope: /jujutsu|jjk|gojo|sukuna|咒术回战|咒术/iu },
  { en: 'Cursed Technique', zh: '术式', scope: /jujutsu|jjk|gojo|sukuna|咒术回战|咒术/iu },
  { en: 'Domain Expansion', zh: '领域展开', scope: /jujutsu|jjk|gojo|sukuna|咒术回战|咒术/iu },
  { en: 'Reversed Cursed Technique', zh: '反转术式', scope: /jujutsu|jjk|gojo|sukuna|咒术回战|咒术/iu },
  { en: 'Black Flash', zh: '黑闪', scope: /jujutsu|jjk|gojo|sukuna|咒术回战|咒术/iu },
  { en: 'Cursed Spirit', zh: '咒灵', scope: /jujutsu|jjk|gojo|sukuna|咒术回战|咒术/iu },
  { en: 'Sorcerer', zh: '咒术师', scope: /jujutsu|jjk|gojo|sukuna|咒术回战|咒术/iu },
  { en: 'Satoru Gojo', zh: '五条悟', scope: /jujutsu|jjk|gojo|sukuna|咒术回战|咒术/iu },
  { en: 'Yuji Itadori', zh: '虎杖悠仁', scope: /jujutsu|jjk|gojo|sukuna|咒术回战|咒术/iu },
  { en: 'Megumi Fushiguro', zh: '伏黑惠', scope: /jujutsu|jjk|gojo|sukuna|咒术回战|咒术/iu },
  { en: 'Sukuna', zh: '宿傩', scope: /jujutsu|jjk|gojo|sukuna|咒术回战|咒术/iu },
  // Naruto (火影忍者)
  { en: 'Chakra', zh: '查克拉', scope: /naruto|shinobi|konoha|uchiha|uzumaki|火影/iu },
  { en: 'Hokage', zh: '火影', scope: /naruto|shinobi|konoha|uchiha|uzumaki|火影/iu },
  { en: 'Shinobi', zh: '忍者', scope: /naruto|shinobi|konoha|uchiha|uzumaki|火影/iu },
  { en: 'Rasengan', zh: '螺旋丸', scope: /naruto|shinobi|konoha|uchiha|uzumaki|火影/iu },
  { en: 'Chidori', zh: '千鸟', scope: /naruto|shinobi|konoha|uchiha|uzumaki|火影/iu },
  { en: 'Sharingan', zh: '写轮眼', scope: /naruto|shinobi|konoha|uchiha|uzumaki|火影/iu },
  { en: 'Mangekyo Sharingan', zh: '万花筒写轮眼', scope: /naruto|shinobi|konoha|uchiha|uzumaki|火影/iu },
  { en: 'Rinnegan', zh: '轮回眼', scope: /naruto|shinobi|konoha|uchiha|uzumaki|火影/iu },
  { en: 'Susanoo', zh: '须佐能乎', scope: /naruto|shinobi|konoha|uchiha|uzumaki|火影/iu },
  { en: 'Amaterasu', zh: '天照', scope: /naruto|shinobi|konoha|uchiha|uzumaki|火影/iu },
  { en: 'Tsukuyomi', zh: '月读', scope: /naruto|shinobi|konoha|uchiha|uzumaki|火影/iu },
  { en: 'Naruto Uzumaki', zh: '漩涡鸣人', scope: /naruto|shinobi|konoha|uchiha|uzumaki|火影/iu },
  { en: 'Sasuke Uchiha', zh: '宇智波佐助', scope: /naruto|shinobi|konoha|uchiha|uzumaki|火影/iu },
  { en: 'Itachi Uchiha', zh: '宇智波鼬', scope: /naruto|shinobi|konoha|uchiha|uzumaki|火影/iu },
  { en: 'Kakashi Hatake', zh: '旗木卡卡西', scope: /naruto|shinobi|konoha|uchiha|uzumaki|火影/iu },
  // One Piece (海贼王 / 航海王)
  { en: 'Devil Fruit', zh: '恶魔果实', scope: /one ?piece|devil fruit|straw ?hat|haki|海贼王|航海王/iu },
  { en: 'Haki', zh: '霸气', scope: /one ?piece|devil fruit|straw ?hat|haki|海贼王|航海王/iu },
  { en: 'Observation Haki', zh: '见闻色霸气', scope: /one ?piece|devil fruit|straw ?hat|haki|海贼王|航海王/iu },
  { en: 'Armament Haki', zh: '武装色霸气', scope: /one ?piece|devil fruit|straw ?hat|haki|海贼王|航海王/iu },
  { en: "Conqueror's Haki", zh: '霸王色霸气', scope: /one ?piece|devil fruit|straw ?hat|haki|海贼王|航海王/iu },
  { en: 'Straw Hat Pirates', zh: '草帽海贼团', scope: /one ?piece|devil fruit|straw ?hat|haki|海贼王|航海王/iu },
  { en: 'Monkey D. Luffy', zh: '蒙奇·D·路飞', scope: /one ?piece|devil fruit|straw ?hat|haki|海贼王|航海王/iu },
  { en: 'Roronoa Zoro', zh: '罗罗诺亚·索隆', scope: /one ?piece|devil fruit|straw ?hat|haki|海贼王|航海王/iu },
  // Dragon Ball (龙珠)
  { en: 'Super Saiyan', zh: '超级赛亚人', scope: /dragon ?ball|saiyan|kamehameha|namek|龙珠/iu },
  { en: 'Kamehameha', zh: '龟派气功', scope: /dragon ?ball|saiyan|kamehameha|namek|龙珠/iu },
  { en: 'Saiyan', zh: '赛亚人', scope: /dragon ?ball|saiyan|kamehameha|namek|龙珠/iu },
  { en: 'Shenron', zh: '神龙', scope: /dragon ?ball|saiyan|kamehameha|namek|龙珠/iu },
  { en: 'Beerus', zh: '比鲁斯', scope: /dragon ?ball|saiyan|kamehameha|namek|龙珠/iu },
  // Bleach (死神)
  { en: 'Bankai', zh: '卍解', scope: /bleach|shinigami|bankai|zanpakuto|hollow|死神|卍解/iu },
  { en: 'Shinigami', zh: '死神', scope: /bleach|shinigami|bankai|zanpakuto|hollow|死神|卍解/iu },
  { en: 'Zanpakuto', zh: '斩魄刀', scope: /bleach|shinigami|bankai|zanpakuto|hollow|死神|卍解/iu },
  { en: 'Hollow', zh: '虚', scope: /bleach|shinigami|bankai|zanpakuto|hollow|死神|卍解/iu },
  { en: 'Quincy', zh: '灭却师', scope: /bleach|shinigami|bankai|zanpakuto|hollow|死神|卍解/iu },
  { en: 'Reiatsu', zh: '灵压', scope: /bleach|shinigami|bankai|zanpakuto|hollow|死神|卍解/iu },
  { en: 'Ichigo Kurosaki', zh: '黑崎一护', scope: /bleach|shinigami|bankai|zanpakuto|hollow|死神|卍解/iu },
  // Fate series (Fate)
  { en: 'Servant', zh: '从者', scope: /fate|servant|noble phantasm|holy grail|圣杯战争/iu },
  { en: 'Noble Phantasm', zh: '宝具', scope: /fate|servant|noble phantasm|holy grail|圣杯战争/iu },
  { en: 'Holy Grail War', zh: '圣杯战争', scope: /fate|servant|noble phantasm|holy grail|圣杯战争/iu },
  { en: 'Command Spell', zh: '令咒', scope: /fate|servant|noble phantasm|holy grail|圣杯战争/iu },
  // Touhou Project (东方Project)
  { en: 'Touhou Project', zh: '东方Project', scope: /touhou|gensokyo|hakurei|kirisame|东方project|幻想乡/iu },
  { en: 'Reimu Hakurei', zh: '博丽灵梦', scope: /touhou|gensokyo|hakurei|kirisame|东方project|幻想乡/iu },
  { en: 'Marisa Kirisame', zh: '雾雨魔理沙', scope: /touhou|gensokyo|hakurei|kirisame|东方project|幻想乡/iu },
  { en: 'Spell Card', zh: '符卡', scope: /touhou|gensokyo|hakurei|kirisame|东方project|幻想乡/iu },
  { en: 'Danmaku', zh: '弹幕', scope: /touhou|gensokyo|hakurei|kirisame|东方project|幻想乡/iu },
  { en: 'Gensokyo', zh: '幻想乡', scope: /touhou|gensokyo|hakurei|kirisame|东方project|幻想乡/iu },
]);

/** Selects curated terms whose scope matches the instance metadata and which occur in pending strings. */
function selectCuratedGlossary(modContexts, strings) {
  const out = new Map();
  if (!Array.isArray(modContexts) || modContexts.length === 0 || !Array.isArray(strings) || strings.length === 0) return out;
  const contextText = modContexts
    .slice(0, 40)
    .map((item) => `${item.id ?? ''} ${item.name ?? ''} ${item.description ?? ''}`)
    .join(' ');
  const stringText = strings.join('\n').toLowerCase();
  for (const term of CURATED_TERM_GLOSSARY) {
    if (!term.scope.test(contextText)) continue;
    if (!stringText.includes(term.en.toLowerCase())) continue;
    out.set(term.en, term.zh);
  }
  return out;
}

/** Detects obviously low-quality or broken existing translations without spending tokens. */
export function detectTranslationQualityIssues(enText, zhText) {
  const en = String(enText ?? '');
  const zh = String(zhText ?? '');
  if (!zh.trim()) return ['empty'];
  const reasons = [];
  if (validateTranslatedString(en, zh) === null) reasons.push('format');
  if (/锟斤拷|\uFFFD|Ã.|â€|ï¿½/u.test(zh)) reasons.push('garbled');
  if (/(?:的的|了了|是是|在在|和和|与与)/u.test(zh)) reasons.push('repetition');
  if (/(?:\?{3,}|？{3,})/u.test(zh)) reasons.push('garbled');
  if (/^(?:todo|fixme|tbd|untranslated)\b/iu.test(zh.trim())) reasons.push('placeholder');
  const hasCjk = /[\u3400-\u9fff]/u.test(zh);
  const enWords = en.match(/[A-Za-z]{2,}/gu) ?? [];
  if (!hasCjk) {
    const zhTrim = zh.trim().toLowerCase();
    const enTrim = en.trim().toLowerCase();
    if (zhTrim === enTrim && enWords.length >= 2) reasons.push('untranslated');
    else if (zhTrim !== enTrim && enWords.length >= 2 && (zh.match(/[A-Za-z]{2,}/gu) ?? []).length >= 2) reasons.push('untranslated');
  }
  return [...new Set(reasons)];
}

/** Compacts metadata text to a short single-line prompt fragment. */
function compactMetaText(value, max = 160) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/gu, ' ').trim().slice(0, max);
}

/**
 * Reads mod display name and description from Fabric/Quilt/Forge/NeoForge/legacy metadata
 * inside a mod JAR so the translation model can identify the mod and its source IP.
 */
function extractModMeta(buffer, entries, fileName) {
  const find = (name) => entries.find((entry) => !entry.isDirectory && entry.name.toLowerCase() === name);
  const readText = (entry) => {
    try {
      return readZipEntry(buffer, entry, { maxEntryBytes: 256 * 1024 }).toString('utf8').replace(/^\uFEFF/u, '');
    } catch {
      return '';
    }
  };
  let id = '';
  let name = '';
  let description = '';
  let authors = '';
  const tomlEntry = find('meta-inf/neoforge.mods.toml') ?? find('meta-inf/mods.toml');
  const fabricEntry = find('fabric.mod.json') ?? find('quilt.mod.json');
  const legacyEntry = find('mcmod.info') ?? find('meta-inf/mcmod.info');
  if (tomlEntry) {
    const text = readText(tomlEntry);
    const pick = (key) => {
      const triple = text.match(new RegExp(`^\\s*${key}\\s*=\\s*'''([\\s\\S]*?)'''`, 'mu'));
      if (triple) return triple[1];
      const single = text.match(new RegExp(`^\\s*${key}\\s*=\\s*"([^"]*)"`, 'mu'));
      return single ? single[1] : '';
    };
    id = pick('modId');
    name = pick('displayName');
    description = pick('description');
    authors = pick('authors');
  } else if (fabricEntry) {
    try {
      const parsed = JSON.parse(readText(fabricEntry));
      const quilt = parsed?.quilt_loader;
      const meta = quilt ? (quilt.metadata ?? {}) : parsed;
      id = String(quilt?.id ?? parsed?.id ?? '');
      name = String(meta.name ?? meta.title ?? '');
      description = String(meta.description ?? '');
      const rawAuthors = meta.authors ?? meta.contributors;
      if (Array.isArray(rawAuthors)) authors = rawAuthors.map((item) => (typeof item === 'string' ? item : item?.name ?? '')).filter(Boolean).join(', ');
      else if (rawAuthors && typeof rawAuthors === 'object') authors = Object.keys(rawAuthors).slice(0, 5).join(', ');
    } catch {
      // Malformed Fabric/Quilt metadata is ignored; the file name still provides context.
    }
  } else if (legacyEntry) {
    try {
      const parsed = JSON.parse(readText(legacyEntry));
      const info = Array.isArray(parsed) ? parsed[0] : (Array.isArray(parsed?.modList) ? parsed.modList[0] : parsed);
      if (info) {
        id = String(info.modid ?? '');
        name = String(info.name ?? '');
        description = String(info.description ?? '');
        authors = Array.isArray(info.authorList) ? info.authorList.join(', ') : String(info.authorList ?? '');
      }
    } catch {
      // Malformed legacy metadata is ignored.
    }
  }
  return {
    fileName,
    id: compactMetaText(id, 80),
    name: compactMetaText(name || id || fileName.replace(/\.jar$/iu, ''), 100),
    description: compactMetaText(description, 200),
    authors: compactMetaText(authors, 100),
  };
}

/** Loads the cache of existing translations the AI reviewer already judged as acceptable. */
async function loadQualityReviewCache(dataDir) {
  const raw = await readJsonFile(join(dataDir, 'localize-quality-review.json'), null);
  const map = new Map();
  if (raw && typeof raw === 'object' && raw.entries && typeof raw.entries === 'object') {
    for (const [key, value] of Object.entries(raw.entries)) {
      if (typeof key === 'string' && key.includes('\u0001') && value === 'ok') map.set(key, value);
    }
  }
  return map;
}

async function saveQualityReviewCache(dataDir, map) {
  const entries = {};
  let count = 0;
  for (const [key, value] of map.entries()) {
    if (count >= 5000) break;
    entries[key] = value;
    count += 1;
  }
  await atomicWriteJson(join(dataDir, 'localize-quality-review.json'), {
    version: 1,
    updatedAt: new Date().toISOString(),
    entries,
  });
}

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
  // Multi-line tooltips and colored labels must keep their structure; otherwise the
  // runtime bridge would drop line breaks or lose Minecraft formatting codes.
  const enTextValue = String(enText);
  const zhTextValue = String(zhText);
  if (enTextValue.split(/\r?\n/u).length !== zhTextValue.split(/\r?\n/u).length) return null;
  const enColors = enTextValue.match(COLOR_CODE_RE) ?? [];
  const zhColors = zhTextValue.match(COLOR_CODE_RE) ?? [];
  if (enColors.length !== zhColors.length) return null;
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
      if (len >= 3 && len <= MAX_HARDCODED_PHRASE_LENGTH) {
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

/** Ranks class entries so UI-heavy classes are scanned before generic implementation details. */
function hardcodedClassPriority(name) {
  let score = 0;
  if (/gui|screen|hud|tooltip|menu|widget|overlay|keybind|keybinding|config|settings|client|render|text|lang|translat/iu.test(name)) score += 2;
  if (/(?:^|\/)(?:item|block|entity|inventory|creative|tab)s?(?:\/|$)/iu.test(name)) score += 1;
  if (/\$/.test(name)) score += 1;
  if (/(?:mixin|transformer|descriptor|constant)s?\b/iu.test(name)) score -= 1;
  return score;
}

/** Maps a class path to a semantic hint so the model can pick the right register. */
function inferHardcodedCategory(className) {
  const name = String(className ?? '').toLowerCase();
  if (name.includes('tooltip')) return 'tooltip';
  if (name.includes('keybind') || name.includes('keybinding')) return 'keybind';
  return 'gui';
}

function isLikelyHardcodedUiPhrase(str) {
  const s = String(str ?? '').trim();
  if (s.length < 3 || s.length > MAX_HARDCODED_PHRASE_LENGTH) return false;
  // Already translated or naturally Chinese text does not need another pass.
  if (/[\u3400-\u9fff]/u.test(s)) return false;
  // Remove placeholders before checking for code-like characters so `%1$s` and
  // `{name}` stay valid while Java descriptors, paths and log headers are rejected.
  const withoutPlaceholders = s
    .replace(COLOR_CODE_RE, '')
    .replace(PRINTF_PLACEHOLDER_RE, '')
    .replace(BRACE_PLACEHOLDER_RE, '');
  if (/[;={}<>\\@|`]|https?:|^\[(?:INFO|WARN|WARNING|DEBUG|ERROR|TRACE)\]|^(?:java|javax|sun|net|com|org|io|dev|me)\.[a-z]|(?:NullPointer|IllegalState|IllegalArgument|ClassNotFound|NoSuchMethod|IndexOutOfBounds)Exception\b|\.(?:png|jpe?g|gif|ogg|wav|json|class|java|lang|nbt|mcmeta|fsh|vsh)\b/iu.test(withoutPlaceholders)) {
    return false;
  }
  if (/^[A-Za-z0-9_$]+(?:\/[A-Za-z0-9_$]+)+$/u.test(withoutPlaceholders.trim())) return false;
  // Printable text only: Latin letters, digits, common punctuation, newlines and § colors.
  if (!/^[A-Za-z0-9\u00C0-\u024F§ .,!?':"+\-%()&*#\[\]\/_\n\r\t$]+$/u.test(s)) return false;
  const leading = s.replace(/^(?:§[0-9a-fk-orx])+/iu, '').trimStart();
  if (!leading) return false;
  const words = withoutPlaceholders.match(/[A-Za-z\u00C0-\u024F]{2,}/gu);
  if (/\s/u.test(leading)) {
    // Multi-word UI text or sentence; allow a leading format placeholder such as "%s joined".
    const hadLeadingPlaceholder = /^(?:%(?:\d+\$)?[-+# 0,(]*\d*(?:\.\d+)?[sdifbBxX%]|\{[0-9a-zA-Z_.-]+\})/u.test(leading);
    const head = leading.replace(/^(?:%(?:\d+\$)?[-+# 0,(]*\d*(?:\.\d+)?[sdifbBxX%]\s*|\{[0-9a-zA-Z_.-]+\}\s*)+/u, '').trimStart();
    if (!head) return false;
    if (!hadLeadingPlaceholder && !/^[A-Z\u00C0-\u00DE]/u.test(head)) return false;
    return Boolean(words && words.length >= 2);
  }
  // Single-word UI labels ("Settings", "Inventory", "INFO") are common hardcoded buttons.
  const single = withoutPlaceholders.trim();
  if (!/^(?:[A-Z\u00C0-\u00DE][a-z\u00E0-\u00FE]{2,}|[A-Z]{3,})$/u.test(single)) return false;
  return !HARDCODED_STOP_WORDS.has(single.toLowerCase());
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
async function extractModpackGlossaryWithAi(ctx, namespaces, sampleStrings, signal, modContexts = []) {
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
    '你是资深 Minecraft 模组与动漫/奇幻整合包本地化总监（简体中文），熟悉 MCMOD、模组官方中文与各作品/IP 的官方或社区通行译名。',
    '先根据模组名称/简介/命名空间识别具体游戏、模组与源作品/IP（不同 IP 的同一英文词可能有完全不同的既定译名），再结合高频英文词条提炼 8~24 个最核心的专有名词/体系术语中英对照表（术式名、机器名、核心资源、维度、Boss、角色名、机制名称）。',
    '译名必须符合原著设定与官方/社区惯用译法：不得机翻专有名词、不得跨作品套用译名、不得 OOC 意译；只收录确定且高置信度的术语。',
    '只返回一个 JSON 对象 {"English Term":"中文译名",...}，不要任何解释或 Markdown。',
  ].join('');
  try {
    const raw = await ctx.ai.complete({
      system: systemPrompt,
      prompt: JSON.stringify({
        mods: namespaces.slice(0, 30),
        terms: termsForAnchor,
        modContexts: (modContexts ?? []).slice(0, 20).map((item) => `${item.name ?? item.id ?? ''}${item.description ? `：${item.description}` : ''}`),
      }),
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
  const qualityAudit = options.qualityAudit !== false;

  const modsDir = join(target.installRoot, KIND_META.mod.dir);
  const allJarFiles = (await listRegularFiles(modsDir))
    .filter((file) => file.name.toLowerCase().endsWith('.jar'))
    .slice(0, MAX_JARS_TO_SCAN);
  const jarFiles = selectedModSet
    ? allJarFiles.filter((file) => selectedModSet.has(file.name))
    : allJarFiles;

  let scanCacheHits = 0;
  const outcomes = await ctx.runPool(jarFiles, 8, async (file) => {
    const cacheKey = `${file.path}|${file.size ?? ''}|${file.mtimeMs ?? ''}|${includeLayer3 ? 'l3v2' : 'l1'}`;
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
        } else if (includeLayer3 && entry.name.endsWith('.class')
          && !/(?:^|\/)(?:module-info|package-info)\.class$/iu.test(entry.name)
          && !/^META-INF\/versions\//iu.test(entry.name)) {
          classEntries.push(entry);
        }
      }
      if (includeLayer3 && classEntries.length > 1) {
        classEntries.sort((a, b) => (
          (hardcodedClassPriority(b.name) - hardcodedClassPriority(a.name))
          || a.name.localeCompare(b.name)
        ));
      }
      if (classEntries.length > MAX_HARDCODED_CLASSES_PER_JAR) {
        classEntries.length = MAX_HARDCODED_CLASSES_PER_JAR;
      }

      let totalKeys = 0;
      let skippedNonText = 0;
      const enItems = []; // { ns, key, en, category } without a zh_cn entry inside the mod
      const localizedItems = []; // { ns, key, en, zh, category } existing mod translations for quality audit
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
          const hasLocalZh = typeof zhVal === 'string' && zhVal.trim() && zhVal.trim() !== value.trim();
          if (hasLocalZh) {
            if (localizedItems.length < MAX_LOCALIZED_ITEMS_PER_MOD) {
              localizedItems.push({ ns, key, en: value, zh: zhVal, category: inferLangKeyCategory(key) });
            }
            continue;
          }
          if (!isTranslatableEnglish(value)) {
            skippedNonText += 1;
            continue;
          }
          enItems.push({ ns, key, en: value, category: inferLangKeyCategory(key) });
        }
      }

      // Layer 3: read-only JVM .class constant-pool scan for hardcoded UI phrases
      const hardcodedEntries = [];
      let hardcodedClassesScanned = 0;
      if (includeLayer3 && classEntries.length > 0) {
        const hardcodedSeen = new Set();
        for (const cls of classEntries) {
          if (hardcodedEntries.length >= MAX_HARDCODED_PER_MOD) break;
          hardcodedClassesScanned += 1;
          try {
            const classBuf = readZipEntry(buffer, cls, { maxBytes: 1024 * 1024 });
            const category = inferHardcodedCategory(cls.name);
            for (const phrase of extractHardcodedStringsFromClass(classBuf)) {
              if (hardcodedSeen.has(phrase)) continue;
              hardcodedSeen.add(phrase);
              hardcodedEntries.push({ text: phrase, category });
              if (hardcodedEntries.length >= MAX_HARDCODED_PER_MOD) break;
            }
          } catch {
            // Ignore malformed or oversized class entries
          }
        }
      }

      const meta = extractModMeta(buffer, entries, file.name);
      raw = { fileName: file.name, namespaces, totalKeys, skippedNonText, enItems, localizedItems, meta, hardcodedEntries, hardcodedClassesScanned };
      JAR_SCAN_CACHE.set(cacheKey, raw);
      if (JAR_SCAN_CACHE.size > MAX_JAR_SCAN_CACHE_ENTRIES) {
        JAR_SCAN_CACHE.delete(JAR_SCAN_CACHE.keys().next().value);
      }
    }

    // Coverage by an existing generated pack depends on that pack, not the JAR, so it is
    // applied on top of the cached JAR extraction.
    let packCoveredKeys = 0;
    const missingItems = [];
    const qualityIssues = [];
    let qualityIssueCount = 0;
    const reviewCandidateMap = new Map();
    const addReviewCandidate = (item, zh, source) => {
      if (!qualityAudit || reviewCandidateMap.size >= MAX_REVIEW_CANDIDATES_PER_MOD) return;
      const candidateKey = `${item.ns}/${item.key}`;
      if (reviewCandidateMap.has(candidateKey)) return;
      reviewCandidateMap.set(candidateKey, { ns: item.ns, key: item.key, en: item.en, zh, category: item.category, source });
    };
    const noteQualityIssue = (item, reasons, source, zh) => {
      qualityIssueCount += 1;
      if (qualityIssues.length < 5) qualityIssues.push({ ns: item.ns, key: item.key, reasons, source });
      missingItems.push({ ...item, qualityReasons: reasons, existingZh: zh, qualitySource: source });
    };
    const packNamespace = (ns) => existingPack?.byNamespace?.get(ns);

    // Existing translations inside the mod (with any generated-pack value overriding them).
    for (const item of raw.localizedItems ?? []) {
      const packZhVal = packNamespace(item.ns)?.[item.key];
      if (typeof packZhVal === 'string' && packZhVal.trim()) {
        const reasons = qualityAudit ? detectTranslationQualityIssues(item.en, packZhVal) : [];
        if (reasons.length === 0) {
          packCoveredKeys += 1;
          addReviewCandidate(item, packZhVal, 'pack');
        } else {
          noteQualityIssue(item, reasons, 'pack', packZhVal);
        }
        continue;
      }
      const reasons = qualityAudit ? detectTranslationQualityIssues(item.en, item.zh) : [];
      if (reasons.length === 0) addReviewCandidate(item, item.zh, 'mod');
      else noteQualityIssue(item, reasons, 'mod', item.zh);
    }

    // Keys without a local zh_cn entry; an existing generated pack may cover them.
    for (const item of raw.enItems) {
      const packZhVal = packNamespace(item.ns)?.[item.key];
      if (typeof packZhVal === 'string' && packZhVal.trim()) {
        const reasons = qualityAudit ? detectTranslationQualityIssues(item.en, packZhVal) : [];
        if (reasons.length === 0) {
          packCoveredKeys += 1;
          addReviewCandidate(item, packZhVal, 'pack');
        } else {
          noteQualityIssue(item, reasons, 'pack', packZhVal);
        }
        continue;
      }
      missingItems.push(item);
    }
    const hardcodedPhrases = [];
    const hardcodedContexts = new Map();
    let hardcodedCoveredCount = 0;
    for (const item of raw.hardcodedEntries ?? []) {
      const phrase = item.text;
      const packZh = existingPack?.hardcoded?.get(phrase);
      if (typeof packZh === 'string' && packZh.trim()) {
        hardcodedCoveredCount += 1;
        continue;
      }
      if (hardcodedContexts.has(phrase)) continue;
      hardcodedContexts.set(phrase, item.category ?? 'gui');
      hardcodedPhrases.push(phrase);
    }

    return {
      fileName: raw.fileName,
      namespaces: raw.namespaces,
      meta: raw.meta,
      totalKeys: raw.totalKeys,
      skippedNonText: raw.skippedNonText,
      packCoveredKeys,
      missingItems,
      qualityIssueCount,
      qualityIssues,
      reviewCandidates: [...reviewCandidateMap.values()],
      hardcodedPhrases,
      hardcodedContexts,
      hardcodedCoveredCount,
      hardcodedDetectedCount: raw.hardcodedEntries?.length ?? 0,
      hardcodedClassesScanned: raw.hardcodedClassesScanned ?? 0,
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
  let hardcodedClassesScanned = 0;
  const hardcodedContextMap = new Map();
  const hardcodedSamples = [];
  let totalQualityIssues = 0;
  const qualitySamples = [];
  const modContextsMap = new Map();
  const reviewCandidateMap = new Map();
  const qualityFlaggedStrings = new Set();

  for (const outcome of outcomes) {
    if (!outcome.ok || !outcome.value) continue;
    const item = outcome.value;
    totalKeys += item.totalKeys;
    skippedNonText += item.skippedNonText;
    alreadyLocalizedKeys += item.packCoveredKeys ?? 0;
    hardcodedCovered += item.hardcodedCoveredCount ?? 0;
    hardcodedClassesScanned += item.hardcodedClassesScanned ?? 0;
    totalQualityIssues += item.qualityIssueCount ?? 0;
    for (const issue of item.qualityIssues ?? []) {
      if (qualitySamples.length < 8) qualitySamples.push({ ...issue, fileName: item.fileName });
    }
    if (item.meta) {
      const metaKey = item.meta.id || item.meta.name || item.fileName;
      if (!modContextsMap.has(metaKey) && modContextsMap.size < 40) modContextsMap.set(metaKey, item.meta);
    }
    for (const candidate of item.reviewCandidates ?? []) {
      if (reviewCandidateMap.size >= MAX_REVIEW_CANDIDATES_TOTAL) break;
      const candidateKey = `${candidate.ns}/${candidate.key}`;
      if (!reviewCandidateMap.has(candidateKey)) reviewCandidateMap.set(candidateKey, { ...candidate, fileName: item.fileName });
    }
    for (const missing of item.missingItems) {
      if (missing.qualityReasons?.length) qualityFlaggedStrings.add(missing.en);
    }
    for (const ns of item.namespaces) allNamespacesSet.add(ns);
    if (item.missingItems.length > 0) {
      modsWithMissing += 1;
      allLayer1Items.push(...item.missingItems);
    }
    if (item.hardcodedPhrases.length > 0) {
      modsWithHardcoded += 1;
      for (const phrase of item.hardcodedPhrases) {
        if (!allHardcodedMap.has(phrase)) {
          allHardcodedMap.set(phrase, new Set());
          hardcodedContextMap.set(phrase, item.hardcodedContexts?.get(phrase) ?? 'gui');
          if (hardcodedSamples.length < 8) hardcodedSamples.push(phrase);
        }
        allHardcodedMap.get(phrase).add(item.fileName);
      }
    }
    if (item.missingItems.length > 0 || item.hardcodedPhrases.length > 0) {
      let cachedForMod = 0;
      for (const m of item.missingItems) {
        if (m.qualityReasons?.length) {
          if (BUILTIN_GLOSSARY.has(m.en.trim().toLowerCase())) cachedForMod += 1;
        } else if (cacheMap.has(m.en) || BUILTIN_GLOSSARY.has(m.en.trim().toLowerCase())) {
          cachedForMod += 1;
        }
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
    if (!stringContextMap.has(phrase)) stringContextMap.set(phrase, { ns: 'ui', category: hardcodedContextMap.get(phrase) ?? 'gui' });
    naiveKeyChars += phrase.length + 16;
  }

  let cacheHits = 0;
  let glossaryHits = 0;
  const uniquePendingSet = new Set();
  for (const text of allSourceStrings) {
    if (cacheMap.has(text) && !qualityFlaggedStrings.has(text)) {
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
    modContexts: [...modContextsMap.values()],
    reviewCandidates: [...reviewCandidateMap.values()],
    qualityFlaggedStrings,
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
        classesScanned: hardcodedClassesScanned,
        hardcodedStrings: allHardcodedMap.size,
        coveredHardcodedStrings: hardcodedCovered,
        samples: hardcodedSamples,
      },
      qualityAudit: {
        enabled: qualityAudit,
        heuristicIssues: totalQualityIssues,
        samples: qualitySamples,
        reviewCandidates: reviewCandidateMap.size,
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
async function translateCompactBatch(ctx, batchStrings, signal, { stringContextMap = null, domainGlossary = null, modNamespaces = [], modContexts = [] } = {}) {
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
  const contextBlock = Array.isArray(modContexts) && modContexts.length > 0
    ? `当前模组/整合包背景（据此判断所属游戏、模组与源作品/IP，译名必须符合该作品的官方/社区通行译法）：${modContexts.slice(0, 12).map((item) => `${item.name ?? item.id ?? ''}${item.description ? `（${item.description}）` : ''}`).join('；')}。`
    : '';
  const hintBlock = contextHints.length > 0
    ? `词条语义分类（编号:类型/模组）：${contextHints.slice(0, 50).join(', ')}。请结合类型区分多义词（如 block/Chest→箱子、item/Chest→胸甲、effect/Domain→领域）。`
    : '';

  const systemPrompt = [
    '你是资深 Minecraft 模组与整合包本地化专家（简体中文），熟悉 Minecraft 官方简体中文、MCMOD 模组官方译名与各作品/IP 的官方或社区通行译名。',
    contextBlock,
    modsBlock,
    glossaryBlock,
    hintBlock,
    '质量要求：忠实原文含义与语气，符合所属模组/作品/IP 的原著设定与惯用译名（不同 IP 对同一英文词可能采用不同译名，必须按语境区分，禁止跨作品套用）；专有名词全篇统一，禁止生硬机翻腔、漏译、错译、乱译和 OOC 意译；UI 按钮用简洁动词，物品/方块名用规范名词，提示语自然通顺。',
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
        contextBlock,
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

/**
 * Reviews existing translations with the configured model to catch OOC wording,
 * mistranslations and wrong-IP terminology that deterministic heuristics cannot see.
 * Returns the pairs the reviewer flagged for high-quality regeneration.
 */
async function reviewExistingTranslationsWithAi(ctx, pairs, { modContexts = [], glossary = null, signal } = {}) {
  const flagged = [];
  if (!Array.isArray(pairs) || pairs.length === 0 || !ctx.ai?.complete) return flagged;
  const contextBlock = Array.isArray(modContexts) && modContexts.length > 0
    ? `当前模组/整合包背景：${modContexts.slice(0, 10).map((item) => `${item.name ?? item.id ?? ''}${item.description ? `（${item.description}）` : ''}`).join('；')}。`
    : '';
  const glossaryBlock = glossary && glossary.size > 0
    ? `参考统一术语表（官方/社区惯用译名）：${JSON.stringify(Object.fromEntries(glossary))}。`
    : '';
  const batches = [];
  for (let i = 0; i < pairs.length; i += QUALITY_REVIEW_BATCH) batches.push(pairs.slice(i, i + QUALITY_REVIEW_BATCH));
  const outcomes = await ctx.runPool(batches, 2, async (batch) => {
    const indexed = {};
    const hints = [];
    batch.forEach((pair, index) => {
      indexed[String(index)] = { en: pair.en, zh: pair.zh };
      hints.push(`${index}:${pair.category ?? 'text'}/${pair.ns}`);
    });
    const systemPrompt = [
      '你是资深 Minecraft 模组与整合包简体中文本地化质检专家，熟悉 MCMOD、模组官方中文与各作品/IP 的官方或社区通行译名。',
      contextBlock,
      glossaryBlock,
      `词条语境（编号:类型/模组）：${hints.slice(0, 40).join(', ')}。请结合语境区分多义词与不同作品的译名。`,
      '逐条审查 en（英文原文）与 zh（现有中文译文）。仅把真正不达标的条目列入重译：漏译/未翻译、明显机翻腔、语义错误或曲解、语气与原文不符、OOC 或违背所属作品/IP 的原著设定与惯用译名、专有名词与参考术语不一致、错别字/乱码、占位符/换行/§颜色码被破坏。高品质译文、合理的本地化改写、官方或社区约定俗成的专有名词保留不要误报。',
      '只返回 JSON 对象 {"retranslate":[需要重译的编号...],"notes":{"编号":"简短原因"}}；全部合格返回 {"retranslate":[]}。不要 Markdown。',
    ].filter(Boolean).join('');
    try {
      const raw = await ctx.ai.complete({ system: systemPrompt, prompt: JSON.stringify(indexed), signal, maxTokens: 1200 });
      const parsed = extractJsonObject(raw);
      const list = [];
      if (parsed && Array.isArray(parsed.retranslate)) {
        for (const value of parsed.retranslate) {
          const idx = Number(value);
          if (Number.isInteger(idx) && idx >= 0 && idx < batch.length) {
            const note = parsed.notes ? (parsed.notes[String(idx)] ?? parsed.notes[idx]) : null;
            list.push({
              pair: batch[idx],
              reason: typeof note === 'string' && note.trim() ? note.trim().slice(0, 200) : 'ooc-or-low-quality',
            });
          }
        }
      }
      return list;
    } catch (error) {
      if (signal?.aborted) throw error;
      return [];
    }
  });
  for (const outcome of outcomes) {
    if (outcome.ok && Array.isArray(outcome.value)) flagged.push(...outcome.value);
  }
  return flagged;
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
  const qualityAudit = input.qualityAudit !== false;
  const scan = await scanInstanceLocalization(ctx, {
    selectedMods: input.selectedMods,
    includeLayer2: input.includeLayer2 !== false,
    includeLayer3: Boolean(input.includeLayer3),
    qualityAudit,
  });
  const {
    target, cacheMap, existingPack, allNamespaces, stringContextMap, allLayer1Items,
    kubeLangItems, ftbQuestEntries, patchouliEntries, allHardcodedMap,
    modContexts, reviewCandidates, qualityFlaggedStrings,
  } = scan;
  const useAi = input.useAi !== false;
  const autoEnablePack = input.autoEnablePack !== false;
  const setLangZhCn = input.setLangZhCn !== false;
  const maxKeys = Math.max(1, Math.min(50000, Number(input.maxKeys) || 50000));
  const aiAvailable = ctx.isAiAvailable();

  // AI quality review of existing translations (OOC / mistranslation / wrong-IP terms).
  const reviewCache = qualityAudit ? await loadQualityReviewCache(ctx.dataDir) : new Map();
  let qualityReviewed = 0;
  let qualityFlaggedByAi = 0;
  const qualityReviewDetails = [];
  if (useAi && aiAvailable && qualityAudit && ctx.ai?.complete && Array.isArray(reviewCandidates) && reviewCandidates.length > 0) {
    const pendingReview = reviewCandidates
      .filter((pair) => pair && pair.en && pair.zh && !reviewCache.has(`${pair.en}\u0001${pair.zh}`))
      .sort((a, b) => {
        const rank = (pair) => (['gui', 'tooltip', 'item', 'block', 'effect', 'keybind'].includes(pair.category) ? 0 : 1);
        return rank(a) - rank(b) || String(a.en).length - String(b.en).length;
      })
      .slice(0, MAX_QUALITY_REVIEW_KEYS);
    if (pendingReview.length > 0) {
      job.report({
        phaseKey: 'translating',
        current: 0,
        total: pendingReview.length,
        item: 'AI 质量复审既有译文',
        message: `正在复审 ${pendingReview.length} 条既有译文，识别低质量或 OOC 译名`,
      });
      const glossaryStore = await loadGlossaryStore(ctx.dataDir);
      const reviewStrings = pendingReview.map((pair) => pair.en);
      const reviewGlossary = new Map([
        ...selectRelevantGlossary(glossaryStore, reviewStrings).entries(),
        ...selectCuratedGlossary(modContexts, reviewStrings).entries(),
      ]);
      const flagged = await reviewExistingTranslationsWithAi(ctx, pendingReview, {
        modContexts,
        glossary: reviewGlossary,
        signal: ctx.lifecycleSignal,
      });
      qualityReviewed = pendingReview.length;
      const pairedKeys = new Set(pendingReview.map((pair) => `${pair.ns}/${pair.key}`));
      const flaggedKeys = new Set();
      for (const entry of flagged) {
        const pair = entry.pair;
        const pairKey = `${pair.ns}/${pair.key}`;
        if (!pairedKeys.has(pairKey) || flaggedKeys.has(pairKey)) continue;
        flaggedKeys.add(pairKey);
        qualityFlaggedByAi += 1;
        qualityReviewDetails.push({ ns: pair.ns, key: pair.key, en: pair.en, previousZh: pair.zh, reason: entry.reason });
        qualityFlaggedStrings.add(pair.en);
        if (!allLayer1Items.some((item) => item.ns === pair.ns && item.key === pair.key)) {
          allLayer1Items.push({
            ns: pair.ns,
            key: pair.key,
            en: pair.en,
            category: pair.category,
            qualityReasons: [`ai:${entry.reason}`.slice(0, 80)],
            existingZh: pair.zh,
            qualitySource: pair.source ?? 'review',
          });
        }
      }
      for (const pair of pendingReview) {
        if (!flaggedKeys.has(`${pair.ns}/${pair.key}`)) reviewCache.set(`${pair.en}\u0001${pair.zh}`, 'ok');
      }
      try {
        await saveQualityReviewCache(ctx.dataDir, reviewCache);
      } catch {
        // Review cache is best-effort; the next run simply reviews again.
      }
    }
  }

  // Quality-flagged strings bypass stale translation memory and are force-translated.
  for (const en of qualityFlaggedStrings) cacheMap.delete(en);
  const pendingSet = new Set(scan.uniqueToTranslate);
  for (const en of qualityFlaggedStrings) {
    if (!BUILTIN_GLOSSARY.has(en.trim().toLowerCase())) pendingSet.add(en);
  }
  const pendingStrings = [...pendingSet].slice(0, maxKeys);

  const totalCandidates = scan.summary.optimization.totalCandidates + qualityFlaggedByAi;
  if (totalCandidates === 0) {
    const msg = scan.summary.alreadyLocalizedKeys > 0
      ? `当前实例的英文词条已全部由汉化资源包（${scan.summary.existingPack?.fileName ?? 'DSH-AutoZhCN'}）覆盖，无需重复翻译。`
      : '当前实例没有检测到需要汉化的英文词条。';
    throw new PclBoxError('NOTHING_TO_TRANSLATE', msg, { status: 400 });
  }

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
  for (const [k, v] of cacheMap.entries()) {
    if (!qualityFlaggedStrings.has(k)) resolvedMap.set(k, v);
  }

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
        const freshGlossary = await extractModpackGlossaryWithAi(ctx, allNamespaces, pendingStrings, ctx.lifecycleSignal, modContexts);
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
    // Curated canonical names override generic glossary entries for the matched mods/IPs.
    const curatedGlossary = selectCuratedGlossary(modContexts, pendingStrings);
    const promptGlossary = new Map([...domainGlossary.entries(), ...curatedGlossary.entries()]);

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
        domainGlossary: promptGlossary,
        modNamespaces: allNamespaces,
        modContexts,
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
  if (existingPack?.byNamespace) {
    for (const [ns, entries] of existingPack.byNamespace.entries()) {
      byNamespace.set(ns, { ...entries });
    }
  }
  // Drop quality-flagged translations inherited from an old generated pack so they are
  // regenerated instead of silently preserved.
  for (const item of allLayer1Items) {
    if (item.qualitySource === 'pack' && byNamespace.has(item.ns)) {
      delete byNamespace.get(item.ns)[item.key];
    }
  }
  let preservedExistingKeys = 0;
  for (const entries of byNamespace.values()) preservedExistingKeys += Object.keys(entries).length;
  let layer1TranslatedKeys = 0;

  for (const item of [...allLayer1Items, ...kubeLangItems]) {
    const zh = lookupZh(item.en);
    if (!zh) continue;
    if (!byNamespace.has(item.ns)) byNamespace.set(item.ns, {});
    byNamespace.get(item.ns)[item.key] = zh;
    layer1TranslatedKeys += 1;
  }
  const qualityRegenerated = [...qualityFlaggedStrings].filter((en) => (
    resolvedMap.has(en) || Boolean(BUILTIN_GLOSSARY.get(en.trim().toLowerCase()))
  )).length;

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
        qualityAudit: {
          enabled: qualityAudit,
          heuristicIssues: scan.summary.qualityAudit?.heuristicIssues ?? 0,
          reviewed: qualityReviewed,
          flaggedByAi: qualityFlaggedByAi,
          regenerated: qualityRegenerated,
        },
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
      qualityAuditEnabled: qualityAudit,
      qualityHeuristicIssues: scan.summary.qualityAudit?.heuristicIssues ?? 0,
      qualityReviewed,
      qualityFlaggedByAi,
      qualityRegenerated,
      qualityReviewDetails: qualityReviewDetails.slice(0, 20),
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
