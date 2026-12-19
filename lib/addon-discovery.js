/**
 * AI-driven addon discovery for the mod install/search screen.
 *
 * 1. The DSH model reads the user's wish (plus the instance's installed mods)
 *    and proposes English catalog queries aimed at add-ons/expansions of a
 *    base mod.
 * 2. Those queries are run against the enabled catalog sources (Modrinth and,
 *    when enabled, CurseForge); results are de-duplicated, filtered against the
 *    instance's installed set and checked for a compatible version.
 * 3. The model reads each candidate's real description/body and produces a
 *    grounded Chinese summary, concrete content highlights and compatibility
 *    notes. Installed/disabled and incompatible candidates are never offered
 *    for installation.
 */

import { PclBoxError, asPclBoxError } from './errors.js';
import { analyzeInstanceProfile, normalizeIdToken } from './instance-profile.js';
import { buildVersionFilters, pickLatestCompatible, primaryFile, normalizeProject } from './modrinth.js';
import { estimateAiUsage, extractJsonObject } from './ai.js';

const MAX_QUERIES = 6;
const SEARCH_LIMIT_PER_QUERY = 20;
const MAX_RESOLVE_PROJECTS = 40;
const MAX_SUMMARIZE = 32;
const SUMMARY_BATCH_SIZE = 8;
const TOP_PICKS_MAX = 4;
const MAX_BODY_CHARS = 900;

/** Bump when ranking/coverage changes so old cached lists regenerate once. */
export const ADDON_LINKS_CACHE_VERSION = 2;

function safeText(value, max = 300) {
  return String(value ?? '').trim().slice(0, max);
}

function normalizeQueryList(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const out = [];
  for (const raw of value) {
    if (typeof raw !== 'string') continue;
    const text = raw.trim().replace(/\s+/gu, ' ').slice(0, 90);
    if (text.length < 2) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(text);
    if (out.length >= MAX_QUERIES) break;
  }
  return out;
}

function buildInstalledKeys(profile) {
  const keys = new Set();
  for (const mod of profile.installedMods ?? []) {
    if (mod.projectId) keys.add(`id:${mod.projectId}`);
    if (mod.projectSlug) keys.add(`slug:${normalizeIdToken(mod.projectSlug)}`);
    if (mod.title) keys.add(`title:${normalizeIdToken(mod.title)}`);
    for (const id of mod.modIds ?? []) {
      if (id) keys.add(`modid:${normalizeIdToken(id)}`);
    }
  }
  return keys;
}

function isInstalledProject(hit, keys, modIdsByProjectId) {
  if (keys.has(`id:${hit.id}`)) return true;
  if (hit.slug && keys.has(`slug:${normalizeIdToken(hit.slug)}`)) return true;
  if (hit.title && keys.has(`title:${normalizeIdToken(hit.title)}`)) return true;
  const knownIds = modIdsByProjectId.get(hit.id);
  if (knownIds) {
    for (const id of knownIds) if (keys.has(`modid:${normalizeIdToken(id)}`)) return true;
  }
  return false;
}

/** Removes candidates that match any active or disabled mod in the supplied instance profile. */
export function filterAvailableAddons(addons, profile) {
  const keys = buildInstalledKeys(profile);
  const modIdsByProjectId = new Map();
  for (const mod of profile.installedMods ?? []) {
    if (mod.projectId) modIdsByProjectId.set(mod.projectId, mod.modIds ?? []);
  }
  return (addons ?? []).filter((addon) => !isInstalledProject(addon, keys, modIdsByProjectId));
}

/**
 * Objective addon quality from public catalog signals: adoption (downloads on
 * a log scale) and maintenance activity (how recently the compatible version
 * or the project was updated). Used to pin a few curated "top picks" ahead of
 * the rest and to order the full list by overall recommendation score.
 */
export function evaluateAddonQuality(addon, nowMs = Date.now()) {
  const downloads = Math.max(0, Number(addon?.downloads) || 0);
  const downloadsScore = Math.min(1, Math.log10(downloads + 1) / 6);
  const updatedMs = Date.parse(String(addon?.updatedAt ?? ''));
  const daysSinceUpdate = Number.isFinite(updatedMs) && updatedMs > 0
    ? Math.max(0, Math.floor((nowMs - updatedMs) / 86400000))
    : null;
  let maintenanceScore;
  let labelKey;
  if (daysSinceUpdate === null) {
    maintenanceScore = 0.45;
    labelKey = 'unknown';
  } else if (daysSinceUpdate <= 45) {
    maintenanceScore = 1;
    labelKey = 'active';
  } else if (daysSinceUpdate <= 120) {
    maintenanceScore = 0.82;
    labelKey = 'recent';
  } else if (daysSinceUpdate <= 365) {
    maintenanceScore = 0.55;
    labelKey = 'aging';
  } else if (daysSinceUpdate <= 730) {
    maintenanceScore = 0.28;
    labelKey = 'stale';
  } else {
    maintenanceScore = 0.1;
    labelKey = 'stale';
  }
  const qualityScore = Math.round((downloadsScore * 0.5 + maintenanceScore * 0.5) * 100);
  return {
    qualityScore,
    downloadsScore: Math.round(downloadsScore * 100),
    maintenance: {
      labelKey,
      daysSinceUpdate,
      score: Math.round(maintenanceScore * 100),
    },
  };
}

/**
 * Discovers addon/expansion candidates for a base mod with the configured model.
 * Read-only: never installs or writes to the instance.
 */
export async function discoverAddons(ctx, options = {}) {
  await ctx.init();
  const target = await ctx.resolveTargetFull();
  ctx.requireValidTarget(target);
  if (!ctx.isAiAvailable() || !ctx.ai?.complete) {
    throw new PclBoxError('AI_UNAVAILABLE', '当前 DSH 没有可用的默认模型，无法运行 AI 附属模组搜索。请先配置模型后重试。', { status: 503 });
  }
  const request = safeText(options.query, 300);
  if (!request) {
    throw new PclBoxError('INVALID_REQUEST', '请先描述想找哪个模组的附属，或点击一个已安装模组。', { status: 400 });
  }
  const signal = options.signal ?? ctx.lifecycleSignal;
  const profile = await analyzeInstanceProfile(ctx, target);
  const installedMods = profile.installedMods.slice(0, 60).map((mod) => ({
    title: mod.title,
    modId: mod.modIds?.[0] ?? null,
    slug: mod.projectSlug ?? null,
  }));

  // Step 1: let the model interpret the wish and propose addon-focused queries.
  const planSystem = [
    '你是 Minecraft 模组生态与整合包策划专家，正在“发现/安装模组”界面帮玩家搜索某个模组的附属模组（addon / expansion / companion）。',
    '根据玩家需求和已安装模组，判断他想扩展哪个基础模组；若没有指明，就从已安装模组中选一个最可能有附属扩展的。',
    '只输出一个严格 JSON 对象（不要 Markdown 代码块或解释）：{"baseModName":"基础模组的通用英文名","baseModSlug":"尽力判断的 Modrinth slug，不确定用空字符串","summaryZh":"一句中文规划说明","searchQueries":["3 到 6 个英文搜索词"]}',
    'searchQueries 必须是英文、简短、不带网址，并且明确指向附属/扩展，例如 "jujutsu craft addon"、"jujutsu kaisen addon"、"create addon"、"<base> expansion"。不要只搜索基础模组本体。',
    '如果玩家的描述是中文，请把其中的模组/玩法关键词翻译成常用英文名再组成查询。',
    '如果输入中提供了 baseHint，则基础模组已经确定为该模组：baseModName 与 baseModSlug 必须原样采用 baseHint 的 title 与 slug，所有查询都围绕该基础模组的附属，不要换成其他模组。',
  ].join('\n');
  const planPrompt = JSON.stringify({
    request,
    baseHint: options.baseHint ?? null,
    resourceType: 'mod',
    minecraftVersion: target.minecraftVersion,
    loader: target.loader,
    installedMods,
  });
  let plan = null;
  let planError = null;
  try {
    const raw = await ctx.ai.complete({ system: planSystem, prompt: planPrompt, maxTokens: 1400, signal });
    plan = extractJsonObject(raw);
  } catch (error) {
    planError = asPclBoxError(error).message;
  }
  const baseModName = safeText(options.baseHint?.title ?? options.baseHint?.name, 80) || safeText(plan?.baseModName, 80) || request;
  const baseModSlug = (safeText(options.baseHint?.slug, 80) || safeText(plan?.baseModSlug, 80)).toLowerCase().replace(/[^a-z0-9_-]/gu, '');
  let queries = normalizeQueryList(plan?.searchQueries);
  if (queries.length === 0) {
    planError = planError ?? 'AI 未返回可用的英文搜索词。';
    // Fallback so the feature still returns real catalog candidates when the
    // planning reply is unusable. A later AI pass can still summarize them.
    queries = normalizeQueryList([`${baseModName} addon`, `${baseModName} expansion`, /[\u3400-\u9fff]/u.test(request) ? `${baseModName} addon` : request]);
  }
  // Broaden coverage with common addon query variants so the related list is
  // comprehensive rather than limited to whatever the model happened to emit.
  for (const extra of [`${baseModName} addon`, `${baseModName} expansion`, `${baseModName} addon mod`]) {
    if (queries.length >= MAX_QUERIES) break;
    if (!queries.some((query) => query.toLowerCase() === extra.toLowerCase())) queries.push(extra);
  }
  if (queries.length === 0) queries = ['addon'];
  const planTokenEstimate = estimateAiUsage({
    useAi: true,
    aiAvailable: true,
    systemPrompt: planSystem,
    userPrompt: planPrompt,
    expectedOutputTokens: 320,
    label: 'addon-search-plan',
  });

  const sources = Array.isArray(options.sources) ? options.sources : undefined;
  const searchOutcomes = await ctx.runPool(queries, 2, async (query) => {
    const result = await ctx.catalog.search({ kind: 'mod', query, target, offset: 0, limit: SEARCH_LIMIT_PER_QUERY, sort: 'relevance', sources }, signal);
    return { query, hits: result.hits ?? [] };
  });
  const searchErrors = [];
  const merged = new Map();
  for (const outcome of searchOutcomes) {
    if (!outcome.ok || !outcome.value) {
      if (!outcome.ok) searchErrors.push({ query: 'catalog', message: asPclBoxError(outcome.error).message });
      continue;
    }
    const { query, hits } = outcome.value;
    for (const hit of hits) {
      const hitId = hit?.id ?? hit?.project_id;
      if (!hitId) continue;
      const normalizedHit = {
        ...hit,
        id: hitId,
        slug: hit.slug ?? hitId,
        title: hit.title ?? hit.slug ?? hitId,
        description: hit.description ?? '',
        author: hit.author ?? '',
        iconUrl: hit.iconUrl ?? hit.icon_url ?? null,
        categories: Array.isArray(hit.categories) ? hit.categories : (Array.isArray(hit.display_categories) ? hit.display_categories : []),
        downloads: Number(hit.downloads) || 0,
        follows: Number(hit.follows) || 0,
        source: hit.source ?? 'modrinth',
        sourceLabel: hit.sourceLabel ?? 'Modrinth',
      };
      const current = merged.get(hitId);
      if (current) {
        current.matched += 1;
        if (!current.matchedQueries.includes(query)) current.matchedQueries.push(query);
      } else {
        merged.set(hitId, { ...normalizedHit, matched: 1, matchedQueries: [query] });
      }
    }
  }

  // Filter out whatever is already installed (active OR disabled): this screen
  // is for finding new addons to install. Also drop the base mod itself.
  const installedKeys = buildInstalledKeys(profile);
  const modIdsByProjectId = new Map();
  for (const mod of profile.installedMods ?? []) {
    if (mod.projectId) modIdsByProjectId.set(mod.projectId, mod.modIds ?? []);
  }
  const baseSlugToken = normalizeIdToken(baseModSlug);
  const baseNameToken = normalizeIdToken(baseModName);
  const ranked = [...merged.values()]
    .filter((hit) => !isInstalledProject(hit, installedKeys, modIdsByProjectId))
    .filter((hit) => {
      if (!options.baseHint?.id) return true;
      return hit.id !== options.baseHint.id;
    })
    .filter((hit) => {
      const slugToken = normalizeIdToken(hit.slug);
      const titleToken = normalizeIdToken(hit.title);
      if (baseSlugToken && slugToken && slugToken === baseSlugToken) return false;
      if (baseNameToken && titleToken && titleToken === baseNameToken) return false;
      return true;
    })
    .sort((a, b) => (b.matched - a.matched) || ((Number(b.downloads) || 0) - (Number(a.downloads) || 0)))
    .slice(0, MAX_RESOLVE_PROJECTS);

  const built = await ctx.runPool(ranked, 5, async (hit) => {
    const versions = await ctx.catalog.getProjectVersions(hit.id, buildVersionFilters('mod', target), signal);
    if (!Array.isArray(versions) || versions.length === 0) return null;
    const latest = pickLatestCompatible(versions, target, 'mod', {
      allowBeta: ctx.settings.allowBetaVersions,
      preferBeta: ctx.settings.allowBetaVersions,
    });
    const file = latest ? primaryFile(latest) : null;
    if (!latest || !file?.filename) return null;
    let body = '';
    let projectUpdatedAt = null;
    try {
      const detail = normalizeProject(await ctx.catalog.getProject(hit.id, signal));
      body = detail.body || '';
      projectUpdatedAt = detail.updatedAt ?? detail.publishedAt ?? null;
    } catch {
      // Description from the search hit is enough to keep the candidate.
    }
    return {
      id: hit.id,
      slug: hit.slug ?? hit.id,
      title: hit.title ?? hit.slug ?? hit.id,
      description: hit.description ?? '',
      body,
      author: hit.author ?? '',
      iconUrl: hit.iconUrl ?? hit.icon_url ?? null,
      downloads: Number(hit.downloads) || 0,
      follows: Number(hit.follows) || 0,
      categories: Array.isArray(hit.categories) ? hit.categories.slice(0, 6) : [],
      source: hit.source ?? 'modrinth',
      sourceLabel: hit.sourceLabel ?? (hit.source === 'curseforge' ? 'CurseForge' : 'Modrinth'),
      matched: hit.matched,
      matchedQueries: hit.matchedQueries,
      compatible: true,
      versionId: latest.id,
      versionNumber: latest.version_number ?? latest.name ?? '',
      updatedAt: latest.date_published ?? latest.datePublished ?? projectUpdatedAt ?? null,
      projectUpdatedAt,
      fileName: file.filename,
      fileSize: file.size ?? null,
      requiredDependencies: (latest.dependencies ?? [])
        .filter((dep) => dep?.dependency_type === 'required')
        .map((dep) => dep.project_id)
        .filter((id) => typeof id === 'string' && id),
      requires: [],
    };
  });
  let candidates = built.filter((outcome) => outcome.ok && outcome.value).map((outcome) => outcome.value);
  const resolveErrors = built.filter((outcome) => !outcome.ok).length;

  // Resolve required dependency names so the UI can show them; best-effort only.
  const depIds = [...new Set(candidates.flatMap((item) => item.requiredDependencies))].slice(0, 24);
  if (depIds.length > 0 && typeof ctx.catalog.getProjects === 'function') {
    try {
      const depProjects = await ctx.catalog.getProjects(depIds, signal);
      const byId = new Map((depProjects ?? []).filter(Boolean).map((p) => [p.id ?? p.slug, p.title ?? p.slug ?? p.id]));
      candidates = candidates.map((item) => ({
        ...item,
        requires: item.requiredDependencies.map((id) => ({ id, title: byId.get(id) ?? id })),
      }));
    } catch {
      // Dependency names are optional display data.
    }
  }

  candidates = candidates.slice(0, MAX_SUMMARIZE);
  // A library that is only pulled in as another candidate's required dependency
  // is not an addon choice: the installer resolves it automatically.
  const requiredDependencyIds = new Set(candidates.flatMap((item) => item.requiredDependencies ?? []));
  const addonChoices = candidates.filter((item) => !requiredDependencyIds.has(item.id));
  const dependenciesOnly = candidates.filter((item) => requiredDependencyIds.has(item.id));
  candidates = addonChoices.length > 0 ? addonChoices : candidates;
  const excludedDependencies = addonChoices.length > 0
    ? dependenciesOnly.map((item) => ({ id: item.id, title: item.title }))
    : [];

  let summarizeError = null;
  const summaryTokenEstimate = { inputTokens: 0, outputTokens: 0, totalTokens: 0 };
  if (candidates.length > 0) {
    // Step 2: grounded Chinese summaries + content highlights from real data.
    const summarySystem = [
      '你是 Minecraft 模组内容分析师。下面每项都是从 Modrinth/CurseForge 搜索到的真实候选附属模组，含 description、正文 body（已截断）、分类、下载量和当前实例的兼容元数据。',
      '请只依据提供的资料，为每个候选写简体中文说明：',
      'summaryZh：1–2 句，说明它是什么、扩展或依赖哪个基础模组。',
      'highlightsZh：2–5 条短语，具体说明它新增或改变了哪些内容、玩法、物品、生物、机制或界面（只写资料里明确出现的；资料没写就少写，绝不编造）。',
      'compatibilityNoteZh：一句版本/前置/兼容注意点；若无特别信息就写“与当前实例版本匹配，安装时会自动解析必需前置”。',
      '另外必须逐项判断它是否确实是「baseMod」的附属（依据 description/body/requiredDependencies 中的明确证据，例如正文/依赖写明它是 baseMod 的 addon，或 description 明说依赖 baseMod）。仅为同名动漫/世界观但属于另一个基础模组（例如要求 Cursed Fate、Epic Fight 等其他前置）的，必须标记 matchesBaseMod=false。资料不足、无法确认时优先 false，不要猜测。',
      '只输出严格 JSON：{"items":[{"id":"项目 id","matchesBaseMod":true,"summaryZh":"…","highlightsZh":["…"],"compatibilityNoteZh":"…"}]}。',
      'id 必须与输入完全一致，所有候选都必须出现，不要输出任何其他文字。',
    ].join('\n');
    // Large candidate sets are summarized in bounded batches to avoid a single
    // huge reply being truncated (max-tokens) and dropping the whole list.
    const summaryBatches = [];
    for (let i = 0; i < candidates.length; i += SUMMARY_BATCH_SIZE) {
      summaryBatches.push(candidates.slice(i, i + SUMMARY_BATCH_SIZE));
    }
    const summaryPrompts = summaryBatches.map((batch) => JSON.stringify({
      userRequest: request,
      baseMod: baseModName,
      minecraftVersion: target.minecraftVersion,
      loader: target.loader,
      candidates: batch.map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description.slice(0, 500),
        body: item.body.slice(0, MAX_BODY_CHARS),
        categories: item.categories,
        downloads: item.downloads,
        matchedQueries: item.matchedQueries,
        latestVersion: item.versionNumber,
        requiredDependencies: item.requires.map((dep) => dep.title),
      })),
    }));
    summaryBatches.forEach((batch, index) => {
      const estimate = estimateAiUsage({
        useAi: true,
        aiAvailable: true,
        systemPrompt: summarySystem,
        userPrompt: summaryPrompts[index],
        expectedOutputTokens: 180 * batch.length,
        label: 'addon-search-summary',
      });
      summaryTokenEstimate.inputTokens += estimate.inputTokens;
      summaryTokenEstimate.outputTokens += estimate.outputTokens;
      summaryTokenEstimate.totalTokens += estimate.totalTokens;
    });
    const summaryOutcomes = await ctx.runPool(summaryBatches, 2, async (batch, batchIndex) => {
      const raw = await ctx.ai.complete({ system: summarySystem, prompt: summaryPrompts[batchIndex], maxTokens: 2600 + batch.length * 420, signal });
      return extractJsonObject(raw);
    });
    const byId = new Map();
    let parsedItemCount = 0;
    for (const outcome of summaryOutcomes) {
      if (outcome.ok && outcome.value && Array.isArray(outcome.value.items)) {
        for (const item of outcome.value.items) {
          if (!item || typeof item.id !== 'string') continue;
          byId.set(item.id, item);
          parsedItemCount += 1;
        }
      } else if (!outcome.ok) {
        const message = asPclBoxError(outcome.error).message;
        summarizeError = summarizeError ? `${summarizeError}；${message}` : message;
      }
    }
    if (parsedItemCount === 0) summarizeError = summarizeError || 'AI 未返回可解析的附属内容解读。';
    candidates = candidates.map((item) => {
      const info = byId.get(item.id);
      const highlights = Array.isArray(info?.highlightsZh)
        ? info.highlightsZh.filter((s) => typeof s === 'string' && s.trim()).map((s) => safeText(s, 140)).slice(0, 5)
        : [];
      return {
        ...item,
        matchesBaseMod: info?.matchesBaseMod !== false,
        summaryZh: safeText(info?.summaryZh, 320) || safeText(item.description, 320),
        highlightsZh: highlights,
        compatibilityNoteZh: safeText(info?.compatibilityNoteZh, 220)
          || `与当前 ${target.minecraftVersion} ${target.loader} 版本匹配，安装时会自动解析必需前置。`,
      };
    });
  }

  // Rank ALL matching addons by maintenance activity and downloads, then pin
  // the strongest few as curated top picks ahead of the rest.
  const nowMs = Number.isFinite(Number(options.now)) ? Number(options.now) : Date.now();
  const matching = candidates.filter((item) => item.matchesBaseMod !== false);
  const scored = matching.map((item) => ({ ...item, ...evaluateAddonQuality(item, nowMs) }));
  scored.sort((a, b) => (b.qualityScore - a.qualityScore)
    || ((Number(b.downloads) || 0) - (Number(a.downloads) || 0))
    || (b.matched - a.matched)
    || String(a.title).localeCompare(String(b.title)));
  const topPickCount = scored.length === 0 ? 0 : Math.min(TOP_PICKS_MAX, Math.max(1, Math.ceil(scored.length * 0.4)));
  const topPickIds = new Set(scored.slice(0, topPickCount).map((item) => item.id));
  const publicAddons = scored.map(({
    body: _body,
    requiredDependencies: _requiredDependencies,
    projectUpdatedAt: _projectUpdatedAt,
    ...item
  }, index) => ({
    ...item,
    rank: index + 1,
    topPick: topPickIds.has(item.id),
  }));
  const stats = {
    total: publicAddons.length,
    topPicks: topPickCount,
    recentlyUpdated: scored.filter((item) => ['active', 'recent'].includes(item.maintenance?.labelKey)).length,
    totalDownloads: scored.reduce((sum, item) => sum + (Number(item.downloads) || 0), 0),
  };

  return {
    query: request,
    baseMod: { name: baseModName, slug: baseModSlug || null },
    summaryZh: safeText(plan?.summaryZh, 320) || `已为「${baseModName}」搜索可安装的附属模组。`,
    searchQueries: queries,
    searchedQueries: queries,
    kind: 'mod',
    minecraftVersion: target.minecraftVersion,
    loader: target.loader,
    versionId: target.versionId,
    addons: publicAddons,
    total: publicAddons.length,
    topPicks: publicAddons.filter((item) => item.topPick).map((item) => item.id),
    stats,
    ranking: {
      formula: 'qualityScore = round((log10(downloads+1)/6 normalized, 50%) + (maintenance recency score, 50%) * 100)',
      sortedBy: 'qualityScore desc, downloads desc',
      topPickLimit: TOP_PICKS_MAX,
    },
    excludedMismatches: candidates.filter((item) => item.matchesBaseMod === false).map((item) => ({
      id: item.id,
      title: item.title,
      reasonZh: safeText(item.compatibilityNoteZh, 220) || '未确认是目标基础模组的附属，已排除。',
    })),
    searchErrors,
    excludedDependencies,
    planError,
    summarizeError,
    aiUsed: true,
    tokenEstimate: {
      inputTokens: planTokenEstimate.inputTokens + summaryTokenEstimate.inputTokens,
      outputTokens: planTokenEstimate.outputTokens + summaryTokenEstimate.outputTokens,
      totalTokens: planTokenEstimate.totalTokens + summaryTokenEstimate.totalTokens,
    },
  };
}
