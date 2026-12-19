/** Smart modpack builder & modifier domain: theme-based isolated pack creation and diff-based instance modification. */

import { randomUUID } from 'node:crypto';
import { lstat, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';
import { KIND_META } from './constants.js';
import { PclBoxError, asPclBoxError } from './errors.js';
import { assertPathInside, atomicWriteJson, entryBelongsToTarget, pathExists, safeFileName } from './fs-utils.js';
import { listRegularFiles } from './minecraft.js';
import { buildVersionFilters, pickLatestCompatible, primaryFile } from './modrinth.js';
import { estimateAiUsage, extractJsonObject } from './ai.js';
import { LOCAL_MOD_ALIASES } from './chinese-aliases.js';

export const PACK_THEMES = Object.freeze([
  {
    id: 'cozy-building',
    labelZh: '光影建筑与装饰',
    labelEn: 'Cozy Building & Shaders',
    descZh: '强化建筑工具、柔和光影与装饰方块，适合创作与休闲建造。',
    descEn: 'Building tools, warm shaders, and decorative blocks for relaxed building.',
    modSlugs: {
      fabric: ['sodium', 'iris', 'ferrite-core', 'appleskin', 'jade'],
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
      forge: ['embeddium', 'modernfix', 'ferrite-core', 'entityculling', 'immediatelyfast', 'jade'],
    },
    shaderSlugs: [],
    keywords: ['optimization', 'qol'],
  },
]);

const PROMPT_SLUG_HINTS = [
  [/机械动力|create/iu, { fabric: 'create-fabric', forge: 'create', query: 'create', kind: 'mod' }],
  [/农夫乐事|farmer'?s?\s*delight/iu, { fabric: 'farmers-delight-refabricated', forge: 'farmers-delight', query: "farmer's delight", kind: 'mod' }],
  [/苹果皮|appleskin/iu, { fabric: 'appleskin', forge: 'appleskin', query: 'appleskin', kind: 'mod' }],
  [/玉|jade|waila|hwyla/iu, { fabric: 'jade', forge: 'jade', query: 'jade', kind: 'mod' }],
  [/jei|物品管理器|配方管理器/iu, { fabric: 'jei', forge: 'jei', query: 'jei', kind: 'mod' }],
  [/rei|roughly\s*enough/iu, { fabric: 'rei', forge: 'rei', query: 'roughly enough items', kind: 'mod' }],
  [/小地图|xaero|minimap/iu, { fabric: 'xaeros-minimap', forge: 'xaeros-minimap', query: 'xaero minimap', kind: 'mod' }],
  [/世界地图|world\s*map/iu, { fabric: 'xaeros-world-map', forge: 'xaeros-world-map', query: 'xaero world map', kind: 'mod' }],
  [/光影|shader|iris|oculus/iu, { fabric: 'iris', forge: 'oculus', query: 'iris shaders', kind: 'mod' }],
  [/互补光影|complementary/iu, { fabric: 'complementary-reimagined', forge: 'complementary-reimagined', query: 'complementary', kind: 'shader' }],
  [/bsl/iu, { fabric: 'bsl-shaders', forge: 'bsl-shaders', query: 'bsl shaders', kind: 'shader' }],
  [/钠|sodium|embeddium/iu, { fabric: 'sodium', forge: 'embeddium', query: 'sodium', kind: 'mod' }],
  [/锂|lithium/iu, { fabric: 'lithium', forge: 'modernfix', query: 'lithium', kind: 'mod' }],
  [/铁氧体|ferrite/iu, { fabric: 'ferrite-core', forge: 'ferrite-core', query: 'ferritecore', kind: 'mod' }],
  [/抽屉|储物抽屉|storage\s*drawers/iu, { fabric: 'extended-drawers', forge: 'storage-drawers', query: 'storage drawers', kind: 'mod' }],
  [/背包|精妙背包|backpack/iu, { fabric: 'travelersbackpack', forge: 'sophisticated-backpacks', query: 'backpack', kind: 'mod' }],
  [/暮色森林|twilight\s*forest/iu, { fabric: 'the-twilight-forest', forge: 'the-twilight-forest', query: 'twilight forest', kind: 'mod' }],
  [/史诗战斗|epic\s*fight/iu, { fabric: 'better-combat', forge: 'epic-fight', query: 'epic fight', kind: 'mod' }],
  [/地牢|地下城|dungeon/iu, { fabric: 'yungs-better-dungeons', forge: 'yungs-better-dungeons', query: 'better dungeons', kind: 'mod' }],
  [/家具|装饰|建筑|decor|furniture/iu, { fabric: 'handcrafted', forge: 'handcrafted', query: 'furniture', kind: 'mod' }],
  [/传送石碑|传送碑|waystone/iu, { fabric: 'waystones', forge: 'waystones', query: 'waystones', kind: 'mod' }],
  [/魔法|新生魔艺|植物魔法|magic|ars\s*nouveau|botania/iu, { fabric: 'botania', forge: 'ars-nouveau', query: 'magic', kind: 'mod' }],
];

function posixRelative(from, to) {
  return relative(from, to).split(sep).join('/');
}

function normalizeToken(value) {
  return String(value ?? '').toLowerCase().replace(/[^a-z0-9]/gu, '');
}

/** Normalizes text while preserving both ASCII and CJK characters for bilingual matching. */
function normalizeBilingualToken(value) {
  return String(value ?? '').toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]/gu, '');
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

const REMOVE_CLAUSE_RE = /(?:去掉|移除|禁用|删除|删掉|不要|关闭|清理|remove|disable)\s*([^,，。；;+\n]+)/giu;
const CONFLICT_HINT_RE = /冲突|重复优化|不兼容|conflict|optifine|高清修复/iu;

/** Expands a Chinese or English removal phrase into bilingual match tokens. */
function expandRemovalTokens(phrase) {
  const tokens = new Set();
  const cleaned = String(phrase ?? '')
    .replace(/^(?:一下|掉|这个|那些|所有的?|冲突的?|多余的?|模组|mod|mods)+/giu, '')
    .replace(/(?:模组|mod|mods|光影|资源包)$/giu, '')
    .trim();
  const base = normalizeBilingualToken(cleaned);
  if (base.length >= 2) tokens.add(base);
  const ascii = normalizeToken(cleaned);
  if (ascii.length >= 2) tokens.add(ascii);

  const lower = cleaned.toLowerCase();
  for (const [zh, en] of LOCAL_MOD_ALIASES) {
    if (lower.includes(zh.toLowerCase()) || (ascii.length >= 3 && normalizeToken(en) === ascii)) {
      const zhNorm = normalizeBilingualToken(zh);
      const enNorm = normalizeToken(en);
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
  return [...tokens];
}

/** Extracts candidate slugs, live search queries, and removal hints from natural-language prompt. */
function parseModifyPromptHeuristic(prompt, loaderFamily) {
  const text = String(prompt ?? '').trim();
  const addCandidates = [];
  const removeTerms = [];
  let detectConflicts = false;

  // 1. Extract removal clauses and strip them from the add-text so we don't re-add removed mods
  let addText = text;
  for (const match of text.matchAll(REMOVE_CLAUSE_RE)) {
    const clause = (match[1] ?? '').trim();
    if (!clause) continue;
    if (CONFLICT_HINT_RE.test(clause)) detectConflicts = true;
    for (const part of clause.split(/[、和与跟及/]+/u)) {
      const p = part.trim();
      if (p) removeTerms.push(...expandRemovalTokens(p));
    }
    addText = addText.replace(match[0], ' ');
  }

  const pushAdd = (entry) => {
    const key = `${entry.kind}:${(entry.slug || entry.query || '').toLowerCase()}`;
    if (!addCandidates.some((item) => `${item.kind}:${(item.slug || item.query || '').toLowerCase()}` === key)) {
      addCandidates.push(entry);
    }
  };

  // 2. Curated prompt hints
  for (const [pattern, spec] of PROMPT_SLUG_HINTS) {
    if (pattern.test(addText)) {
      const slug = loaderFamily === 'forge' ? spec.forge : spec.fabric;
      if (slug) pushAdd({ slug, query: spec.query ?? slug, kind: spec.kind });
    }
  }

  // 3. Built-in Chinese alias table (50+ popular Minecraft mods)
  const lowerAdd = addText.toLowerCase();
  for (const [zh, en] of LOCAL_MOD_ALIASES) {
    if (zh.length >= 2 && lowerAdd.includes(zh.toLowerCase())) {
      pushAdd({ slug: null, query: en, kind: /光影|shader/iu.test(zh) ? 'shader' : 'mod' });
    }
  }

  // 4. Free-text fallback: split remaining add clauses for live Modrinth/CurseForge search
  if (addCandidates.length === 0 && addText.trim()) {
    const stripped = addText
      .replace(/(?:我想|想要|想|请|帮我|给我|可以|能否|增加|加上|加个|加点|加一点|添加|安装|加入|装上|来点|来个|换成|配合|以及|还有|顺便|同时|一起|一些|几个|一个|模组|整合包|当前实例|现有实例|mods?|add|install|with|and|please)/giu, ',')
      .split(/[,，。；;、+\n/]+/u)
      .map((s) => s.trim())
      .filter((s) => s.length >= 2 && s.length <= 48);
    for (const phrase of stripped.slice(0, 5)) {
      const kind = /光影|shader/iu.test(phrase)
        ? 'shader'
        : /材质包|资源包|resource\s*pack/iu.test(phrase)
          ? 'resourcepack'
          : 'mod';
      pushAdd({ slug: null, query: phrase, kind });
    }
  }

  return { addCandidates, removeTerms: [...new Set(removeTerms)], detectConflicts };
}

/** Builds a reviewable modpack creation or modification plan with upfront token estimation. */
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

  const loaderFamily = (target.loader === 'forge' || target.loader === 'neoforge')
    ? 'forge'
    : (target.loader === 'fabric' || target.loader === 'quilt')
      ? 'fabric'
      : 'fabric';

  const bucket = ctx.getBucket(target.gameDir, false);
  const trackedEntries = (bucket?.entries ?? []).filter((entry) => entryBelongsToTarget(entry, target));
  const modsDir = join(target.installRoot, KIND_META.mod.dir);
  const diskModFiles = (await listRegularFiles(modsDir)).filter((file) => file.name.toLowerCase().endsWith('.jar'));

  const installedIds = new Set();
  const installedSlugs = new Set();
  const installedFileTokens = [];
  for (const entry of trackedEntries) {
    if (entry.projectId) installedIds.add(String(entry.projectId));
    if (entry.projectSlug) installedSlugs.add(normalizeToken(entry.projectSlug));
    if (entry.fileName) installedFileTokens.push(normalizeToken(entry.fileName));
  }
  for (const file of diskModFiles) {
    installedFileTokens.push(normalizeToken(file.name));
  }

  const isAlreadyInstalled = (projectId, slug) => {
    if (mode !== 'modify') return false;
    if (projectId && installedIds.has(String(projectId))) return true;
    const slugTok = normalizeToken(slug);
    if (!slugTok) return false;
    if (installedSlugs.has(slugTok)) return true;
    if (slugTok.length >= 4 && installedFileTokens.some((f) => f.includes(slugTok))) return true;
    return false;
  };

  // Optional AI planning with transparent pre-flight token estimate
  const aiAvailable = ctx.isAiAvailable();
  const useAi = Boolean(options.useAi);
  const systemPrompt = '你是 Minecraft 整合包架构师。根据用户目标，只输出 JSON：{"addSlugs":["modrinth-slug"],"removeKeywords":["name"],"summaryZh":"一句话说明"}。只推荐真实存在的 Modrinth slug，最多 6 个。';
  const userPrompt = JSON.stringify({
    mode,
    mc: target.minecraftVersion,
    loader: target.loader,
    theme: themeObj.id,
    tier,
    prompt,
    installedSample: diskModFiles.slice(0, 30).map((f) => f.name),
  });
  const tokenEstimate = estimateAiUsage({
    useAi,
    aiAvailable,
    systemPrompt,
    userPrompt,
    expectedOutputTokens: 220,
    label: mode === 'create' ? 'pack-create-plan' : 'pack-modify-plan',
  });

  let aiSummary = null;
  let aiAddSlugs = [];
  let aiRemoveKeywords = [];
  if (tokenEstimate.willUseAi && ctx.ai?.complete) {
    try {
      const rawReply = await ctx.ai.complete({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        maxTokens: 280,
        temperature: 0.25,
      });
      const parsed = extractJsonObject(rawReply);
      if (parsed) {
        if (Array.isArray(parsed.addSlugs)) {
          aiAddSlugs = parsed.addSlugs
            .filter((s) => typeof s === 'string' && /^[a-z0-9][a-z0-9_ -]{1,60}$/iu.test(s.trim()))
            .map((s) => ({ slug: s.trim().toLowerCase().replace(/\s+/gu, '-'), query: s.trim(), kind: 'mod' }))
            .slice(0, 6);
        }
        if (Array.isArray(parsed.removeKeywords)) {
          aiRemoveKeywords = parsed.removeKeywords.filter((s) => typeof s === 'string' && s.trim()).slice(0, 6);
        }
        if (typeof parsed.summaryZh === 'string' && parsed.summaryZh.trim()) {
          aiSummary = parsed.summaryZh.trim().slice(0, 320);
        }
      }
    } catch {
      // Fall back cleanly to deterministic theme/heuristic candidates.
    }
  }

  const desiredMap = new Map();
  const addDesired = ({ slug = null, query = null, kind = 'mod', sourceTag = 'prompt' }) => {
    const idKey = (slug || query || '').toLowerCase();
    if (!idKey) return;
    const key = `${kind}:${idKey}`;
    if (!desiredMap.has(key)) desiredMap.set(key, { slug: slug ? slug.toLowerCase() : null, query: query || slug, kind, sourceTag });
  };

  const heuristic = parseModifyPromptHeuristic(prompt, loaderFamily);

  if (mode === 'create') {
    for (const slug of (themeObj.modSlugs[loaderFamily] ?? [])) {
      addDesired({ slug, query: slug, kind: 'mod', sourceTag: 'theme' });
    }
    if ((tier === 'high' || tier === 'ultra') && themeObj.shaderSlugs.length > 0) {
      addDesired({ slug: themeObj.shaderSlugs[0], query: themeObj.shaderSlugs[0], kind: 'shader', sourceTag: 'theme-shader' });
    }
  }

  for (const item of heuristic.addCandidates) addDesired({ ...item, sourceTag: 'prompt' });
  for (const item of aiAddSlugs) addDesired({ ...item, sourceTag: 'ai' });

  // In modify mode, if user gave no specific add/remove instructions at all, offer uninstalled theme recommendations
  if (mode === 'modify' && desiredMap.size === 0 && heuristic.removeTerms.length === 0 && !heuristic.detectConflicts) {
    for (const slug of (themeObj.modSlugs[loaderFamily] ?? [])) {
      addDesired({ slug, query: slug, kind: 'mod', sourceTag: 'theme' });
    }
  }

  const skippedNotes = [];

  const pickProjectAndVersion = async (project, kind) => {
    if (isAlreadyInstalled(project.id, project.slug)) {
      skippedNotes.push(`${project.title ?? project.slug} 已安装在当前实例中`);
      return null;
    }
    const resolvedKind = project.project_type === 'shader' ? 'shader' : project.project_type === 'resourcepack' ? 'resourcepack' : kind;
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
      selected: true,
    };
  };

  const desiredList = [...desiredMap.values()];
  const resolvedOutcomes = await ctx.runPool(desiredList, 6, async (item) => {
    // 1. Direct slug lookup first when available
    if (item.slug) {
      if (isAlreadyInstalled(null, item.slug)) {
        skippedNotes.push(`${item.slug} 已安装在当前实例中`);
        return null;
      }
      try {
        const project = await ctx.catalog.getProject(item.slug, options.signal);
        const picked = await pickProjectAndVersion(project, item.kind);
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
        for (const hit of (searchRes?.hits ?? [])) {
          const hitId = hit.project_id ?? hit.id;
          const hitSlug = hit.slug ?? hitId;
          if (!hitId || isAlreadyInstalled(hitId, hitSlug)) continue;
          try {
            const project = await ctx.catalog.getProject(hitId, options.signal);
            const picked = await pickProjectAndVersion(project, item.kind);
            if (picked) return { ...picked, sourceTag: item.sourceTag };
          } catch {
            // Try next search hit
          }
        }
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

  // Compute disable/removal candidates in modify mode (supports bilingual Chinese + English + conflict cleanup)
  const disableMap = new Map();
  if (mode === 'modify') {
    const expandedAiRemovals = aiRemoveKeywords.flatMap((kw) => expandRemovalTokens(kw));
    const terms = [...new Set([...heuristic.removeTerms, ...expandedAiRemovals].filter((t) => t.length >= 2))];

    // Map filename -> tracked title for bilingual matching
    const titleByFile = new Map();
    for (const entry of trackedEntries) {
      if (entry.fileName && entry.title) titleByFile.set(entry.fileName, entry.title);
    }

    if (terms.length > 0) {
      for (const file of diskModFiles) {
        const fileBilingual = normalizeBilingualToken(file.name);
        const fileAscii = normalizeToken(file.name);
        const titleBilingual = normalizeBilingualToken(titleByFile.get(file.name) ?? '');
        const matched = terms.some((term) => (
          fileBilingual.includes(term)
          || fileAscii.includes(term)
          || (titleBilingual && titleBilingual.includes(term))
        ));
        if (matched && !disableMap.has(file.name)) {
          disableMap.set(file.name, {
            fileName: file.name,
            reasonZh: '匹配你的修改指令，将安全重命名为 .jar.disabled（可随时恢复）。',
            reasonEn: 'Matched your modify instruction; will be safely disabled (.jar.disabled).',
            selected: true,
          });
        }
      }
    }

    // Automatic conflict cleanup when requested (e.g. "禁用冲突的优化模组")
    if (heuristic.detectConflicts) {
      const hasModernRenderer = diskModFiles.some((f) => /sodium|embeddium|rubidium/iu.test(f.name))
        || addItems.some((item) => /sodium|embeddium/iu.test(item.slug));
      for (const file of diskModFiles) {
        if (/optifine|optifabric/iu.test(file.name) && !disableMap.has(file.name)) {
          disableMap.set(file.name, {
            fileName: file.name,
            reasonZh: '检测到与现代渲染优化模组冲突的 OptiFine，建议安全禁用（.jar.disabled）。',
            reasonEn: 'OptiFine conflicts with modern rendering optimizers; safely disabling (.jar.disabled).',
            selected: true,
          });
        } else if (hasModernRenderer && /rubidium/iu.test(file.name) && diskModFiles.some((f) => /embeddium/iu.test(f.name)) && !disableMap.has(file.name)) {
          disableMap.set(file.name, {
            fileName: file.name,
            reasonZh: '与 Embeddium 功能重复且冲突，建议安全禁用（.jar.disabled）。',
            reasonEn: 'Duplicates and conflicts with Embeddium; safely disabling (.jar.disabled).',
            selected: true,
          });
        }
      }
    }
  }
  const disableItems = [...disableMap.values()];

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
    addItems,
    disableItems,
    keepCount: mode === 'modify' ? Math.max(0, diskModFiles.length - disableItems.length) : 0,
    aiSummary,
    tokenEstimate,
    themes: PACK_THEMES.map(({ id, labelZh, labelEn, descZh, descEn }) => ({ id, labelZh, labelEn, descZh, descEn })),
    skippedNotes: [...new Set(skippedNotes)].slice(0, 8),
    canApply: addItems.length > 0 || disableItems.length > 0,
  };
}

/** Executes a user-confirmed modpack creation (isolated version dir) or modification (snapshot-backed). */
export async function applyPackPlan(ctx, input = {}, job) {
  const target = await ctx.resolveTargetFull();
  ctx.requireValidTarget(target);
  const bucket = ctx.getBucket(target.gameDir, true);
  const mode = input.mode === 'create' ? 'create' : 'modify';
  const addItems = Array.isArray(input.addItems) ? input.addItems.filter((item) => item?.projectId) : [];
  const disableFiles = Array.isArray(input.disableFiles) ? input.disableFiles.filter((name) => typeof name === 'string' && name.trim()) : [];

  if (addItems.length === 0 && disableFiles.length === 0) {
    throw new PclBoxError('NOTHING_TO_APPLY', '请至少选择一项要安装或调整的资源。', { status: 400 });
  }

  if (mode === 'modify') {
    job.report({ phaseKey: 'snapshot', current: 0, total: 1, item: '整合包修改前快照', message: '正在创建修改前安全快照' });
    const snapshot = await ctx.createSnapshot(target, bucket, {
      reason: 'update',
      label: `整合包智能更改前（+${addItems.length} / 禁用 ${disableFiles.length}）`,
    });
    const installed = [];
    const disabled = [];
    const failures = [];
    try {
      const modsDir = join(target.installRoot, KIND_META.mod.dir);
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
        await rename(sourcePath, `${sourcePath}.disabled`);
        disabled.push({ fileName, disabledName: `${fileName}.disabled` });
      }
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
      await ctx.invalidateUpdateCheck();
      return { mode, snapshot, installed, disabled, failures };
    } catch (error) {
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

    const installed = [];
    const failures = [];
    const timestamp = new Date().toISOString();

    for (let index = 0; index < addItems.length; index += 1) {
      const item = addItems[index];
      const kind = ['mod', 'shader', 'resourcepack'].includes(item.kind) ? item.kind : 'mod';
      job.report({
        phaseKey: 'downloading',
        current: index + 1,
        total: addItems.length,
        item: item.title ?? item.projectId,
        message: `正在为新整合包下载 ${item.title ?? item.projectId}`,
      });
      try {
        const version = item.versionId
          ? await ctx.catalog.getVersion(item.versionId, ctx.lifecycleSignal)
          : pickLatestCompatible(
            await ctx.catalog.getProjectVersions(item.projectId, buildVersionFilters(kind, target), ctx.lifecycleSignal),
            target,
            kind,
            { allowBeta: ctx.settings.allowBetaVersions, preferBeta: ctx.settings.allowBetaVersions },
          );
        const file = primaryFile(version);
        if (!version || !file?.url) throw new PclBoxError('NO_COMPATIBLE_VERSION', '找不到兼容的下载文件。');
        const downloaded = await ctx.downloadToTemp(file.url, { allowForgeCdn: String(item.projectId).startsWith('curseforge:') });
        try {
          ctx.verifyFileHashes({ sha1: downloaded.sha1, sha512: downloaded.sha512 }, file.hashes ?? {});
          const safeName = safeFileName(file.filename, `${item.projectId}.jar`);
          const subdir = join(packDir, KIND_META[kind].dir);
          await mkdir(subdir, { recursive: true });
          const dest = resolve(subdir, safeName);
          assertPathInside(packDir, dest, '整合包目录');
          await rename(downloaded.tempFile, dest);
          installed.push({
            kind,
            projectId: item.projectId,
            title: item.title ?? item.projectId,
            versionId: version.id,
            versionNumber: version.version_number ?? version.name,
            fileName: safeName,
            relPath: posixRelative(target.gameDir, dest),
          });
        } finally {
          await rm(downloaded.tempFile, { force: true }).catch(() => {});
        }
      } catch (error) {
        failures.push({
          projectId: item.projectId,
          title: item.title ?? item.projectId,
          code: asPclBoxError(error).code,
          message: asPclBoxError(error).message,
        });
      }
    }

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
