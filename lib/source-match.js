/**
 * Bulk AI source matching for local ("unknown origin") mod entries.
 *
 * Detects local mod entries with no known upstream source, reads their real
 * JAR metadata, searches enabled catalogs, and uses the configured DSH model
 * (when needed) to confirm or guess the upstream project/repository. Catalog
 * matches are verified against a compatible version; GitHub guesses are
 * validated against actual releases before being proposed.
 */

import { readFile } from 'node:fs/promises';
import { resolve, basename } from 'node:path';
import { entryBelongsToTarget, isPathInside, pathExists } from './fs-utils.js';
import { readModJarInfo } from './mod-compat.js';
import { buildVersionFilters, pickLatestCompatible, normalizeProject } from './modrinth.js';
import { validateGitHubBinding } from './github-releases.js';
import { extractJsonObject } from './ai.js';
import { PclBoxError, asPclBoxError } from './errors.js';

const DEFAULT_LIMIT = 24;
const MAX_LIMIT = 60;
const MAX_JAR_BYTES = 128 * 1024 * 1024;

function normTitle(value) {
  return String(value ?? '').toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]/gu, '');
}

function looselySame(a, b) {
  const x = normTitle(a);
  const y = normTitle(b);
  if (!x || !y) return false;
  if (x === y) return true;
  return x.length >= 4 && y.length >= 4 && (x.includes(y) || y.includes(x));
}

/** Returns the local mod entries of the current instance that still have no upstream source. */
export function listUnmatchedLocalMods(target, bucket) {
  return (bucket?.entries ?? []).filter((entry) => (
    entryBelongsToTarget(entry, target)
    && entry.kind === 'mod'
    && entry.source === 'local'
    && !(entry.externalSource && entry.externalSource.type === 'github-release')
  ));
}

async function readEntryMeta(target, entry) {
  const meta = { modIds: [], modNames: [], read: false };
  const rel = entry.relPath ?? entry.relativePath ?? '';
  if (!rel) return meta;
  const abs = resolve(target.gameDir, rel);
  if (!isPathInside(target.gameDir, abs)) return meta;
  try {
    const buf = await readFile(abs);
    if (buf.length > MAX_JAR_BYTES) return meta;
    const info = readModJarInfo(buf, entry.fileName ?? basename(abs));
    const mods = (info.mods ?? []).filter((mod) => !mod.nested);
    meta.modIds = [...new Set(mods.map((mod) => String(mod.id ?? '').trim()).filter(Boolean))].slice(0, 6);
    meta.modNames = [...new Set(mods.map((mod) => String(mod.name ?? '').trim()).filter(Boolean))].slice(0, 4);
    meta.read = true;
  } catch {
    // Unreadable JAR metadata does not stop catalog matching by title.
  }
  return meta;
}

async function confirmCatalogHit(ctx, target, hit, entry, meta) {
  if (!hit?.id) return null;
  let detail;
  try {
    detail = normalizeProject(await ctx.catalog.getProject(hit.id, ctx.lifecycleSignal));
  } catch {
    return null;
  }
  const titleOk = [entry.title, ...meta.modNames].filter(Boolean).some((title) => looselySame(title, detail.title));
  const idOk = meta.modIds.some((id) => {
    const token = normTitle(id);
    return token.length >= 4 && (normTitle(detail.slug).includes(token) || normTitle(detail.title).includes(token));
  });
  if (!titleOk && !idOk) return null;
  try {
    const versions = await ctx.catalog.getProjectVersions(detail.id, buildVersionFilters('mod', target), ctx.lifecycleSignal);
    const latest = pickLatestCompatible(versions, target, 'mod', {
      allowBeta: ctx.settings.allowBetaVersions,
      preferBeta: ctx.settings.allowBetaVersions,
    });
    if (!latest) return null;
    return {
      type: 'catalog',
      source: detail.source === 'curseforge' ? 'curseforge' : 'modrinth',
      projectId: detail.id,
      projectSlug: detail.slug,
      title: detail.title,
      iconUrl: detail.iconUrl ?? null,
      versionId: latest.id,
      versionNumber: latest.version_number ?? latest.name ?? '',
      confidence: titleOk ? 'high' : 'medium',
      reasonZh: titleOk && idOk ? '标题与模组 ID 均与上游项目匹配。' : (titleOk ? '标题与上游项目匹配，且存在适配当前实例的版本。' : '模组 ID 与上游项目匹配，且存在适配当前实例的版本。'),
    };
  } catch {
    return null;
  }
}

async function guessWithAi(ctx, entry, meta, target) {
  if (!ctx.isAiAvailable?.() || typeof ctx.ai?.complete !== 'function') return null;
  const system = [
    'You identify the official upstream source of a local Minecraft mod from its JAR metadata.',
    'Return only one JSON object: {"modrinthSlug":"string or empty","curseforgeId":"numeric id string or empty","githubOwner":"string or empty","githubRepo":"string or empty","confidence":"high|medium|low","reason":"short Simplified Chinese"}.',
    'Only use names you are confident about; when unsure return empty strings. Never invent URLs.',
  ].join(' ');
  const prompt = JSON.stringify({
    local_mod: {
      title: entry.title ?? null,
      file_name: entry.fileName ?? null,
      version: entry.versionNumber ?? entry.versionName ?? null,
      mod_ids: meta.modIds,
      mod_names: meta.modNames,
      minecraft_version: target?.minecraftVersion ?? null,
      loader: target?.loader ?? null,
    },
  });
  try {
    const raw = await (ctx.cachedAiComplete ?? ((args) => ctx.ai.complete(args)))({
      label: 'source-match',
      system,
      prompt,
      maxTokens: 260,
      signal: ctx.lifecycleSignal,
    });
    return extractJsonObject(raw) ?? null;
  } catch {
    return null;
  }
}

async function tryCatalogFromGuess(ctx, target, entry, meta, guess) {
  const slug = typeof guess?.modrinthSlug === 'string' ? guess.modrinthSlug.trim().toLowerCase() : '';
  if (slug && /^[a-z0-9][a-z0-9_-]{1,60}$/u.test(slug)) {
    try {
      const hit = normalizeProject(await ctx.catalog.getProject(slug, ctx.lifecycleSignal));
      if (hit.source === 'modrinth') {
        const confirmed = await confirmCatalogHit(ctx, target, { id: hit.id }, entry, meta);
        if (confirmed) return { ...confirmed, reasonZh: `${confirmed.reasonZh}（AI 推断 + 目录验证）` };
      }
    } catch {
      // Try the next guess.
    }
  }
  const cfId = String(guess?.curseforgeId ?? '').trim();
  if (/^\d{3,}$/u.test(cfId)) {
    try {
      const hit = normalizeProject(await ctx.catalog.getProject(`curseforge:${cfId}`, ctx.lifecycleSignal));
      const confirmed = await confirmCatalogHit(ctx, target, { id: hit.id }, entry, meta);
      if (confirmed) return { ...confirmed, reasonZh: `${confirmed.reasonZh}（AI 推断 + 目录验证）` };
    } catch {
      // No verified CurseForge match.
    }
  }
  return null;
}

async function tryGithubGuess(ctx, entry, meta, guess) {
  const owner = typeof guess?.githubOwner === 'string' ? guess.githubOwner.trim() : '';
  const repo = typeof guess?.githubRepo === 'string' ? guess.githubRepo.trim() : '';
  if (!owner || !repo || !ctx.githubClient?.listCandidates) return null;
  if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/u.test(owner) || !/^[A-Za-z0-9._-]{1,100}$/u.test(repo)) return null;
  const tokens = [...meta.modIds, entry.title, repo].map((token) => String(token ?? '').replace(/[^A-Za-z0-9]/gu, '')).filter((token) => token.length >= 3);
  const patterns = ['*.jar', ...tokens.map((token) => `*${token}*.jar`)];
  for (const assetGlob of [...new Set(patterns)]) {
    let binding;
    try {
      binding = validateGitHubBinding({ owner, repo, assetGlob, versionPrefix: '', includePrerelease: true });
    } catch {
      continue;
    }
    try {
      const result = await ctx.githubClient.listCandidates(binding, { perPage: 8, signal: ctx.lifecycleSignal });
      if ((result.candidates?.length ?? 0) > 0 && (result.ambiguous?.length ?? 0) === 0) {
        return {
          type: 'github',
          binding,
          owner,
          repo,
          confidence: typeof guess.confidence === 'string' ? guess.confidence : 'low',
          reasonZh: 'AI 推断出 GitHub 仓库，并且该仓库的发布资产规则已通过验证。',
        };
      }
    } catch {
      // Try a narrower rule or give up for this entry.
    }
  }
  return null;
}

/** Read-only preview of AI source matches for all (or selected) unmatched local mods. */
export async function previewSourceMatches(ctx, options = {}) {
  await ctx.init();
  const target = await ctx.resolveTargetFull();
  ctx.requireValidTarget(target);
  const bucket = ctx.getBucket(target.gameDir, false);
  const all = listUnmatchedLocalMods(target, bucket);
  const requestedIds = Array.isArray(options.entryIds) ? new Set(options.entryIds.map(String)) : null;
  const pool = requestedIds ? all.filter((entry) => requestedIds.has(entry.id)) : all;
  const limit = Math.max(1, Math.min(Number(options.limit) || DEFAULT_LIMIT, MAX_LIMIT));
  const selected = pool.slice(0, limit);
  const aiAvailable = Boolean(ctx.isAiAvailable?.() && typeof ctx.ai?.complete === 'function');

  const outcomes = await ctx.runPool(selected, 3, async (entry) => {
    const meta = await readEntryMeta(target, entry);
    // 1) Direct catalog search by title / mod id (fast, no tokens).
    const queries = [...new Set([entry.title, ...meta.modNames, ...meta.modIds].filter((text) => String(text ?? '').trim().length >= 2))].slice(0, 3);
    const hitMap = new Map();
    for (const query of queries) {
      try {
        const res = await ctx.catalog.search({ kind: 'mod', query, target, offset: 0, limit: 6, sort: 'relevance' }, ctx.lifecycleSignal);
        for (const hit of res.hits ?? []) if (hit?.id) hitMap.set(hit.id, hit);
      } catch {
        // Try another query.
      }
    }
    const ordered = [...hitMap.values()].sort((a, b) => ((Number(b.downloads) || 0) - (Number(a.downloads) || 0))).slice(0, 4);
    for (const hit of ordered) {
      const proposal = await confirmCatalogHit(ctx, target, hit, entry, meta);
      if (proposal) return { entryId: entry.id, title: entry.title, fileName: entry.fileName, matched: true, proposal: { ...proposal, via: 'catalog-search' } };
    }
    // 2) Ask the model for likely upstream slugs/ids and verify them against real APIs.
    if (aiAvailable) {
      const guess = await guessWithAi(ctx, entry, meta, target);
      if (guess) {
        const catalogGuess = await tryCatalogFromGuess(ctx, target, entry, meta, guess);
        if (catalogGuess) {
          return { entryId: entry.id, title: entry.title, fileName: entry.fileName, matched: true, proposal: { ...catalogGuess, via: 'ai' } };
        }
        const githubGuess = await tryGithubGuess(ctx, entry, meta, guess);
        if (githubGuess) {
          return { entryId: entry.id, title: entry.title, fileName: entry.fileName, matched: true, proposal: githubGuess };
        }
        return {
          entryId: entry.id,
          title: entry.title,
          fileName: entry.fileName,
          matched: false,
          reasonZh: aiAvailable ? '真实目录与 GitHub 验证后未找到可靠匹配，可稍后重试或手动填写来源。' : '当前无可用 AI 模型。',
        };
      }
    }
    return {
      entryId: entry.id,
      title: entry.title,
      fileName: entry.fileName,
      matched: false,
      reasonZh: aiAvailable ? '未找到可靠匹配，可稍后重试或手动填写来源。' : '当前无可用 AI 模型，只能做本地目录精确匹配。',
    };
  });

  const results = outcomes.map((outcome, index) => (
    outcome.ok && outcome.value
      ? outcome.value
      : { entryId: selected[index].id, title: selected[index].title, fileName: selected[index].fileName, matched: false, reasonZh: asPclBoxError(outcome.error).message }
  ));
  const matchedCount = results.filter((item) => item.matched).length;
  return {
    target: { minecraftVersion: target.minecraftVersion, loader: target.loader, versionId: target.versionId },
    candidateTotal: all.length,
    considered: results.length,
    remaining: Math.max(0, all.length - results.length),
    matchedCount,
    aiUsed: aiAvailable,
    readOnly: true,
    results,
  };
}

/**
 * Applies confirmed source matches. Catalog matches update the local entry to
 * a tracked Modrinth / CurseForge identity (so regular update checks work);
 * GitHub matches become validated release bindings. Never deletes files.
 */
export async function applySourceMatches(ctx, matches = []) {
  await ctx.init();
  const target = await ctx.resolveTargetFull();
  ctx.requireValidTarget(target);
  const bucket = ctx.getBucket(target.gameDir, true);
  const applied = [];
  const skipped = [];
  let changed = false;
  for (const match of Array.isArray(matches) ? matches : []) {
    const entryId = typeof match?.entryId === 'string' ? match.entryId : '';
    const entry = bucket.entries.find((item) => item.id === entryId && entryBelongsToTarget(item, target));
    if (!entry || entry.kind !== 'mod' || entry.source !== 'local') {
      skipped.push({ entryId, reason: '条目已不存在、已识别过来源或不是本地模组。' });
      continue;
    }
    const proposal = match?.proposal ?? null;
    if (proposal?.type === 'catalog' && (proposal.source === 'modrinth' || proposal.source === 'curseforge') && proposal.projectId && proposal.versionId) {
      entry.source = proposal.source;
      entry.projectId = proposal.projectId;
      entry.projectSlug = proposal.projectSlug ?? null;
      entry.versionId = proposal.versionId;
      entry.versionNumber = proposal.versionNumber ?? entry.versionNumber ?? null;
      if (proposal.title) entry.title = proposal.title;
      delete entry.externalSource;
      entry.updatedAt = new Date().toISOString();
      changed = true;
      applied.push({ entryId, type: 'catalog', source: proposal.source, title: proposal.title ?? entry.title, projectId: proposal.projectId });
      continue;
    }
    if (proposal?.type === 'github' && proposal.binding) {
      try {
        // Re-validate the binding against actual releases before persisting.
        const binding = validateGitHubBinding({ ...proposal.binding, owner: proposal.owner ?? proposal.binding.owner, repo: proposal.repo ?? proposal.binding.repo });
        const check = await ctx.githubClient.listCandidates(binding, { perPage: 8, signal: ctx.lifecycleSignal });
        if ((check.candidates?.length ?? 0) === 0 || (check.ambiguous?.length ?? 0) > 0) {
          skipped.push({ entryId, reason: 'GitHub 发布资产规则验证未通过。' });
          continue;
        }
        entry.externalSource = binding;
        entry.updatedAt = new Date().toISOString();
        changed = true;
        applied.push({ entryId, type: 'github', title: entry.title, owner: binding.owner, repo: binding.repo });
      } catch (error) {
        skipped.push({ entryId, reason: asPclBoxError(error).message });
      }
      continue;
    }
    skipped.push({ entryId, reason: '无效的匹配方案。' });
  }
  if (changed) {
    await ctx.queueStateSave();
    await ctx.invalidateUpdateCheck();
  }
  return { applied, skipped, changed };
}
