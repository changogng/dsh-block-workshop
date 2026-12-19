// >>> rust-anything: update-solver-rs is on. `rust-anything disable ../rust/update-solver-rs` removes this block.
// @ts-ignore
const __rustAnything_update_solver_rs = ((p) => p && p.env.RUST_ANYTHING_MODE !== 'old' && p.env.RUST_ANYTHING_UNIT_UPDATE_SOLVER !== 'original' && (() => { try { const m = p.getBuiltinModule('node:module'); const at = p.getBuiltinModule('node:path').join(import.meta.dirname, "../rust/update-solver-rs/index.cjs"); return m.createRequire(at)(at) } catch (e) { if (p.env.RUST_ANYTHING_MODE === 'new') throw e } })())(globalThis.process)
// @ts-ignore
if (__rustAnything_update_solver_rs) { solveModUpdatesCore = __rustAnything_update_solver_rs.solveModUpdatesCore }
// <<< rust-anything: update-solver-rs
/**
 * Bounded backtracking / constraint solver for batch mod updates.
 *
 * Given the currently installed mod metadata and per-item candidate versions
 * (newest first), searches for a maximal, freshest set of coexisting versions
 * that introduces zero new dependency or conflict issues under `lib/mod-compat.js`
 * (Forge/Maven version ranges, `NOT-COMPATIBLE`, Fabric depends/breaks, and
 * duplicate mod IDs).
 *
 * Strictly bounded by candidate count per item, recursion depth, visited state
 * budget, and wall-clock time budget so it can never hang on complex graphs.
 */

import { performance } from 'node:perf_hooks';
import { annotationIssues, newModCompatibilityIssues } from './mod-compat.js';

export const DEFAULT_SOLVER_LIMITS = Object.freeze({
  maxCandidatesPerItem: 5,
  maxStates: 2500,
  maxDepth: 24,
  timeBudgetMs: 1500,
});

function normalizeLimit(value, fallback, min = 1) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric < min) return fallback;
  return Math.floor(numeric);
}

function normalizeFileName(value) {
  return String(value ?? '').trim().toLowerCase();
}

function normalizeModId(value) {
  return String(value ?? '').trim().toLowerCase();
}

function extractModIds(infos = []) {
  const provided = new Set();
  const referenced = new Set();
  for (const info of infos) {
    if (!info || typeof info !== 'object') continue;
    for (const mod of info.mods ?? []) {
      const id = normalizeModId(mod?.id ?? mod?.modId);
      if (id) provided.add(id);
    }
    for (const dep of info.dependencies ?? []) {
      const id = normalizeModId(dep?.modId);
      if (id) referenced.add(id);
      const owner = normalizeModId(dep?.owner ?? dep?.sourceModId);
      if (owner) referenced.add(owner);
    }
  }
  return { provided, referenced };
}

function defaultEvaluateIssues(beforeInfos, afterInfos, addedInfos = []) {
  const compatIssues = newModCompatibilityIssues(beforeInfos, afterInfos);
  const withAnnotations = addedInfos.filter((info) => Array.isArray(info?.annotationMismatches) && info.annotationMismatches.length > 0);
  const metaIssues = withAnnotations.length > 0 ? annotationIssues(withAnnotations) : [];
  if (metaIssues.length === 0) return compatIssues;
  return [...compatIssues, ...metaIssues];
}

function normalizeItems(items, maxCandidatesPerItem) {
  return (Array.isArray(items) ? items : []).map((item, originalIndex) => {
    const id = String(item?.id ?? `item-${originalIndex}`);
    const title = String(item?.title ?? id);
    const currentVersionId = item?.currentVersionId != null ? String(item.currentVersionId) : null;
    const currentFileNames = new Set(
      (Array.isArray(item?.currentFileNames) ? item.currentFileNames : [])
        .map(normalizeFileName)
        .filter(Boolean),
    );
    const seenVersions = new Set();
    const filteredCandidates = [];
    const rawCandidates = Array.isArray(item?.candidates) ? item.candidates : [];
    for (let index = 0; index < rawCandidates.length; index += 1) {
      const candidate = rawCandidates[index];
      if (!candidate || typeof candidate !== 'object') continue;
      const versionId = candidate.versionId != null ? String(candidate.versionId) : null;
      if (!versionId) continue;
      // Never spend search budget re-selecting the already installed version.
      if (currentVersionId !== null && versionId === currentVersionId) continue;
      if (seenVersions.has(versionId)) continue;
      seenVersions.add(versionId);
      const infos = Array.isArray(candidate.infos)
        ? candidate.infos.filter(Boolean)
        : (candidate.info ? [candidate.info] : []);
      const replacedFileNames = new Set(
        (Array.isArray(candidate.replacedFileNames) ? candidate.replacedFileNames : [...currentFileNames])
          .map(normalizeFileName)
          .filter(Boolean),
      );
      filteredCandidates.push({
        versionId,
        versionNumber: candidate.versionNumber ?? null,
        publishedAt: candidate.publishedAt ?? null,
        rank: Number.isFinite(Number(candidate.rank)) ? Number(candidate.rank) : filteredCandidates.length,
        infos,
        replacedFileNames,
        raw: candidate,
      });
    }
    filteredCandidates.sort((a, b) => (a.rank - b.rank) || a.versionId.localeCompare(b.versionId));
    const cappedCandidates = filteredCandidates.slice(0, maxCandidatesPerItem).map((candidate, rankIndex) => ({
      ...candidate,
      candidateIndex: rankIndex,
    }));
    return {
      id,
      title,
      currentVersionId,
      currentFileNames,
      candidates: cappedCandidates,
      totalCandidatesBeforeCap: filteredCandidates.length,
      wasCapped: filteredCandidates.length > maxCandidatesPerItem,
    };
  });
}

function buildAfterInfos(baseInfos, assignments) {
  const replacedFiles = new Set();
  const addedInfos = [];
  for (const { candidate } of assignments) {
    if (!candidate) continue;
    for (const fileName of candidate.replacedFileNames) replacedFiles.add(fileName);
    for (const info of candidate.infos) addedInfos.push(info);
  }
  const keptBase = baseInfos.filter((info) => !replacedFiles.has(normalizeFileName(info?.fileName)));
  return {
    afterInfos: [...keptBase, ...addedInfos],
    addedInfos,
  };
}

function buildInteractionComponents(items, baseInfos) {
  const n = items.length;
  if (n <= 1) return n === 1 ? [[0]] : [];

  const baseByFile = new Map();
  for (const info of baseInfos) {
    const key = normalizeFileName(info?.fileName);
    if (!key) continue;
    if (!baseByFile.has(key)) baseByFile.set(key, []);
    baseByFile.get(key).push(info);
  }

  const itemProfiles = items.map((item) => {
    const provided = new Set();
    const referenced = new Set();
    const files = new Set(item.currentFileNames);
    for (const fileName of item.currentFileNames) {
      for (const info of baseByFile.get(fileName) ?? []) {
        const ids = extractModIds([info]);
        for (const id of ids.provided) provided.add(id);
        for (const id of ids.referenced) referenced.add(id);
      }
    }
    for (const candidate of item.candidates) {
      for (const fileName of candidate.replacedFileNames) files.add(fileName);
      for (const info of candidate.infos) {
        const fn = normalizeFileName(info?.fileName);
        if (fn) files.add(fn);
      }
      const ids = extractModIds(candidate.infos);
      for (const id of ids.provided) provided.add(id);
      for (const id of ids.referenced) referenced.add(id);
    }
    return { provided, referenced, files };
  });

  const parent = Array.from({ length: n }, (_, index) => index);
  const find = (x) => {
    let root = x;
    while (parent[root] !== root) root = parent[root];
    let cur = x;
    while (parent[cur] !== root) {
      const next = parent[cur];
      parent[cur] = root;
      cur = next;
    }
    return root;
  };
  const union = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[rb] = ra;
  };

  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      const a = itemProfiles[i];
      const b = itemProfiles[j];
      let connected = false;
      for (const f of a.files) {
        if (b.files.has(f)) {
          connected = true;
          break;
        }
      }
      if (!connected) {
        for (const id of a.provided) {
          if (b.provided.has(id) || b.referenced.has(id)) {
            connected = true;
            break;
          }
        }
      }
      if (!connected) {
        for (const id of b.provided) {
          if (a.referenced.has(id)) {
            connected = true;
            break;
          }
        }
      }
      if (connected) union(i, j);
    }
  }

  const groups = new Map();
  for (let i = 0; i < n; i += 1) {
    const root = find(i);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(i);
  }
  return [...groups.values()];
}

function assignmentSignature(items, chosenIndices) {
  const parts = [];
  for (let i = 0; i < items.length; i += 1) {
    const candIdx = chosenIndices[i];
    if (candIdx >= 0) {
      parts.push(`${items[i].id}=${items[i].candidates[candIdx].versionId}`);
    }
  }
  parts.sort();
  return parts.join('|');
}

function isBetterSolution(candidateCount, candidatePenalty, candidateSig, best) {
  if (candidateCount !== best.updatedCount) return candidateCount > best.updatedCount;
  if (candidatePenalty !== best.rankPenalty) return candidatePenalty < best.rankPenalty;
  return candidateSig < best.signature;
}

function canFutureItemsFixIssues(issues, remainingProvidedModIds, canAnalyzeModIds) {
  if (!canAnalyzeModIds) return true;
  for (const issue of issues) {
    const involvedIds = [
      normalizeModId(issue?.dependency),
      normalizeModId(issue?.requester),
      normalizeModId(issue?.modId),
    ].filter(Boolean);
    if (involvedIds.length === 0) return false;
    const canFix = involvedIds.some((id) => remainingProvidedModIds.has(id));
    // If no involved modId can be changed by any remaining unassigned item, this branch is dead.
    if (!canFix) {
      return false;
    }
  }
  return true;
}

function solveComponent(componentItems, baseInfos, evaluateIssues, canAnalyzeModIds, limits, budget) {
  const n = componentItems.length;
  // Deterministic canonical order independent of caller input order.
  const ordered = [...componentItems].sort((a, b) => a.id.localeCompare(b.id));

  // Precompute which modIds each item can provide (for sound partial-assignment pruning).
  const itemProvidedSets = ordered.map((item) => {
    const set = new Set();
    for (const candidate of item.candidates) {
      const ids = extractModIds(candidate.infos);
      for (const id of ids.provided) set.add(id);
    }
    for (const info of baseInfos) {
      if (item.currentFileNames.has(normalizeFileName(info?.fileName))) {
        const ids = extractModIds([info]);
        for (const id of ids.provided) set.add(id);
      }
    }
    return set;
  });

  // Suffix unions of provided modIds for O(1) lookup at depth d.
  const suffixProvided = new Array(n + 1);
  suffixProvided[n] = new Set();
  for (let i = n - 1; i >= 0; i -= 1) {
    const next = new Set(suffixProvided[i + 1]);
    for (const id of itemProvidedSets[i]) next.add(id);
    suffixProvided[i] = next;
  }

  const evaluateChoice = (chosen) => {
    const pairs = [];
    for (let i = 0; i < chosen.length; i += 1) {
      const idx = chosen[i];
      if (idx >= 0) pairs.push({ item: ordered[i], candidate: ordered[i].candidates[idx] });
    }
    const { afterInfos, addedInfos } = buildAfterInfos(baseInfos, pairs);
    return evaluateIssues(baseInfos, afterInfos, addedInfos);
  };

  // Fast path: check all-newest first.
  const allNewest = ordered.map((item) => (item.candidates.length > 0 ? 0 : -1));
  const allNewestCount = allNewest.filter((idx) => idx >= 0).length;
  if (allNewestCount > 0 && !budget.expired()) {
    budget.visitedStates += 1;
    const issues = evaluateChoice(allNewest);
    if (issues.length === 0) {
      const resultMap = new Map();
      for (let i = 0; i < n; i += 1) {
        resultMap.set(ordered[i].id, allNewest[i] >= 0 ? ordered[i].candidates[allNewest[i]] : null);
      }
      return resultMap;
    }
  }

  // Respect maxDepth: search the first `searchCount` items via bounded backtracking,
  // then try any overflow items greedily against the best assignment found.
  const searchCount = Math.min(n, limits.maxDepth);
  if (n > limits.maxDepth) {
    budget.limitReached = true;
  }

  // Baseline valid solution: keep everything at current version (always valid, 0 new issues).
  let best = {
    chosen: new Array(searchCount).fill(-1),
    updatedCount: 0,
    rankPenalty: 0,
    signature: '',
  };

  const current = new Array(searchCount).fill(-1);

  const dfs = (depth, updatedCount, rankPenalty) => {
    if (budget.expired()) return;

    // Branch-and-bound upper-bound check:
    const remaining = searchCount - depth;
    const maxPossibleUpdates = updatedCount + remaining;
    if (maxPossibleUpdates < best.updatedCount) {
      budget.prunedBranches += 1;
      return;
    }
    if (maxPossibleUpdates === best.updatedCount && rankPenalty > best.rankPenalty) {
      budget.prunedBranches += 1;
      return;
    }

    if (depth === searchCount) {
      budget.visitedStates += 1;
      const issues = evaluateChoice(current);
      if (issues.length === 0) {
        const sig = assignmentSignature(ordered.slice(0, searchCount), current);
        if (isBetterSolution(updatedCount, rankPenalty, sig, best)) {
          best = {
            chosen: [...current],
            updatedCount,
            rankPenalty,
            signature: sig,
          };
        }
      }
      return;
    }

    const item = ordered[depth];
    const remainingModIds = suffixProvided[depth + 1];

    // Try candidate versions newest-first, then try keeping current (-1).
    for (let candIdx = 0; candIdx < item.candidates.length; candIdx += 1) {
      if (budget.expired()) return;
      current[depth] = candIdx;

      // Sound partial-assignment pruning when at least 1 item remains unassigned.
      if (depth + 1 < searchCount && canAnalyzeModIds) {
        budget.visitedStates += 1;
        const partialIssues = evaluateChoice(current.slice(0, depth + 1));
        if (partialIssues.length > 0 && !canFutureItemsFixIssues(partialIssues, remainingModIds, true)) {
          budget.prunedBranches += 1;
          current[depth] = -1;
          continue;
        }
      }

      dfs(depth + 1, updatedCount + 1, rankPenalty + candIdx);
      current[depth] = -1;
    }

    // Try deferring this item (keeping current version).
    if (!budget.expired()) {
      current[depth] = -1;
      dfs(depth + 1, updatedCount, rankPenalty);
    }
  };

  dfs(0, 0, 0);

  const resultMap = new Map();
  for (let i = 0; i < searchCount; i += 1) {
    resultMap.set(ordered[i].id, best.chosen[i] >= 0 ? ordered[i].candidates[best.chosen[i]] : null);
  }

  // Handle any items beyond maxDepth with a safe bounded greedy pass.
  if (searchCount < n) {
    const runningPairs = [];
    for (let i = 0; i < searchCount; i += 1) {
      if (best.chosen[i] >= 0) {
        runningPairs.push({ item: ordered[i], candidate: ordered[i].candidates[best.chosen[i]] });
      }
    }
    for (let i = searchCount; i < n; i += 1) {
      const item = ordered[i];
      let picked = null;
      for (const candidate of item.candidates) {
        if (budget.expired()) break;
        budget.visitedStates += 1;
        const { afterInfos, addedInfos } = buildAfterInfos(baseInfos, [...runningPairs, { item, candidate }]);
        if (evaluateIssues(baseInfos, afterInfos, addedInfos).length === 0) {
          picked = candidate;
          runningPairs.push({ item, candidate });
          break;
        }
      }
      resultMap.set(item.id, picked);
    }
  }

  return resultMap;
}

/**
 * Solves a batch of mod update items with bounded backtracking search.
 *
 * @param {{
 *   baseInfos?: Array<Record<string, unknown>>,
 *   items: Array<{
 *     id: string,
 *     title?: string,
 *     currentVersionId?: string | null,
 *     currentFileNames?: string[],
 *     candidates: Array<{
 *       versionId: string,
 *       versionNumber?: string,
 *       publishedAt?: string | null,
 *       rank?: number,
 *       replacedFileNames?: string[],
 *       infos?: Array<Record<string, unknown>>,
 *       info?: Record<string, unknown>,
 *     }>,
 *   }>,
 *   evaluateIssues?: (beforeInfos: Array<unknown>, afterInfos: Array<unknown>, addedInfos?: Array<unknown>) => Array<Record<string, unknown>>,
 *   limits?: Partial<typeof DEFAULT_SOLVER_LIMITS>,
 * }} options
 */
function solveModUpdatesRaw(options = {}, startedAt) {
  const baseInfos = Array.isArray(options.baseInfos) ? options.baseInfos : [];
  const customEvaluator = typeof options.evaluateIssues === 'function';
  const evaluateIssues = customEvaluator ? options.evaluateIssues : defaultEvaluateIssues;

  const limits = {
    maxCandidatesPerItem: normalizeLimit(options.limits?.maxCandidatesPerItem, DEFAULT_SOLVER_LIMITS.maxCandidatesPerItem),
    maxStates: normalizeLimit(options.limits?.maxStates, DEFAULT_SOLVER_LIMITS.maxStates),
    maxDepth: normalizeLimit(options.limits?.maxDepth, DEFAULT_SOLVER_LIMITS.maxDepth),
    timeBudgetMs: normalizeLimit(options.limits?.timeBudgetMs, DEFAULT_SOLVER_LIMITS.timeBudgetMs),
  };

  const normalizedItems = normalizeItems(options.items, limits.maxCandidatesPerItem);
  const budget = {
    visitedStates: 0,
    prunedBranches: 0,
    timedOut: false,
    limitReached: normalizedItems.some((item) => item.wasCapped),
    expired() {
      if (this.visitedStates >= limits.maxStates) {
        this.limitReached = true;
        return true;
      }
      if (performance.now() - startedAt >= limits.timeBudgetMs) {
        this.timedOut = true;
        this.limitReached = true;
        return true;
      }
      return false;
    },
  };

  // Partition into independent interaction components when using the standard mod-compat evaluator.
  // Solve smallest (clean / independent) components first so a single large conflict cluster
  // cannot starve unrelated mods if the global search budget is exhausted.
  const components = (customEvaluator
    ? (normalizedItems.length > 0 ? [normalizedItems.map((_, index) => index)] : [])
    : buildInteractionComponents(normalizedItems, baseInfos))
    .sort((left, right) => left.length - right.length);

  const chosenById = new Map();
  for (const componentIndices of components) {
    const componentItems = componentIndices.map((index) => normalizedItems[index]);
    const componentResult = solveComponent(
      componentItems,
      baseInfos,
      evaluateIssues,
      !customEvaluator,
      limits,
      budget,
    );
    for (const [id, candidate] of componentResult.entries()) {
      chosenById.set(id, candidate);
    }
  }

  const finalPairs = [];
  const selected = [];
  for (const item of normalizedItems) {
    const picked = chosenById.get(item.id) ?? null;
    if (picked) {
      finalPairs.push({ item, candidate: picked });
      selected.push({
        id: item.id,
        title: item.title,
        versionId: picked.versionId,
        versionNumber: picked.versionNumber,
        candidateIndex: picked.candidateIndex,
        candidate: picked.raw,
      });
    }
  }

  const deferred = [];
  for (const item of normalizedItems) {
    if (chosenById.get(item.id)) continue;
    let issues = [];
    let reason = 'no-distinct-candidate';
    if (item.candidates.length > 0) {
      const probe = item.candidates[0];
      const { afterInfos, addedInfos } = buildAfterInfos(baseInfos, [...finalPairs, { item, candidate: probe }]);
      issues = evaluateIssues(baseInfos, afterInfos, addedInfos);
      reason = issues.length === 0 && budget.limitReached ? 'budget-exhausted' : 'incompatible';
    }
    deferred.push({
      id: item.id,
      title: item.title,
      reason,
      issues,
      triedCandidates: item.candidates.map((candidate) => candidate.versionId),
    });
  }

  return {
    selected,
    deferred,
    stats: {
      visitedStates: budget.visitedStates,
      prunedBranches: budget.prunedBranches,
      componentsSolved: components.length,
      timedOut: budget.timedOut,
      limitReached: budget.limitReached,
    },
  };
}

/**
 * Deterministic solver core: returns selected updates, deferred items and search statistics.
 * Wall-clock accounting stays in the JavaScript wrapper so the Rust port has no timing output.
 * @param {object} options
 */
export function solveModUpdatesCore(options = {}) {
  return solveModUpdatesRaw(options, performance.now());
}

/**
 * Solves a batch of mod update items with bounded backtracking search, measuring wall time.
 * Custom evaluator callbacks stay on the original JavaScript path because they cannot cross N-API.
 * @param {object} options
 */
export function solveModUpdates(options = {}) {
  const startedAt = performance.now();
  const result = typeof options?.evaluateIssues === 'function'
    ? solveModUpdatesRaw(options, startedAt)
    : solveModUpdatesCore(options);
  result.stats.durationMs = Math.round((performance.now() - startedAt) * 100) / 100;
  return result;
}
