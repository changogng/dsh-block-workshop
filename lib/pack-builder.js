/** Smart modpack builder & modifier domain: theme-based isolated pack creation and intelligent diff-based instance modification. */

import { randomUUID } from 'node:crypto';
import { lstat, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';
import { KIND_META } from './constants.js';
import { PclBoxError, asPclBoxError } from './errors.js';
import { assertNotSymlink, assertPathInside, atomicWriteJson, atomicWriteTextSafe, moveFileAcrossVolumes, pathExists, safeFileName } from './fs-utils.js';
import { buildVersionFilters, pickLatestCompatible, primaryFile } from './modrinth.js';
import { estimateAiUsage, extractJsonObject } from './ai.js';
import { LOCAL_MOD_ALIASES } from './chinese-aliases.js';
import {
  SAFE_OPTION_ALLOWLIST,
  analyzeInstanceProfile,
  applyOptionsTxtUpdates,
  sanitizeOptionTweak,
  normalizeBilingualToken,
  normalizeIdToken,
  resolveLoaderKey,
  isPclDisabledModName,
  restorePclDisabledModName,
} from './instance-profile.js';

export const PACK_THEMES = Object.freeze([
  {
    id: 'cozy-building',
    labelZh: '光影建筑与装饰',
    labelEn: 'Cozy Building & Shaders',
    descZh: '强化建筑工具、柔和光影与装饰方块，适合创作与休闲建造。',
    descEn: 'Building tools, warm shaders, and decorative blocks for relaxed building.',
    modSlugs: {
      fabric: ['sodium', 'iris', 'ferrite-core', 'appleskin', 'jade'],
      'neoforge-modern': ['sodium', 'iris', 'ferrite-core', 'appleskin', 'jade'],
      forge: ['embeddium', 'oculus', 'ferrite-core', 'appleskin', 'jade'],
    },
    shaderSlugs: ['complementary-reimagined', 'bsl-shaders'],
    keywords: ['building', 'decoration'],
  },
  {
    id: 'create-tech',
    labelZh: '机械动力与轻度科技',
    labelEn: 'Create & Light Tech',
    descZh: '围绕齿轮自动化、物流与实用信息显示搭建的科技体验。',
    descEn: 'Kinetic automation, logistics, and clean HUD tooling.',
    modSlugs: {
      fabric: ['sodium', 'lithium', 'ferrite-core', 'create-fabric', 'jei', 'jade'],
      'neoforge-modern': ['sodium', 'lithium', 'ferrite-core', 'create', 'jei', 'jade'],
      forge: ['embeddium', 'modernfix', 'ferrite-core', 'create', 'jei', 'jade'],
    },
    shaderSlugs: [],
    keywords: ['technology', 'automation'],
  },
  {
    id: 'farming-life',
    labelZh: '养老农业与烹饪',
    labelEn: 'Farming & Cooking',
    descZh: '丰富农作物、烹饪与田园探索，节奏轻松且低硬件压力。',
    descEn: 'Expanded crops, cooking, and peaceful homesteading.',
    modSlugs: {
      fabric: ['sodium', 'ferrite-core', 'farmers-delight-refabricated', 'appleskin', 'jade'],
      'neoforge-modern': ['sodium', 'ferrite-core', 'farmers-delight', 'appleskin', 'jade'],
      forge: ['embeddium', 'ferrite-core', 'farmers-delight', 'appleskin', 'jade'],
    },
    shaderSlugs: [],
    keywords: ['farming', 'food'],
  },
  {
    id: 'rpg-adventure',
    labelZh: '探索冒险与地下城',
    labelEn: 'Adventure & Dungeons',
    descZh: '强化世界探索、地牢结构与战斗信息反馈。',
    descEn: 'World exploration, structures, and combat feedback.',
    modSlugs: {
      fabric: ['sodium', 'lithium', 'ferrite-core', 'yungs-better-dungeons', 'jade', 'appleskin'],
      'neoforge-modern': ['sodium', 'lithium', 'ferrite-core', 'yungs-better-dungeons', 'jade', 'appleskin'],
      forge: ['embeddium', 'modernfix', 'ferrite-core', 'yungs-better-dungeons', 'jade', 'appleskin'],
    },
    shaderSlugs: [],
    keywords: ['adventure', 'dungeons'],
  },
  {
    id: 'lightweight-vanilla',
    labelZh: '原版增强与极致流畅',
    labelEn: 'Vanilla+ Performance',
    descZh: '保持原版玩法精髓，聚焦帧率优化、小地图与信息提示。',
    descEn: 'Pure vanilla feel enhanced with high FPS and clean QoL.',
    modSlugs: {
      fabric: ['sodium', 'lithium', 'ferrite-core', 'entityculling', 'immediatelyfast', 'jade'],
      'neoforge-modern': ['sodium', 'lithium', 'ferrite-core', 'entityculling', 'immediatelyfast', 'jade'],
      forge: ['embeddium', 'modernfix', 'ferrite-core', 'entityculling', 'immediatelyfast', 'jade'],
    },
    shaderSlugs: [],
    keywords: ['optimization', 'qol'],
  },
]);

const PROMPT_SLUG_HINTS = [
  [/机械动力|create/iu, { fabric: 'create-fabric', 'neoforge-modern': 'create', forge: 'create', query: 'create', kind: 'mod' }],
  [/农夫乐事|farmer'?s?\s*delight/iu, { fabric: 'farmers-delight-refabricated', 'neoforge-modern': 'farmers-delight', forge: 'farmers-delight', query: "farmer's delight", kind: 'mod' }],
  [/苹果皮|appleskin/iu, { fabric: 'appleskin', 'neoforge-modern': 'appleskin', forge: 'appleskin', query: 'appleskin', kind: 'mod' }],
  [/玉|jade|waila|hwyla/iu, { fabric: 'jade', 'neoforge-modern': 'jade', forge: 'jade', query: 'jade', kind: 'mod' }],
  [/jei|物品管理器|配方管理器/iu, { fabric: 'jei', 'neoforge-modern': 'jei', forge: 'jei', query: 'jei', kind: 'mod' }],
  [/rei|roughly\s*enough/iu, { fabric: 'rei', 'neoforge-modern': 'rei', forge: 'rei', query: 'roughly enough items', kind: 'mod' }],
  [/emi/iu, { fabric: 'emi', 'neoforge-modern': 'emi', forge: 'emi', query: 'emi', kind: 'mod' }],
  [/小地图|xaero|minimap/iu, { fabric: 'xaeros-minimap', 'neoforge-modern': 'xaeros-minimap', forge: 'xaeros-minimap', query: 'xaero minimap', kind: 'mod' }],
  [/旅途地图|journeymap/iu, { fabric: 'journeymap', 'neoforge-modern': 'journeymap', forge: 'journeymap', query: 'journeymap', kind: 'mod' }],
  [/世界地图|world\s*map/iu, { fabric: 'xaeros-world-map', 'neoforge-modern': 'xaeros-world-map', forge: 'xaeros-world-map', query: 'xaero world map', kind: 'mod' }],
  [/光影|shader|iris|oculus/iu, { fabric: 'iris', 'neoforge-modern': 'iris', forge: 'oculus', query: 'iris shaders', kind: 'mod' }],
  [/互补光影|complementary/iu, { fabric: 'complementary-reimagined', 'neoforge-modern': 'complementary-reimagined', forge: 'complementary-reimagined', query: 'complementary', kind: 'shader' }],
  [/bsl/iu, { fabric: 'bsl-shaders', 'neoforge-modern': 'bsl-shaders', forge: 'bsl-shaders', query: 'bsl shaders', kind: 'shader' }],
  [/钠|现代渲染|sodium|embeddium/iu, { fabric: 'sodium', 'neoforge-modern': 'sodium', forge: 'embeddium', query: 'sodium', kind: 'mod' }],
  [/锂|lithium/iu, { fabric: 'lithium', 'neoforge-modern': 'lithium', forge: 'modernfix', query: 'lithium', kind: 'mod' }],
  [/铁氧体|ferrite/iu, { fabric: 'ferrite-core', 'neoforge-modern': 'ferrite-core', forge: 'ferrite-core', query: 'ferritecore', kind: 'mod' }],
  [/抽屉|储物抽屉|storage\s*drawers/iu, { fabric: 'extended-drawers', 'neoforge-modern': 'storage-drawers', forge: 'storage-drawers', query: 'storage drawers', kind: 'mod' }],
  [/背包|精妙背包|backpack/iu, { fabric: 'travelersbackpack', 'neoforge-modern': 'sophisticated-backpacks', forge: 'sophisticated-backpacks', query: 'backpack', kind: 'mod' }],
  [/暮色森林|twilight\s*forest/iu, { fabric: 'the-twilight-forest', 'neoforge-modern': 'the-twilight-forest', forge: 'the-twilight-forest', query: 'twilight forest', kind: 'mod' }],
  [/史诗战斗|epic\s*fight/iu, { fabric: 'better-combat', 'neoforge-modern': 'epic-fight', forge: 'epic-fight', query: 'epic fight', kind: 'mod' }],
  [/地牢|地下城|dungeon/iu, { fabric: 'yungs-better-dungeons', 'neoforge-modern': 'yungs-better-dungeons', forge: 'yungs-better-dungeons', query: 'better dungeons', kind: 'mod' }],
  [/家具|装饰|建筑|decor|furniture/iu, { fabric: 'handcrafted', 'neoforge-modern': 'handcrafted', forge: 'handcrafted', query: 'furniture', kind: 'mod' }],
  [/传送石碑|传送碑|waystone/iu, { fabric: 'waystones', 'neoforge-modern': 'waystones', forge: 'waystones', query: 'waystones', kind: 'mod' }],
  [/魔法|新生魔艺|植物魔法|magic|ars\s*nouveau|botania/iu, { fabric: 'botania', 'neoforge-modern': 'ars-nouveau', forge: 'ars-nouveau', query: 'magic', kind: 'mod' }],
];


function posixRelative(from, to) {
  return relative(from, to).split(sep).join('/');
}

function sanitizePackName(raw) {
  const rawStr = String(raw ?? '').trim();
  if (!rawStr || rawStr.includes('/') || rawStr.includes('\\') || rawStr.includes('..') || /[<>:"|?*\u0000-\u001f]/u.test(rawStr)) {
    throw new PclBoxError('INVALID_PACK_NAME', '整合包名称无效（1–64 字符，不能包含路径符号）。', { status: 400 });
  }
  const cleaned = rawStr.replace(/^\.+|\.+$/gu, '').trim();
  if (!cleaned || cleaned === '.' || cleaned === '..' || cleaned.length > 64) {
    throw new PclBoxError('INVALID_PACK_NAME', '整合包名称无效（1–64 字符，不能包含路径符号）。', { status: 400 });
  }
  return cleaned;
}

const SWAP_CLAUSE_ZH_RE = /(?:把|将)\s*([^,，。；;\n]+?)\s*(?:换成|替换为|改成)\s*([^,，。；;\n]+)/giu;
const SWAP_CLAUSE_EN_RE = /\breplace\s+([^,.;\n]+?)\s+with\s+([^,.;\n]+)/giu;
const ENABLE_CLAUSE_RE = /(?:恢复|重新启用|重新开启|启用已禁用|还原已禁用|re-?enable|restore)\s*([^,，。；;+\n]*)/giu;
const REMOVE_CLAUSE_RE = /(?:去掉|移除|禁用|删除|删掉|不要|关闭|清理|remove|disable)\s*([^,，。；;+\n]+)/giu;
const CONFLICT_HINT_RE = /冲突|重复优化|重复模组|不兼容|conflict|duplicate|optifine|高清修复/iu;
const PERF_GOAL_RE = /太卡|卡顿|掉帧|帧率|提升性能|优化性能|性能优化|更流畅|提速|省电|低配|lag|fps|optimize|performance/iu;
const QOL_GOAL_RE = /实用辅助|基础体验|实用模组|必备辅助|便利|qol|quality\s*of\s*life/iu;
const SHADER_GOAL_RE = /光影|shader/iu;
const REPAIR_DEP_RE = /修复依赖|补全前置|补齐前置|修复前置|缺失前置|缺失依赖|补依赖|fix\s*dep|repair\s*dep|missing\s*dep/iu;
const PRESERVE_MODS_RE = /(?:不想|不要|别|避免|尽量不|无需|不希望).{0,6}(?:禁用|删|移除|卸载|关掉)|保留.{0,6}(?:现有|全部|所有|玩法)?模组|通过(?:适配|兼容|调整|ai|llm)|调整适配|兼容适配|保活|preserve\s*mods?|don'?t\s*disable|keep\s*(?:all\s*)?mods?|adapt\s*instead/iu;
const COMPAT_ADAPT_RE = /兼容|适配|修复|崩溃|闪退|报错|冲突解决|compat|adapt|repair|fix\s*crash|troubleshoot/iu;
const WISH_IMPROVE_RE = /(?:改进|改善|升级|提升|完善|打磨|优化一下|补全短板|查漏补缺|更好玩|更丝滑|更完美|更有氛围|更沉浸|更丰富|体验更好|全面体检|帮我看看|怎么改|整合包.*(?:改|升|优|强)|improve|upgrade|enhance|polish|make\s*(?:it|this|the\s*pack)\s*better)/iu;
const GENERIC_WISH_PHRASE_RE = /^(?:要?改进|改善|优化|升级|提升|完善|调整|适配|修复|解决|兼容|兼容性|当前|现有|这个|一下|一下子|更好玩|更流畅|更丝滑|体验|整合包|模组|问题|短板|能力|性能|模型|大语言模型|ai|llm|帮我|给我|我想|我想要|想要|不想|不要|禁用|充分发挥|增强|许愿|指令|improve|upgrade|better|current|pack|modpack|fix|compat|adapt|mods?)+$/iu;

/** Expands a Chinese or English mod phrase into bilingual match tokens. */
function expandModMatchTokens(phrase) {
  const tokens = new Set();
  const cleaned = String(phrase ?? '')
    .replace(/^(?:一下|掉|这个|那些|所有的?|之前|已禁用的?|冲突的?|多余的?|模组|mod|mods)+/giu, '')
    .replace(/(?:模组|mod|mods|光影|资源包)$/giu, '')
    .trim();
  const base = normalizeBilingualToken(cleaned);
  if (base.length >= 2) tokens.add(base);
  const ascii = normalizeIdToken(cleaned);
  if (ascii.length >= 2) tokens.add(ascii);

  const lower = cleaned.toLowerCase();
  for (const [zh, en] of LOCAL_MOD_ALIASES) {
    if (lower.includes(zh.toLowerCase()) || (ascii.length >= 3 && normalizeIdToken(en) === ascii)) {
      const zhNorm = normalizeBilingualToken(zh);
      const enNorm = normalizeIdToken(en);
      if (zhNorm.length >= 2) tokens.add(zhNorm);
      if (enNorm.length >= 2) tokens.add(enNorm);
    }
  }
  if (/史诗战斗|epic\s*fight/iu.test(lower)) tokens.add('epicfight');
  if (/光影|shader/iu.test(lower)) {
    tokens.add('oculus');
    tokens.add('iris');
    tokens.add('optifine');
  }
  if (/小地图|minimap/iu.test(lower)) {
    tokens.add('xaerosminimap');
    tokens.add('minimap');
    tokens.add('journeymap');
  }
  if (/高清修复|optifine/iu.test(lower)) {
    tokens.add('optifine');
    tokens.add('optifabric');
  }
  return [...tokens];
}

function resolveHintsFromText(text, loaderKey, pushAdd, reasonZh, reasonEn) {
  let matched = false;
  for (const [pattern, spec] of PROMPT_SLUG_HINTS) {
    if (pattern.test(text)) {
      const slug = spec[loaderKey] ?? spec.fabric;
      if (slug) {
        pushAdd({ slug, query: spec.query ?? slug, kind: spec.kind, reasonZh, reasonEn });
        matched = true;
      }
    }
  }
  const lower = text.toLowerCase();
  for (const [zh, en] of LOCAL_MOD_ALIASES) {
    if (zh.length >= 2 && lower.includes(zh.toLowerCase())) {
      pushAdd({ slug: null, query: en, kind: /光影|shader/iu.test(zh) ? 'shader' : 'mod', reasonZh, reasonEn });
      matched = true;
    }
  }
  return matched;
}

/**
 * Extracts structured modification intents from natural language:
 * - Swap/replace clauses ("把 X 换成 Y" -> disable X + add Y)
 * - Re-enable clauses ("恢复/重新启用 XXX" -> enable .jar.disabled)
 * - Removal/conflict clauses ("去掉 XXX / 清理冲突")
 * - Goal-based intents (performance optimization, QoL completion, shaders, options.txt tweaks)
 * - Curated hints, Chinese alias table, and free-text live search fallback
 */
function parseModifyPromptHeuristic(prompt, loaderKey, profile) {
  const text = String(prompt ?? '').trim();
  const addCandidates = [];
  const removeTerms = [];
  const enableTerms = [];
  const configTweaks = [];
  let enableAllDisabled = false;
  let detectConflicts = false;
  let wantsPerfOptimize = false;
  let wantsQol = false;
  let wantsRepairDeps = false;
  const wantsPreserveMods = PRESERVE_MODS_RE.test(text);
  const wantsCompatAdapt = COMPAT_ADAPT_RE.test(text);
  const wantsWishImprove = WISH_IMPROVE_RE.test(text);

  const pushAdd = (entry) => {
    const key = `${entry.kind}:${(entry.slug || entry.query || '').toLowerCase()}`;
    if (!addCandidates.some((item) => `${item.kind}:${(item.slug || item.query || '').toLowerCase()}` === key)) {
      addCandidates.push(entry);
    }
  };

  let workingText = text;

  // 1. Parse swap/replace intents first ("把 OptiFine 换成 Sodium", "replace X with Y")
  const handleSwap = (match, oldTarget, newTarget) => {
    const oldClean = String(oldTarget ?? '').trim();
    const newClean = String(newTarget ?? '').trim();
    if (oldClean) removeTerms.push(...expandModMatchTokens(oldClean));
    if (newClean) {
      const hit = resolveHintsFromText(
        newClean,
        loaderKey,
        pushAdd,
        `按你的替换指令添加（替代 ${oldClean}）。`,
        `Added per your swap request (replacing ${oldClean}).`,
      );
      if (!hit) {
        const kind = /光影|shader/iu.test(newClean) ? 'shader' : /材质|资源包/iu.test(newClean) ? 'resourcepack' : 'mod';
        pushAdd({
          slug: null,
          query: newClean,
          kind,
          reasonZh: `按你的替换指令检索并添加（替代 ${oldClean}）。`,
          reasonEn: `Searched and added per swap request (replacing ${oldClean}).`,
        });
      }
    }
    return ' ';
  };
  workingText = workingText.replace(SWAP_CLAUSE_ZH_RE, handleSwap);
  workingText = workingText.replace(SWAP_CLAUSE_EN_RE, handleSwap);

  // 2. Parse re-enable intents ("恢复已禁用模组", "重新启用小地图")
  for (const match of workingText.matchAll(ENABLE_CLAUSE_RE)) {
    const clause = (match[1] ?? '').trim();
    if (!clause || /^(?:所有|全部|全部已禁用|已禁用的?模组|disabled|all)$/iu.test(clause)) {
      enableAllDisabled = true;
    } else {
      for (const part of clause.split(/[、和与跟及/]+/u)) {
        const p = part.trim();
        if (p) enableTerms.push(...expandModMatchTokens(p));
      }
    }
    workingText = workingText.replace(match[0], ' ');
  }

  // 3. Parse removal clauses and strip them so we don't re-add removed mods
  //    Skip negation clauses like "不想禁用模组" / "不要删除模组" / "don't disable mods"
  for (const match of workingText.matchAll(REMOVE_CLAUSE_RE)) {
    const matchIdx = match.index ?? 0;
    const prefix = workingText.slice(Math.max(0, matchIdx - 6), matchIdx);
    if (/(?:不想|不要|别|避免|不希望|无需|尽量不|don'?t|do\s*not|never)\s*$/iu.test(prefix)) continue;
    const clause = (match[1] ?? '').trim();
    if (!clause) continue;
    if (CONFLICT_HINT_RE.test(clause)) detectConflicts = true;
    for (const part of clause.split(/[、和与跟及/]+/u)) {
      const p = part.trim();
      if (p) removeTerms.push(...expandModMatchTokens(p));
    }
    workingText = workingText.replace(match[0], ' ');
  }

  if (CONFLICT_HINT_RE.test(text)) detectConflicts = true;
  if (REPAIR_DEP_RE.test(text) || wantsCompatAdapt) {
    wantsRepairDeps = true;
    for (const dep of (profile?.missingDependencies ?? [])) {
      const reqBy = dep.requiredBy.slice(0, 3).join('、');
      pushAdd({
        slug: dep.slug || dep.modId,
        query: dep.slug || dep.modId,
        kind: 'mod',
        reasonZh: `修复缺失必需前置（${reqBy} 依赖 ${dep.modId}）。`,
        reasonEn: `Repairs missing required dependency (${dep.modId}, required by ${reqBy}).`,
      });
    }
  }

  // 4. Goal-based intents (performance, QoL, shaders, options.txt)
  if (PERF_GOAL_RE.test(workingText)) {
    wantsPerfOptimize = true;
    detectConflicts = true;
    const perfSlugs = loaderKey === 'forge'
      ? ['embeddium', 'ferrite-core', 'modernfix', 'entityculling']
      : ['sodium', 'lithium', 'ferrite-core', 'entityculling'];
    for (const slug of perfSlugs) {
      pushAdd({
        slug,
        query: slug,
        kind: 'mod',
        reasonZh: '检测到你的性能优化需求，推荐补充核心优化模组。',
        reasonEn: 'Recommended core optimizer for your performance goal.',
      });
    }
    const curRender = Number(profile?.optionsMap?.get('renderDistance'));
    if (!Number.isFinite(curRender) || curRender > 12) {
      configTweaks.push({
        key: 'renderDistance',
        currentValue: profile?.optionsMap?.get('renderDistance') ?? null,
        recommendedValue: '10',
        labelZh: '渲染视距（区块）',
        labelEn: 'Render Distance (chunks)',
        reasonZh: '收紧渲染视距可显著提升帧率并减少区块加载卡顿。',
        reasonEn: 'Lowering render distance improves FPS and chunk loading smoothness.',
      });
    }
    if (profile?.optionsMap?.get('graphicsMode') === '2') {
      configTweaks.push({
        key: 'graphicsMode',
        currentValue: '2',
        recommendedValue: '1',
        labelZh: '画质模式（1=高品质）',
        labelEn: 'Graphics Mode (1=Fancy)',
        reasonZh: '从“极佳 (Fabulous!)”切回“高品质”可避免掉帧与光影冲突。',
        reasonEn: 'Switching from Fabulous! to Fancy avoids frame drops and shader conflicts.',
      });
    }
  }

  // Direct view distance instruction (e.g. "视距改为10", "render distance 12")
  const rdMatch = text.match(/(?:视距|渲染距离|render\s*distance)\s*(?:改为|调到|调成|设为|设置为|降到|降为|to|=|:)?\s*(\d{1,2})/iu);
  if (rdMatch) {
    const rdVal = Math.max(4, Math.min(32, Number.parseInt(rdMatch[1], 10)));
    if (!configTweaks.some((c) => c.key === 'renderDistance')) {
      configTweaks.push({
        key: 'renderDistance',
        currentValue: profile?.optionsMap?.get('renderDistance') ?? null,
        recommendedValue: String(rdVal),
        labelZh: '渲染视距（区块）',
        labelEn: 'Render Distance (chunks)',
        reasonZh: `按你的指令将渲染视距调整为 ${rdVal} 区块。`,
        reasonEn: `Setting render distance to ${rdVal} chunks per your request.`,
      });
    }
  }

  if (QOL_GOAL_RE.test(workingText)) {
    wantsQol = true;
    if (!profile?.flags?.hasRecipeViewer) {
      pushAdd({ slug: 'jei', query: 'jei', kind: 'mod', reasonZh: '补全配方查询工具（JEI）。', reasonEn: 'Adds JEI recipe viewer.' });
    }
    if (!profile?.flags?.hasHud) {
      pushAdd({ slug: 'jade', query: 'jade', kind: 'mod', reasonZh: '补全方块/实体信息抬头显示（Jade）。', reasonEn: 'Adds Jade HUD inspector.' });
      pushAdd({ slug: 'appleskin', query: 'appleskin', kind: 'mod', reasonZh: '补全饱食度与饱和度提示（AppleSkin）。', reasonEn: 'Adds AppleSkin food saturation HUD.' });
    }
    if (!profile?.hasModAlias?.(['xaerosminimap', 'journeymap'])) {
      pushAdd({ slug: 'xaeros-minimap', query: 'xaero minimap', kind: 'mod', reasonZh: '补全探索小地图（Xaero）。', reasonEn: 'Adds Xaero Minimap.' });
    }
  }

  // 5. Curated prompt hints & Chinese aliases on remaining addText
  resolveHintsFromText(workingText, loaderKey, pushAdd, '匹配你的修改指令推荐。', 'Matched your modify instruction.');

  // If user asked for shaders and has no shaderpacks yet, also suggest a popular shaderpack
  if (SHADER_GOAL_RE.test(workingText) && (profile?.diskShaderFiles?.length ?? 0) === 0 && !addCandidates.some((c) => c.kind === 'shader')) {
    pushAdd({
      slug: 'complementary-reimagined',
      query: 'complementary',
      kind: 'shader',
      reasonZh: '当前实例暂无光影包，搭配推荐高口碑互补光影。',
      reasonEn: 'No shader pack installed yet; pairing with Complementary Reimagined.',
    });
  }

  // 6. Free-text fallback: split remaining specific mod clauses for live Modrinth/CurseForge search.
  //    CRITICAL: Skip broad wish-style / compatibility-adaptation prompts so conversational Chinese
  //    like "我想要改进当前整合包" never turns into a bogus Modrinth query ("要改进当前").
  const isWishPrompt = wantsWishImprove || wantsCompatAdapt || wantsPreserveMods;
  if (
    !isWishPrompt
    && addCandidates.length === 0
    && !enableAllDisabled
    && enableTerms.length === 0
    && configTweaks.length === 0
    && !wantsRepairDeps
    && workingText.trim()
  ) {
    const stripped = workingText
      .replace(/(?:我想要|我想|想要|想|请|帮我|给我|可以|能否|增加|加上|加个|加点|加一点|添加|安装|加入|装上|来点|来个|换成|配合|以及|还有|顺便|同时|一起|一些|几个|一个|改进|改善|优化|升级|提升|完善|调整|适配|修复|解决|兼容|当前实例|现有实例|当前整合包|现有整合包|当前|现有|模组|整合包|mods?|add|install|with|and|please|improve|upgrade|current|modpack)/giu, ',')
      .split(/[,，。；;、+\n/]+/u)
      .map((s) => s.trim())
      .filter((s) => s.length >= 2 && s.length <= 48 && !GENERIC_WISH_PHRASE_RE.test(s));
    for (const phrase of stripped.slice(0, 5)) {
      const kind = /光影|shader/iu.test(phrase)
        ? 'shader'
        : /材质包|资源包|resource\s*pack/iu.test(phrase)
          ? 'resourcepack'
          : 'mod';
      pushAdd({ slug: null, query: phrase, kind, reasonZh: `按关键词“${phrase}”实时检索匹配。`, reasonEn: `Matched via live search for "${phrase}".` });
    }
  }

  return {
    addCandidates,
    removeTerms: [...new Set(removeTerms)],
    enableTerms: [...new Set(enableTerms)],
    enableAllDisabled,
    detectConflicts,
    wantsPerfOptimize,
    wantsQol,
    wantsRepairDeps,
    wantsPreserveMods,
    wantsCompatAdapt,
    wantsWishImprove,
    isWishPrompt,
    configTweaks,
  };
}

/** Builds a reviewable modpack creation or intelligent modification plan with upfront token estimation. */
export async function previewPackPlan(ctx, options = {}) {
  await ctx.init();
  const target = await ctx.resolveTargetFull();
  ctx.requireValidTarget(target);

  const mode = options.mode === 'create' ? 'create' : 'modify';
  const tier = ['eco', 'balanced', 'high', 'ultra'].includes(options.tier) ? options.tier : 'balanced';
  const themeObj = PACK_THEMES.find((item) => item.id === options.theme) ?? PACK_THEMES[0];
  const prompt = String(options.prompt ?? '').trim().slice(0, 600);
  const packName = mode === 'create'
    ? (String(options.packName ?? '').trim() || `${target.minecraftVersion}-${themeObj.id}`)
    : target.versionId;

  const loaderKey = resolveLoaderKey(target) ?? 'fabric';
  const profile = await analyzeInstanceProfile(ctx, target);

  const isAlreadyInstalled = (projectId, slug, kind = 'mod') => {
    if (mode !== 'modify') return false;
    if (projectId && profile.installedIds.has(String(projectId))) return true;
    const slugTok = normalizeIdToken(slug);
    if (!slugTok) return false;
    if (kind === 'shader') {
      if (profile.installedSlugs.has(slugTok)) return true;
      return slugTok.length >= 4 && [...profile.shaderTokens].some((t) => t.includes(slugTok));
    }
    if (kind === 'resourcepack') {
      if (profile.installedSlugs.has(slugTok)) return true;
      return slugTok.length >= 4 && [...profile.resourcepackTokens].some((t) => t.includes(slugTok));
    }
    if (profile.installedSlugs.has(slugTok)) return true;
    if (profile.hasModAlias([slugTok])) return true;
    return false;
  };

  const heuristic = parseModifyPromptHeuristic(prompt, loaderKey, profile);

  // Optional AI planning with rich structured instance context, wish-style understanding,
  // and non-destructive compatibility adaptation policy (preserve user mods first!)
  const aiAvailable = ctx.isAiAvailable();
  const useAi = Boolean(options.useAi);
  const preserveModsMode = heuristic.wantsPreserveMods || (mode === 'modify' && heuristic.removeTerms.length === 0);
  const systemPrompt = [
    '你是资深 Minecraft 整合包与兼容性架构师，擅长理解玩家的开放式“许愿指令”（如“我想要改进当前整合包”“让战斗更爽但不卡”“解决兼容问题”）并结合实例真实模组列表给出高价值升级方案。',
    '核心原则：',
    '1. 【保活适配优先，绝不轻易禁用模组】除非用户明确要求移除/替换某个模组，否则严禁把用户的玩法/内容模组放进 disableKeywords！遇到依赖缺失、光影/渲染冲突或兼容问题时，优先通过：(a) 重新启用 disabledMods 里已有的前置/渲染引擎（放进 enableItems）；(b) 补充缺失前置或兼容桥接模组（如 Oculus→embeddium、Iris→sodium、Fabric Sodium <1.21→indium、Create+光影→iris-flywheel-compat、REI/JEI 桥接等）；(c) 调整 options.txt 参数来保活适配。',
    '2. 【许愿式指令深度规划】先根据 installedMods 识别当前整合包的真实主题与玩法（例如咒术回战动作战斗、机械动力科技、探索地牢、养老种田等），诊断它在渲染性能、内存/Tick优化、战斗/探索手感、UI信息、视听氛围、兼容前置上的短板，再推荐 4–8 个高度契合且尚未安装的真实 Modrinth slug（勿重复已装模组，勿编造不存在的 slug）。',
    '3. 每个推荐项必须给出针对当前实例的具体中文理由（reasonZh）。',
    '只输出严格 JSON（禁止 Markdown 代码块与额外解释）：',
    '{"detectedThemeZh":"当前整合包定位","summaryZh":"1-2句架构师总评（指出定位、短板与保活适配思路）","compatAdviceZh":["具体的兼容性保活/版本适配建议，最多3条"],"addItems":[{"slug":"modrinth-slug","query":"English mod name","kind":"mod|shader|resourcepack","reasonZh":"结合当前整合包的具体推荐理由"}],"enableItems":[{"keyword":"disabled-mod-keyword","reasonZh":"重新启用理由"}],"disableKeywords":[],"configTweaks":[{"key":"renderDistance","value":"10","reasonZh":"简短原因"}]}。',
    'configTweaks 仅限 renderDistance/simulationDistance/particles/graphicsMode/entityShadows/biomeBlendRadius。',
  ].join('\n');
  const userPrompt = JSON.stringify({
    mode,
    mc: target.minecraftVersion,
    loader: target.loader,
    theme: themeObj.id,
    tier,
    prompt: prompt || (mode === 'modify' ? '全面分析当前整合包并提出保活升级与兼容性改进方案' : `围绕 ${themeObj.labelZh} 打造高质量整合包`),
    intent: {
      isWishPrompt: heuristic.isWishPrompt || !prompt,
      preserveMods: preserveModsMode,
      wantsCompatAdapt: heuristic.wantsCompatAdapt,
    },
    instance: mode === 'modify' ? {
      modCount: profile.summary.modCount,
      disabledCount: profile.disabledModFiles.length,
      heaviness: profile.summary.heaviness,
      archetype: profile.summary.archetype,
      healthScore: profile.summary.healthScore,
      conflicts: profile.conflicts.map((c) => `${c.fileName}(${c.code})`),
      missingDependencies: (profile.missingDependencies ?? []).slice(0, 12).map((d) => `${d.modId}(by:${d.requiredBy.join(',')})`),
      disabledMods: profile.summary.disabledModNames.slice(0, 25),
      installedMods: profile.installedMods.slice(0, 50).map((m) => (m.modIds[0] && m.title && m.modIds[0] !== m.title.toLowerCase() ? `${m.title}(${m.modIds[0]})` : (m.modIds[0] || m.title))),
      shaderCount: profile.diskShaderFiles.length,
      options: {
        renderDistance: profile.optionsMap.get('renderDistance') ?? null,
        simulationDistance: profile.optionsMap.get('simulationDistance') ?? null,
        graphicsMode: profile.optionsMap.get('graphicsMode') ?? null,
      },
    } : undefined,
  });
  const tokenEstimate = estimateAiUsage({
    useAi,
    aiAvailable,
    systemPrompt,
    userPrompt,
    expectedOutputTokens: 560,
    label: mode === 'create' ? 'pack-create-plan' : 'pack-modify-plan',
  });

  let aiSummary = null;
  let aiDetectedTheme = null;
  let aiCompatAdvice = [];
  let aiAddCandidates = [];
  let aiDisableKeywords = [];
  let aiEnableItems = [];
  let aiConfigTweaks = [];
  if (tokenEstimate.willUseAi && ctx.ai?.complete) {
    try {
      const rawReply = await (ctx.cachedAiComplete ?? ((args) => ctx.ai.complete(args)))({
        label: mode === 'create' ? 'pack-create-plan' : 'pack-modify-plan',
        system: systemPrompt,
        prompt: userPrompt,
        signal: options.signal ?? ctx.lifecycleSignal,
        maxTokens: 900,
      });
      const parsed = extractJsonObject(rawReply);
      if (parsed) {
        if (typeof parsed.detectedThemeZh === 'string' && parsed.detectedThemeZh.trim()) {
          aiDetectedTheme = parsed.detectedThemeZh.trim().slice(0, 80);
        }
        if (Array.isArray(parsed.compatAdviceZh)) {
          aiCompatAdvice = parsed.compatAdviceZh
            .filter((s) => typeof s === 'string' && s.trim())
            .map((s) => s.trim().slice(0, 220))
            .slice(0, 4);
        }
        if (Array.isArray(parsed.addItems)) {
          for (const item of parsed.addItems.slice(0, 8)) {
            const rawSlug = typeof item?.slug === 'string' ? item.slug.trim() : '';
            const rawQuery = typeof item?.query === 'string' ? item.query.trim() : '';
            const validSlug = /^[a-z0-9][a-z0-9_ -]{1,60}$/iu.test(rawSlug)
              ? rawSlug.toLowerCase().replace(/\s+/gu, '-')
              : null;
            if (!validSlug && rawQuery.length < 2) continue;
            const kind = ['mod', 'shader', 'resourcepack'].includes(item?.kind) ? item.kind : 'mod';
            const reasonZh = typeof item?.reasonZh === 'string' && item.reasonZh.trim()
              ? item.reasonZh.trim().slice(0, 180)
              : 'AI 架构师结合当前实例推荐。';
            aiAddCandidates.push({
              slug: validSlug,
              query: rawQuery || rawSlug,
              kind,
              reasonZh,
              reasonEn: typeof item?.reasonEn === 'string' && item.reasonEn.trim()
                ? item.reasonEn.trim().slice(0, 180)
                : 'Recommended by AI Architect for your instance.',
            });
          }
        }
        if (Array.isArray(parsed.addSlugs)) {
          aiAddCandidates.push(
            ...parsed.addSlugs
              .filter((s) => typeof s === 'string' && /^[a-z0-9][a-z0-9_ -]{1,60}$/iu.test(s.trim()))
              .map((s) => ({
                slug: s.trim().toLowerCase().replace(/\s+/gu, '-'),
                query: s.trim(),
                kind: 'mod',
                reasonZh: 'AI 架构师结合当前实例推荐。',
                reasonEn: 'Recommended by AI Architect for your instance.',
              }))
              .slice(0, 6),
          );
        }
        if (Array.isArray(parsed.searchQueries)) {
          for (const sq of parsed.searchQueries.slice(0, 4)) {
            if (typeof sq?.query === 'string' && sq.query.trim().length >= 2) {
              const kind = ['mod', 'shader', 'resourcepack'].includes(sq.kind) ? sq.kind : 'mod';
              aiAddCandidates.push({
                slug: null,
                query: sq.query.trim().slice(0, 60),
                kind,
                reasonZh: typeof sq?.reasonZh === 'string' && sq.reasonZh.trim() ? sq.reasonZh.trim().slice(0, 180) : 'AI 架构师检索推荐。',
                reasonEn: 'AI Architect live search pick.',
              });
            }
          }
        }
        if (Array.isArray(parsed.disableKeywords ?? parsed.removeKeywords)) {
          aiDisableKeywords = (parsed.disableKeywords ?? parsed.removeKeywords)
            .filter((s) => typeof s === 'string' && s.trim())
            .slice(0, 6);
        }
        if (Array.isArray(parsed.enableItems)) {
          for (const item of parsed.enableItems.slice(0, 6)) {
            const kw = typeof item === 'string' ? item.trim() : typeof item?.keyword === 'string' ? item.keyword.trim() : '';
            if (!kw) continue;
            aiEnableItems.push({
              keyword: kw,
              reasonZh: typeof item?.reasonZh === 'string' && item.reasonZh.trim()
                ? item.reasonZh.trim().slice(0, 160)
                : 'AI 架构师建议重新启用以改善兼容性或功能完整性。',
              reasonEn: 'Recommended by AI Architect to re-enable for compatibility.',
            });
          }
        }
        if (Array.isArray(parsed.enableKeywords)) {
          for (const kw of parsed.enableKeywords.filter((s) => typeof s === 'string' && s.trim()).slice(0, 6)) {
            aiEnableItems.push({
              keyword: kw.trim(),
              reasonZh: 'AI 架构师建议重新启用。',
              reasonEn: 'Recommended by AI Architect to re-enable.',
            });
          }
        }
        if (Array.isArray(parsed.configTweaks)) {
          for (const tw of parsed.configTweaks.slice(0, 4)) {
            if (typeof tw?.key === 'string' && tw.value !== undefined) {
              const sanitized = sanitizeOptionTweak(tw.key, tw.value);
              if (sanitized !== null) {
                aiConfigTweaks.push({
                  key: tw.key,
                  currentValue: profile.optionsMap.get(tw.key) ?? null,
                  recommendedValue: sanitized,
                  labelZh: tw.key,
                  labelEn: tw.key,
                  reasonZh: typeof tw.reasonZh === 'string' && tw.reasonZh.trim() ? tw.reasonZh.trim().slice(0, 120) : 'AI 架构师推荐的参数调整。',
                  reasonEn: 'Recommended options.txt tweak by AI Architect.',
                });
              }
            }
          }
        }
        if (typeof parsed.summaryZh === 'string' && parsed.summaryZh.trim()) {
          aiSummary = parsed.summaryZh.trim().slice(0, 360);
        }
      }
    } catch {
      // Fall back cleanly to deterministic instance-aware candidates.
    }
  }

  const desiredMap = new Map();
  const addDesired = ({ slug = null, query = null, kind = 'mod', sourceTag = 'prompt', reasonZh = null, reasonEn = null }) => {
    const idKey = (slug || query || '').toLowerCase();
    if (!idKey) return;
    const key = `${kind}:${idKey}`;
    if (!desiredMap.has(key)) {
      desiredMap.set(key, { slug: slug ? slug.toLowerCase() : null, query: query || slug, kind, sourceTag, reasonZh, reasonEn });
    }
  };

  if (mode === 'create') {
    for (const slug of (themeObj.modSlugs[loaderKey] ?? themeObj.modSlugs.fabric ?? [])) {
      addDesired({ slug, query: slug, kind: 'mod', sourceTag: 'theme', reasonZh: `主题「${themeObj.labelZh}」核心组合。`, reasonEn: `Core pick for ${themeObj.labelEn}.` });
    }
    if ((tier === 'high' || tier === 'ultra') && themeObj.shaderSlugs.length > 0) {
      addDesired({ slug: themeObj.shaderSlugs[0], query: themeObj.shaderSlugs[0], kind: 'shader', sourceTag: 'theme-shader', reasonZh: '高配档位推荐配套光影。', reasonEn: 'Recommended shader for high/ultra tier.' });
    }
  }

  for (const item of heuristic.addCandidates) addDesired({ ...item, sourceTag: 'prompt' });
  for (const item of aiAddCandidates) addDesired({ ...item, sourceTag: 'ai' });

  // Smart wish-prompt / compat-adapt / empty-prompt gap analysis in modify mode:
  // Inspect real instance gaps (missing deps, disabled-dep recovery, optimizers, QoL, shaders)
  // so broad wish prompts like "我想要改进当前整合包" ALWAYS yield high-value upgrades even if AI is off or partial.
  const autoRecoveredDisabledDeps = [];
  const findDisabledModForDep = (depId, depSlug) => {
    const targets = [normalizeIdToken(depId), normalizeIdToken(depSlug)].filter((t) => t.length >= 3);
    if (targets.length === 0) return null;
    for (const file of (profile.disabledModFiles ?? [])) {
      const baseAscii = normalizeIdToken(restorePclDisabledModName(file.name));
      if (targets.some((t) => baseAscii.includes(t))) return file;
    }
    return null;
  };

  const shouldRunGapAudit = mode === 'modify' && (
    heuristic.isWishPrompt
    || (desiredMap.size === 0 && heuristic.removeTerms.length === 0 && !heuristic.detectConflicts && !heuristic.enableAllDisabled && heuristic.enableTerms.length === 0 && heuristic.configTweaks.length === 0 && !heuristic.wantsRepairDeps)
  );
  if (shouldRunGapAudit) {
    for (const dep of (profile.missingDependencies ?? []).slice(0, 6)) {
      const reqBy = dep.requiredBy.slice(0, 3).join('、');
      const disabledMatch = findDisabledModForDep(dep.modId, dep.slug);
      if (disabledMatch) {
        autoRecoveredDisabledDeps.push({
          fileName: disabledMatch.name,
          restoredName: restorePclDisabledModName(disabledMatch.name),
          reasonZh: `保活适配：${reqBy} 依赖 ${dep.modId}，该模组已在禁用列表中，直接恢复即可修复兼容（无需禁用 ${reqBy}）。`,
          reasonEn: `Non-destructive fix: ${reqBy} requires ${dep.modId}, which is already in disabled mods; re-enabling fixes compatibility.`,
          selected: true,
        });
      } else {
        addDesired({
          slug: dep.slug || dep.modId,
          query: dep.slug || dep.modId,
          kind: 'mod',
          sourceTag: 'audit',
          reasonZh: `保活适配：补齐缺失前置 ${dep.modId}（${reqBy} 依赖），无需禁用现有模组。`,
          reasonEn: `Non-destructive fix: adds missing dependency ${dep.modId} (required by ${reqBy}) without disabling existing mods.`,
        });
      }
    }
    if (!profile.flags.hasRendererOpt) {
      const renSlug = loaderKey === 'forge' ? 'embeddium' : 'sodium';
      const disabledRen = findDisabledModForDep(renSlug, renSlug);
      if (disabledRen) {
        autoRecoveredDisabledDeps.push({
          fileName: disabledRen.name,
          restoredName: restorePclDisabledModName(disabledRen.name),
          reasonZh: '实例体检：检测到现代渲染引擎处于禁用状态，建议重新启用以大幅提升帧率并兼容光影。',
          reasonEn: 'Instance audit: modern rendering engine is disabled; re-enabling boosts FPS and shader support.',
          selected: true,
        });
      } else {
        addDesired({ slug: renSlug, query: renSlug, kind: 'mod', sourceTag: 'audit', reasonZh: '实例体检：缺少现代渲染优化模组，可显著提升帧率并支持光影。', reasonEn: 'Instance audit: missing modern rendering optimizer.' });
      }
    }
    if (!profile.flags.hasMemoryOpt && profile.summary.modCount >= 10) {
      addDesired({ slug: 'ferrite-core', query: 'ferritecore', kind: 'mod', sourceTag: 'audit', reasonZh: '实例体检：补充内存优化以降低卡顿与 GC 掉帧。', reasonEn: 'Instance audit: memory optimization recommended.' });
    }
    if (!profile.hasModAlias(['entityculling']) && profile.summary.modCount >= 8) {
      addDesired({ slug: 'entityculling', query: 'entityculling', kind: 'mod', sourceTag: 'audit', reasonZh: '实例体检：补充实体剔除优化，团战与多实体场景帧率更稳。', reasonEn: 'Instance audit: entity culling improves FPS in combat/crowded areas.' });
    }
    if (!profile.hasModAlias(['immediatelyfast']) && profile.summary.modCount >= 8) {
      addDesired({ slug: 'immediatelyfast', query: 'immediatelyfast', kind: 'mod', sourceTag: 'audit', reasonZh: '实例体检：加速 HUD/粒子/实体即时渲染，显著减少技能特效掉帧。', reasonEn: 'Instance audit: accelerates immediate-mode HUD/particle rendering.' });
    }
    if (profile.flags.hasShaderLoader && profile.diskShaderFiles.length === 0) {
      addDesired({ slug: 'complementary-reimagined', query: 'complementary', kind: 'shader', sourceTag: 'audit', reasonZh: '实例体检：已装光影加载器但缺少光影包。', reasonEn: 'Instance audit: shader loader installed with no shader pack.' });
    }
    if (desiredMap.size < 4) {
      if (!profile.flags.hasHud) {
        addDesired({ slug: 'jade', query: 'jade', kind: 'mod', sourceTag: 'audit', reasonZh: '体验升级：补充方块/实体/血量信息抬头显示（Jade）。', reasonEn: 'QoL upgrade: adds Jade HUD inspector.' });
        addDesired({ slug: 'appleskin', query: 'appleskin', kind: 'mod', sourceTag: 'audit', reasonZh: '体验升级：补充饱食度与饱和度提示（AppleSkin）。', reasonEn: 'QoL upgrade: adds AppleSkin HUD.' });
      }
      if (!profile.hasModAlias(['xaerosminimap', 'journeymap'])) {
        addDesired({ slug: 'xaeros-minimap', query: 'xaero minimap', kind: 'mod', sourceTag: 'audit', reasonZh: '体验升级：补充探索小地图与路径点（Xaero）。', reasonEn: 'QoL upgrade: adds Xaero Minimap.' });
      }
      if (!profile.flags.hasRecipeViewer) {
        addDesired({ slug: 'jei', query: 'jei', kind: 'mod', sourceTag: 'audit', reasonZh: '体验升级：补充配方查询工具（JEI）。', reasonEn: 'QoL upgrade: adds JEI recipe viewer.' });
      }
    }
    if (desiredMap.size === 0) {
      for (const slug of (themeObj.modSlugs[loaderKey] ?? themeObj.modSlugs.fabric ?? [])) {
        addDesired({ slug, query: slug, kind: 'mod', sourceTag: 'theme', reasonZh: `按当前实例推荐的「${themeObj.labelZh}」未安装项。`, reasonEn: `Uninstalled pick from ${themeObj.labelEn}.` });
      }
    }
  }

  const skippedNotes = [];
  if (mode === 'modify' && heuristic.wantsRepairDeps && (profile.missingDependencies?.length ?? 0) === 0) {
    skippedNotes.push('当前实例未检测到缺失的必需前置依赖');
  }

  const pickProjectAndVersion = async (project, kind, reasonZh, reasonEn) => {
    const resolvedKind = project.project_type === 'shader' ? 'shader' : project.project_type === 'resourcepack' ? 'resourcepack' : kind;
    if (isAlreadyInstalled(project.id, project.slug, resolvedKind)) {
      skippedNotes.push(`${project.title ?? project.slug} 已安装在当前实例中`);
      return { alreadyInstalled: true };
    }
    const versions = await ctx.catalog.getProjectVersions(project.id, buildVersionFilters(resolvedKind, target), options.signal);
    const latest = pickLatestCompatible(versions, target, resolvedKind, {
      allowBeta: ctx.settings.allowBetaVersions,
      preferBeta: ctx.settings.allowBetaVersions,
    });
    if (!latest) return null;
    const file = primaryFile(latest);
    if (!file) return null;
    return {
      projectId: project.id,
      slug: project.slug ?? project.id,
      title: project.title ?? project.slug ?? project.id,
      description: project.description ?? '',
      iconUrl: project.icon_url ?? null,
      downloads: Number(project.downloads) || 0,
      kind: resolvedKind,
      versionId: latest.id,
      versionNumber: latest.version_number ?? latest.name,
      fileName: file.filename,
      fileSize: file.size ?? null,
      reasonZh: reasonZh ?? null,
      reasonEn: reasonEn ?? null,
      selected: true,
    };
  };

  const desiredList = [...desiredMap.values()];
  const resolvedOutcomes = await ctx.runPool(desiredList, 6, async (item) => {
    // 1. Direct slug lookup first when available
    if (item.slug) {
      if (isAlreadyInstalled(null, item.slug, item.kind)) {
        skippedNotes.push(`${item.slug} 已安装在当前实例中`);
        return null;
      }
      try {
        const project = await ctx.catalog.getProject(item.slug, options.signal);
        const picked = await pickProjectAndVersion(project, item.kind, item.reasonZh, item.reasonEn);
        if (picked?.alreadyInstalled) return null;
        if (picked) return { ...picked, sourceTag: item.sourceTag };
      } catch {
        // Fall through to live catalog search
      }
    }

    // 2. Live Modrinth / CurseForge catalog search fallback
    if (item.query && typeof ctx.catalog.search === 'function') {
      try {
        const searchRes = await ctx.catalog.search({
          kind: item.kind,
          query: item.query,
          target,
          offset: 0,
          limit: 5,
          sort: 'relevance',
        }, options.signal);
        let sawInstalled = false;
        for (const hit of (searchRes?.hits ?? [])) {
          const hitId = hit.project_id ?? hit.id;
          const hitSlug = hit.slug ?? hitId;
          if (!hitId) continue;
          if (isAlreadyInstalled(hitId, hitSlug, item.kind)) {
            sawInstalled = true;
            continue;
          }
          try {
            const project = await ctx.catalog.getProject(hitId, options.signal);
            const picked = await pickProjectAndVersion(project, item.kind, item.reasonZh, item.reasonEn);
            if (picked?.alreadyInstalled) {
              sawInstalled = true;
              continue;
            }
            if (picked) return { ...picked, sourceTag: item.sourceTag };
          } catch {
            // Try next search hit
          }
        }
        if (sawInstalled) return null;
      } catch {
        // Ignore transient search error for individual candidate
      }
    }

    skippedNotes.push(`${item.query || item.slug} 暂无适配 ${target.minecraftVersion} (${target.loader}) 的版本`);
    return null;
  });

  // Deduplicate resolved addItems by projectId
  const seenProjectIds = new Set();
  const addItems = [];
  for (const outcome of resolvedOutcomes) {
    if (!outcome.ok || !outcome.value) continue;
    if (seenProjectIds.has(outcome.value.projectId)) continue;
    seenProjectIds.add(outcome.value.projectId);
    addItems.push(outcome.value);
  }

  // Compute disable/removal candidates, re-enable candidates, and config tweaks in modify mode
  const disableMap = new Map();
  const enableMap = new Map();
  const configMap = new Map();

  if (mode === 'modify') {
    const expandedAiRemovals = aiDisableKeywords.flatMap((kw) => expandModMatchTokens(kw));
    const terms = [...new Set([...heuristic.removeTerms, ...expandedAiRemovals].filter((t) => t.length >= 2))];

    if (terms.length > 0) {
      for (const mod of profile.installedMods) {
        const fileBilingual = normalizeBilingualToken(mod.fileName);
        const fileAscii = normalizeIdToken(mod.fileName);
        const titleBilingual = normalizeBilingualToken(mod.title);
        const modIdTokens = mod.modIds.map((id) => normalizeIdToken(id));
        const matched = terms.some((term) => (
          fileBilingual.includes(term)
          || fileAscii.includes(term)
          || (titleBilingual && titleBilingual.includes(term))
          || modIdTokens.some((idTok) => idTok && (idTok === term || idTok.includes(term)))
        ));
        if (matched && !disableMap.has(mod.fileName)) {
          disableMap.set(mod.fileName, {
            fileName: mod.fileName,
            reasonZh: '匹配你的修改指令，将安全重命名为 .jar.disabled（可随时恢复）。',
            reasonEn: 'Matched your modify instruction; will be safely disabled (.jar.disabled).',
            selected: true,
          });
        }
      }
    }

    // Automatic conflict cleanup: respect non-destructive preserveMods preference!
    // When user says "不想禁用模组 / 通过适配修复", keep disable items unchecked by default (opt-in only)
    // and surface adaptation advice instead of silently disabling their mods.
    const willHaveModernRenderer = profile.hasModAlias(['sodium', 'embeddium', 'rubidium'])
      || addItems.some((item) => /sodium|embeddium/iu.test(item.slug))
      || autoRecoveredDisabledDeps.some((item) => /sodium|embeddium/iu.test(item.fileName));
    const shouldSurfaceConflicts = heuristic.detectConflicts || prompt.length === 0 || willHaveModernRenderer;
    const defaultSelectConflictDisable = !heuristic.wantsPreserveMods;
    if (shouldSurfaceConflicts) {
      for (const conflict of profile.conflicts) {
        if (!disableMap.has(conflict.fileName)) {
          disableMap.set(conflict.fileName, {
            fileName: conflict.fileName,
            code: conflict.code,
            reasonZh: heuristic.wantsPreserveMods
              ? `${conflict.reasonZh}（已按你的“不禁用模组”偏好默认取消勾选，可按需手动决定）`
              : conflict.reasonZh,
            reasonEn: conflict.reasonEn,
            selected: defaultSelectConflictDisable,
          });
        }
      }
      if (willHaveModernRenderer) {
        for (const file of profile.diskModFiles) {
          if (/optifine|optifabric/iu.test(file.name) && !disableMap.has(file.name)) {
            disableMap.set(file.name, {
              fileName: file.name,
              code: 'optifine-conflict',
              reasonZh: heuristic.wantsPreserveMods
                ? '检测到 OptiFine 与现代渲染引擎（Sodium/Embeddium）底层互斥；已按你的偏好默认不勾选，若启动崩溃再勾选替换。'
                : '检测到与现代渲染优化模组冲突的 OptiFine，建议安全禁用（.jar.disabled）。',
              reasonEn: 'OptiFine conflicts with modern rendering optimizers; safely disabling (.jar.disabled).',
              selected: defaultSelectConflictDisable,
            });
          }
        }
      }
    }

    // Re-enable previously disabled .jar.disabled mods (heuristic + AI + auto-recovered missing deps)
    for (const rec of autoRecoveredDisabledDeps) {
      if (!enableMap.has(rec.fileName)) {
        enableMap.set(rec.fileName, rec);
      }
    }
    for (const aiEn of aiEnableItems) {
      const tokens = expandModMatchTokens(aiEn.keyword);
      if (tokens.length === 0) continue;
      for (const file of profile.disabledModFiles) {
        if (enableMap.has(file.name)) continue;
        const baseName = restorePclDisabledModName(file.name);
        const bilingual = normalizeBilingualToken(baseName);
        const ascii = normalizeIdToken(baseName);
        if (tokens.some((term) => bilingual.includes(term) || ascii.includes(term))) {
          enableMap.set(file.name, {
            fileName: file.name,
            restoredName: baseName,
            reasonZh: aiEn.reasonZh,
            reasonEn: aiEn.reasonEn,
            selected: true,
          });
        }
      }
    }
    const enableTerms = [...new Set(heuristic.enableTerms.filter((t) => t.length >= 2))];
    if (heuristic.enableAllDisabled || enableTerms.length > 0) {
      for (const file of profile.disabledModFiles) {
        const baseName = restorePclDisabledModName(file.name);
        const bilingual = normalizeBilingualToken(baseName);
        const ascii = normalizeIdToken(baseName);
        const matched = heuristic.enableAllDisabled || enableTerms.some((term) => bilingual.includes(term) || ascii.includes(term));
        if (matched && !enableMap.has(file.name)) {
          enableMap.set(file.name, {
            fileName: file.name,
            restoredName: baseName,
            reasonZh: '匹配你的恢复指令，将重命名回 .jar 重新启用。',
            reasonEn: 'Matched your re-enable request; will restore back to .jar.',
            selected: true,
          });
        }
      }
    }

    // Merge heuristic + AI options.txt config tweaks
    for (const tw of [...heuristic.configTweaks, ...aiConfigTweaks]) {
      if (tw.currentValue !== tw.recommendedValue && !configMap.has(tw.key)) {
        configMap.set(tw.key, { ...tw, selected: true });
      }
    }
  }

  const disableItems = [...disableMap.values()];
  const enableItems = [...enableMap.values()];
  const configTweaks = [...configMap.values()];

  return {
    mode,
    packName: mode === 'create' ? sanitizePackName(packName) : target.versionId,
    theme: themeObj.id,
    tier,
    target: {
      minecraftVersion: target.minecraftVersion,
      loader: target.loader,
      versionId: target.versionId,
      installRoot: target.installRoot,
    },
    instanceProfile: profile.summary,
    addItems,
    disableItems,
    enableItems,
    configTweaks,
    keepCount: mode === 'modify' ? Math.max(0, profile.diskModFiles.length - disableItems.filter((d) => d.selected !== false).length) : 0,
    aiSummary,
    detectedTheme: aiDetectedTheme,
    compatAdvice: aiCompatAdvice,
    preserveMods: preserveModsMode,
    tokenEstimate,
    themes: PACK_THEMES.map(({ id, labelZh, labelEn, descZh, descEn }) => ({ id, labelZh, labelEn, descZh, descEn })),
    skippedNotes: [...new Set(skippedNotes)].slice(0, 8),
    canApply: addItems.length > 0 || disableItems.length > 0 || enableItems.length > 0 || configTweaks.length > 0,
  };
}

/** Resolves required dependencies for isolated pack creation so new packs don't crash on missing libraries. */
async function expandCreatePackDependencies(ctx, target, addItems) {
  const queue = addItems.map((item) => ({
    projectId: item.projectId,
    versionId: item.versionId ?? null,
    title: item.title ?? item.projectId,
    kind: ['mod', 'shader', 'resourcepack'].includes(item.kind) ? item.kind : 'mod',
    isDependency: false,
  }));
  const seenProjects = new Set(queue.map((item) => String(item.projectId)));
  const resolved = [];
  const MAX_TOTAL_NODES = 32;

  for (let i = 0; i < queue.length && resolved.length < MAX_TOTAL_NODES; i += 1) {
    const item = queue[i];
    try {
      const version = item.versionId
        ? await ctx.catalog.getVersion(item.versionId, ctx.lifecycleSignal)
        : pickLatestCompatible(
          await ctx.catalog.getProjectVersions(item.projectId, buildVersionFilters(item.kind, target), ctx.lifecycleSignal),
          target,
          item.kind,
          { allowBeta: ctx.settings.allowBetaVersions, preferBeta: ctx.settings.allowBetaVersions },
        );
      const file = primaryFile(version);
      if (!version || !file?.url) {
        resolved.push({ item, error: new PclBoxError('NO_COMPATIBLE_VERSION', '找不到兼容的下载文件。') });
        continue;
      }
      resolved.push({ item, version, file });

      // Enqueue required dependencies for mods
      if (item.kind === 'mod' && Array.isArray(version.dependencies)) {
        for (const dep of version.dependencies) {
          if (dep?.dependency_type !== 'required' || !dep.project_id) continue;
          const depId = String(dep.project_id);
          if (seenProjects.has(depId) || queue.length >= MAX_TOTAL_NODES) continue;
          seenProjects.add(depId);
          queue.push({
            projectId: depId,
            versionId: dep.version_id ?? null,
            title: depId,
            kind: 'mod',
            isDependency: true,
          });
        }
      }
    } catch (error) {
      resolved.push({ item, error });
    }
  }
  return resolved;
}

/** Executes a user-confirmed modpack creation (isolated version dir) or modification (snapshot-backed). */
export async function applyPackPlan(ctx, input = {}, job) {
  const target = await ctx.resolveTargetFull();
  ctx.requireValidTarget(target);
  const bucket = ctx.getBucket(target.gameDir, true);
  const mode = input.mode === 'create' ? 'create' : 'modify';
  const addItems = Array.isArray(input.addItems) ? input.addItems.filter((item) => item?.projectId) : [];
  const disableFiles = Array.isArray(input.disableFiles) ? input.disableFiles.filter((name) => typeof name === 'string' && name.trim()) : [];
  const enableFiles = Array.isArray(input.enableFiles) ? input.enableFiles.filter((name) => typeof name === 'string' && name.trim()) : [];
  const configTweaks = Array.isArray(input.configTweaks) ? input.configTweaks.filter((item) => item?.key && item?.recommendedValue !== undefined) : [];

  if (addItems.length === 0 && disableFiles.length === 0 && enableFiles.length === 0 && configTweaks.length === 0) {
    throw new PclBoxError('NOTHING_TO_APPLY', '请至少选择一项要安装或调整的资源。', { status: 400 });
  }

  if (mode === 'modify') {
    job.report({ phaseKey: 'snapshot', current: 0, total: 1, item: '整合包修改前快照', message: '正在创建修改前安全快照' });
    const snapshot = await ctx.createSnapshot(target, bucket, {
      reason: 'update',
      label: `整合包智能更改前（+${addItems.length} / 禁用 ${disableFiles.length} / 恢复 ${enableFiles.length}）`,
    });
    const installed = [];
    const disabled = [];
    const enabled = [];
    const configUpdated = [];
    const failures = [];
    const modsDir = join(target.installRoot, KIND_META.mod.dir);

    try {
      // 1. Disable selected JARs (.jar -> .jar.disabled)
      for (const fileName of disableFiles) {
        if (fileName.includes('/') || fileName.includes('\\') || fileName.includes('..')) {
          throw new PclBoxError('UNSAFE_PATH', `非法的模组文件名：${fileName}`, { status: 400 });
        }
        const sourcePath = resolve(modsDir, fileName);
        assertPathInside(modsDir, sourcePath, '模组目录');
        if (!(await pathExists(sourcePath))) continue;
        const statInfo = await lstat(sourcePath);
        if (statInfo.isSymbolicLink() || !statInfo.isFile()) {
          throw new PclBoxError('UNSAFE_PATH', `拒绝操作符号链接：${fileName}`, { status: 400 });
        }
        const targetPath = `${sourcePath}.disabled`;
        assertPathInside(modsDir, targetPath, '模组目录');
        if (await pathExists(targetPath)) {
          const dstStat = await lstat(targetPath);
          if (dstStat.isSymbolicLink()) throw new PclBoxError('UNSAFE_PATH', `拒绝覆盖符号链接：${fileName}`, { status: 400 });
          await rm(targetPath, { force: true });
        }
        await rename(sourcePath, targetPath);
        disabled.push({ fileName, disabledName: `${fileName}.disabled` });
      }

      // 2. Re-enable selected disabled JARs (.jar.disabled -> .jar)
      for (const fileName of enableFiles) {
        if (fileName.includes('/') || fileName.includes('\\') || fileName.includes('..') || !isPclDisabledModName(fileName)) {
          throw new PclBoxError('UNSAFE_PATH', `非法的已禁用模组文件名：${fileName}`, { status: 400 });
        }
        const sourcePath = resolve(modsDir, fileName);
        assertPathInside(modsDir, sourcePath, '模组目录');
        if (!(await pathExists(sourcePath))) continue;
        const statInfo = await lstat(sourcePath);
        if (statInfo.isSymbolicLink() || !statInfo.isFile()) {
          throw new PclBoxError('UNSAFE_PATH', `拒绝操作符号链接：${fileName}`, { status: 400 });
        }
        const restoredName = restorePclDisabledModName(fileName);
        const targetPath = resolve(modsDir, restoredName);
        assertPathInside(modsDir, targetPath, '模组目录');
        if (await pathExists(targetPath)) {
          const dstStat = await lstat(targetPath);
          if (dstStat.isSymbolicLink()) throw new PclBoxError('UNSAFE_PATH', `拒绝覆盖符号链接：${fileName}`, { status: 400 });
          await rm(targetPath, { force: true });
        }
        await rename(sourcePath, targetPath);
        enabled.push({ fileName, restoredName });
      }

      // 3. Install selected items
      for (let index = 0; index < addItems.length; index += 1) {
        const item = addItems[index];
        job.report({
          phaseKey: 'installing',
          current: index + 1,
          total: addItems.length,
          item: item.title ?? item.projectId,
          message: `正在安装 ${item.title ?? item.projectId}`,
        });
        try {
          const plan = await ctx.planInstall({
            projectId: item.projectId,
            versionId: item.versionId ?? undefined,
            kind: item.kind ?? 'mod',
          });
          const res = await ctx.installPlan(plan, job);
          installed.push(...(res.installed ?? []));
        } catch (error) {
          failures.push({
            projectId: item.projectId,
            title: item.title ?? item.projectId,
            code: asPclBoxError(error).code,
            message: asPclBoxError(error).message,
          });
        }
      }

      // 4. Apply selected options.txt tweaks atomically
      if (configTweaks.length > 0) {
        const optionsPath = resolve(target.installRoot, 'options.txt');
        await assertNotSymlink(optionsPath, 'options.txt');
        const existing = (await pathExists(optionsPath)) ? await readFile(optionsPath, 'utf8') : '';
        const updates = {};
        for (const tweak of configTweaks) {
          const sanitized = sanitizeOptionTweak(tweak.key, tweak.recommendedValue);
          if (sanitized === null) continue;
          updates[tweak.key] = sanitized;
          configUpdated.push({ key: tweak.key, value: sanitized });
        }
        if (Object.keys(updates).length > 0) {
          const nextText = applyOptionsTxtUpdates(existing, updates);
          await atomicWriteTextSafe(target.installRoot, optionsPath, nextText, 'options.txt');
        }
      }

      await ctx.invalidateUpdateCheck();
      return { mode, snapshot, installed, disabled, enabled, configUpdated, failures };
    } catch (error) {
      for (const item of disabled) {
        const from = resolve(modsDir, item.disabledName);
        const to = resolve(modsDir, item.fileName);
        if (await pathExists(from) && !(await pathExists(to))) {
          await rename(from, to).catch(() => {});
        }
      }
      for (const item of enabled) {
        const from = resolve(modsDir, item.restoredName);
        const to = resolve(modsDir, item.fileName);
        if (await pathExists(from) && !(await pathExists(to))) {
          await rename(from, to).catch(() => {});
        }
      }
      await ctx.autoRollbackUpdate(target, snapshot, job);
      throw error;
    }
  }

  // Create mode: build an independent isolated version directory under versions/<packName>
  const packName = sanitizePackName(input.packName);
  const versionsDir = resolve(target.gameDir, 'versions');
  const packDir = resolve(versionsDir, packName);
  assertPathInside(versionsDir, packDir, '版本目录');
  if (await pathExists(packDir)) {
    throw new PclBoxError('PACK_ALREADY_EXISTS', `版本目录已存在：${packName}，请换一个整合包名称。`, { status: 409 });
  }

  let createdPackDir = false;
  try {
    await mkdir(join(packDir, 'mods'), { recursive: true });
    createdPackDir = true;
    await mkdir(join(packDir, '.dsh-pclbox'), { recursive: true });

    // Clone current loader version JSON if present so launchers detect the new isolated instance immediately
    const baseJsonPath = resolve(versionsDir, target.versionId, `${target.versionId}.json`);
    if (await pathExists(baseJsonPath)) {
      const parsed = JSON.parse((await readFile(baseJsonPath, 'utf8')).replace(/^\uFEFF/u, ''));
      parsed.id = packName;
      await writeFile(join(packDir, `${packName}.json`), `${JSON.stringify(parsed, null, 2)}\n`, 'utf8');
    } else {
      await writeFile(join(packDir, `${packName}.json`), `${JSON.stringify({
        id: packName,
        inheritsFrom: target.minecraftVersion,
        type: 'release',
      }, null, 2)}\n`, 'utf8');
    }

    job.report({ phaseKey: 'resolving', current: 0, total: addItems.length, item: packName, message: '正在解析整合包依赖与下载清单' });
    const resolvedNodes = await expandCreatePackDependencies(ctx, target, addItems);

    const installed = [];
    const failures = [];
    const timestamp = new Date().toISOString();
    let completed = 0;

    await ctx.runPool(resolvedNodes, 4, async (node) => {
      const { item, version, file, error } = node;
      completed += 1;
      job.report({
        phaseKey: 'downloading',
        current: completed,
        total: resolvedNodes.length,
        item: item.title ?? item.projectId,
        message: `正在为新整合包下载 ${item.title ?? item.projectId}`,
      });
      if (error || !version || !file?.url) {
        const err = asPclBoxError(error ?? new PclBoxError('NO_COMPATIBLE_VERSION', '找不到兼容的下载文件。'));
        failures.push({ projectId: item.projectId, title: item.title ?? item.projectId, code: err.code, message: err.message });
        return;
      }
      try {
        const downloaded = await ctx.downloadToTemp(file.url, { allowForgeCdn: String(item.projectId).startsWith('curseforge:') });
        try {
          ctx.verifyFileHashes({ sha1: downloaded.sha1, sha512: downloaded.sha512 }, file.hashes ?? {});
          const safeName = safeFileName(file.filename, `${item.projectId}.jar`);
          const subdir = join(packDir, KIND_META[item.kind].dir);
          await mkdir(subdir, { recursive: true });
          const dest = resolve(subdir, safeName);
          assertPathInside(packDir, dest, '整合包目录');
          await moveFileAcrossVolumes(downloaded.tempFile, dest);
          installed.push({
            kind: item.kind,
            projectId: item.projectId,
            title: item.title ?? item.projectId,
            versionId: version.id,
            versionNumber: version.version_number ?? version.name,
            fileName: safeName,
            relPath: posixRelative(target.gameDir, dest),
            isDependency: Boolean(item.isDependency),
          });
        } finally {
          await rm(downloaded.tempFile, { force: true }).catch(() => {});
        }
      } catch (err) {
        failures.push({
          projectId: item.projectId,
          title: item.title ?? item.projectId,
          code: asPclBoxError(err).code,
          message: asPclBoxError(err).message,
        });
      }
    });

    await atomicWriteJson(join(packDir, '.dsh-pclbox', 'pack.json'), {
      name: packName,
      theme: input.theme ?? 'custom',
      tier: input.tier ?? 'balanced',
      minecraftVersion: target.minecraftVersion,
      loader: target.loader,
      createdAt: timestamp,
      items: installed,
    });

    const packEntry = {
      id: randomUUID(),
      kind: 'modpack',
      projectId: null,
      projectSlug: null,
      versionId: null,
      title: packName,
      versionNumber: '1.0.0',
      versionName: packName,
      versionType: 'release',
      publishedAt: timestamp,
      fileName: packName,
      relPath: posixRelative(target.gameDir, packDir),
      fileSize: 0,
      sha1: null,
      sha512: null,
      source: 'local',
      adopted: false,
      installedAt: timestamp,
      updatedAt: timestamp,
      previousVersionId: null,
      packId: packName,
    };
    bucket.entries.push(packEntry);
    await ctx.queueStateSave();
    await ctx.invalidateUpdateCheck();

    return {
      mode,
      packName,
      packDir: posixRelative(target.gameDir, packDir),
      installed,
      failures,
    };
  } catch (error) {
    if (createdPackDir) await rm(packDir, { recursive: true, force: true }).catch(() => {});
    throw error;
  }
}
