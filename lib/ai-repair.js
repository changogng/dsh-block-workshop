/**
 * Model-driven crash repair: the configured DSH model reads instance evidence
 * (crash reports, recent log, loaded mods, disabled mods, dependencies, options
 * and snapshots) and produces a concrete, reviewable repair plan. The model can
 * choose mod installs/enables/disables, options.txt changes, text-config edits
 * and (when it is the only action) a rollback to an existing snapshot.
 *
 * Applying a plan always creates a snapshot first. Unknown paths, unsafe edits,
 * invalid option values and unresolvable mod candidates are rejected before the
 * plan reaches the confirmation screen.
 */

import { lstat, readdir, readFile, rename, rm } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';
import { KIND_META } from './constants.js';
import { PclBoxError, asPclBoxError } from './errors.js';
import { assertPathInside, assertNotSymlink, atomicWriteTextSafe, pathExists } from './fs-utils.js';
import {
  analyzeInstanceProfile,
  applyOptionsTxtUpdates,
  sanitizeOptionTweak,
  isPclDisabledModName,
  restorePclDisabledModName,
} from './instance-profile.js';
import { diagnosePostUpdateCrash } from './crash-diagnose.js';
import { buildVersionFilters, pickLatestCompatible, primaryFile } from './modrinth.js';
import { estimateAiUsage, extractJsonObject } from './ai.js';

const MAX_CRASH_CHARS = 26000;
const MAX_LOG_CHARS = 16000;
const MAX_INSTALLED_MODS = 110;
const MAX_CONFIG_BYTES = 1024 * 1024;

function isoNow() {
  return new Date().toISOString();
}

function safeText(value, max = 400) {
  return String(value ?? '').trim().slice(0, max);
}

function stringList(value, maxItems = 8, maxChars = 500) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => typeof item === 'string' && item.trim())
    .slice(0, maxItems)
    .map((item) => safeText(item, maxChars));
}

/** Reads a bounded text file only when it is a regular, non-symlink file. */
async function readEvidenceFile(filePath, maxChars) {
  try {
    const info = await lstat(filePath);
    if (!info.isFile() || info.isSymbolicLink()) return null;
    const text = await readFile(filePath, 'utf8');
    const clipped = text.length > maxChars ? text.slice(0, maxChars) : text;
    return { text: clipped, truncated: text.length > maxChars, mtimeAt: info.mtime.toISOString(), bytes: info.size };
  } catch {
    return null;
  }
}

async function readLatestLogTail(filePath, maxChars) {
  const file = await readEvidenceFile(filePath, Number.MAX_SAFE_INTEGER);
  if (!file) return null;
  const { text, ...meta } = file;
  const clipped = text.length > maxChars ? text.slice(-maxChars) : text;
  return { text: clipped, truncated: text.length > maxChars, ...meta };
}

/**
 * Collects the evidence the model needs. This deliberately includes raw crash
 * text, not only rule-engine labels, so the model can reason about novel
 * failures the static rules do not know.
 */
async function collectRepairEvidence(target, profile, snapshots) {
  const crashDir = join(target.installRoot, 'crash-reports');
  const dirEntries = await readdir(crashDir, { withFileTypes: true }).catch(() => []);
  const crashFiles = [];
  for (const entry of dirEntries) {
    if (!entry.isFile() || !/^crash-.*\.txt$/iu.test(entry.name)) continue;
    const fullPath = join(crashDir, entry.name);
    const info = await lstat(fullPath).catch(() => null);
    if (!info || info.isSymbolicLink() || !info.isFile()) continue;
    crashFiles.push({ name: entry.name, fullPath, mtimeMs: info.mtimeMs });
  }
  crashFiles.sort((a, b) => b.mtimeMs - a.mtimeMs);
  const crashTexts = [];
  for (const file of crashFiles.slice(0, 2)) {
    const read = await readEvidenceFile(file.fullPath, MAX_CRASH_CHARS);
    if (read) crashTexts.push({ path: `crash-reports/${file.name}`, ...read });
  }
  const latestLog = await readLatestLogTail(join(target.installRoot, 'logs', 'latest.log'), MAX_LOG_CHARS);
  if (latestLog) crashTexts.push({ path: 'logs/latest.log', ...latestLog });

  const ruleDiagnosis = await diagnosePostUpdateCrash({ installRoot: target.installRoot, sinceTimestamp: 0 }).catch(() => null);
  return {
    crashTexts,
    ruleFindings: (ruleDiagnosis?.findings ?? []).slice(0, 12).map((finding) => ({
      kind: finding.kind,
      confidence: finding.confidence,
      file: finding.file,
      line: finding.line,
      excerpt: finding.excerpt,
      culpritModId: finding.culpritModId ?? null,
      remediationZh: finding.remediationZh ?? null,
    })),
    suspectedMods: (ruleDiagnosis?.suspectedMods ?? []).slice(0, 20),
    snapshots: (snapshots ?? []).slice(0, 8).map((snapshot) => ({
      id: snapshot.id,
      label: snapshot.label,
      createdAt: snapshot.createdAt,
      reason: snapshot.reason,
    })),
  };
}

function repairSystemPrompt() {
  return [
    '你是资深 Minecraft 崩溃修复与模组兼容工程师。你可以直接阅读当前实例的真实崩溃日志、最新日志、已安装/已禁用模组、冲突和缺失依赖，并为用户生成可执行的修复方案。',
    '请以真实证据为准，不要捏造模组、文件名、快照 ID 或日志内容。先找最可能的根因，再选择最小且可逆的一组动作。',
    '可用动作（actions 数组，最多 10 项）：',
    '1. install：{"type":"install","query":"modrinth slug 或英文名","kind":"mod|shader|resourcepack","reasonZh":"具体原因"}。缺失前置、缺少渲染引擎、兼容桥接都优先用 install；解析候选时会自动校验当前版本/加载器兼容性。',
    '2. disable_mod：{"type":"disable_mod","fileName":"必须是 installedFiles 中的完整文件名","reasonZh":"具体原因"}。仅在确认为冲突/重复/崩溃元凶时使用；会重命名为 .jar.disabled，可逆。',
    '3. enable_mod：{"type":"enable_mod","fileName":"必须是 disabledFiles 中的完整文件名（含 .disabled 或 .old）","reasonZh":"具体原因"}。缺失依赖已被禁用时优先恢复。',
    '4. options：{"type":"options","key":"renderDistance|simulationDistance|particles|graphicsMode|entityShadows|biomeBlendRadius|maxFps","value":"值","reasonZh":"具体原因"}',
    '5. edit_text：{"type":"edit_text","path":"config/... 或 defaultconfigs/...","search":"原文中必须唯一出现的旧文本","replace":"新文本","reasonZh":"具体原因"}。用于修复文本配置文件；不要修改 JAR，也不要用它修改 options.txt（options 请用第 4 项）。',
    '6. 回滚：只在证据明确指向最近更新、且回滚是最优解时设置 "rollbackSnapshotId"，此时 actions 必须为空数组。',
    '若某些问题无法由你直接修复（例如需要安装指定 Java、更新显卡驱动），写入 manualStepsZh，不要伪造动作。',
    '只输出严格 JSON（不要 Markdown 代码块），结构：',
    '{"diagnosisZh":"面向用户的根因诊断，2–4 句","diagnosisEn":"the same diagnosis in concise English","strategyZh":"修复策略，1–2 句","strategyEn":"the same strategy in concise English","confidence":0.0到1.0,"actions":[],"rollbackSnapshotId":null,"manualStepsZh":[]}',
    '不要只复述规则诊断；必须结合你读到的日志上下文独立判断，并给出真正能执行的方案。',
  ].join('\n');
}

function compactInstalledMods(profile) {
  return profile.installedMods.slice(0, MAX_INSTALLED_MODS).map((mod) => ({
    fileName: mod.fileName,
    modId: mod.modIds?.[0] ?? null,
    modIds: (mod.modIds ?? []).slice(0, 4),
    name: mod.title ?? null,
    projectSlug: mod.projectSlug ?? null,
  }));
}

function buildRepairUserPrompt(target, profile, evidence, extraPrompt) {
  return JSON.stringify({
    target: {
      minecraftVersion: target.minecraftVersion,
      loader: target.loader,
      versionId: target.versionId,
    },
    userRequest: safeText(extraPrompt, 600) || '请结合全部证据诊断并修复当前实例的崩溃或兼容性问题。',
    installedFiles: compactInstalledMods(profile),
    disabledFiles: profile.disabledModFiles.map((file) => file.name),
    conflicts: (profile.conflicts ?? []).slice(0, 30),
    missingDependencies: (profile.missingDependencies ?? []).slice(0, 20).map((dep) => ({
      modId: dep.modId,
      slug: dep.slug,
      requiredBy: dep.requiredBy,
      requiredRange: dep.requiredRange,
    })),
    options: Object.fromEntries([...profile.optionsMap.entries()].filter(([key]) => (
      ['renderDistance', 'simulationDistance', 'particles', 'graphicsMode', 'entityShadows', 'biomeBlendRadius', 'maxFps', 'lang'].includes(key)
    ))),
    healthScore: profile.summary.healthScore,
    diagnostics: profile.summary.diagnostics,
    ruleFindings: evidence.ruleFindings,
    suspectedMods: evidence.suspectedMods,
    crashTexts: evidence.crashTexts,
    availableSnapshots: evidence.snapshots,
  });
}

function normalizeEditPath(raw) {
  const normalized = String(raw ?? '').trim().replace(/\\/gu, '/').replace(/^\.\//u, '');
  if (!normalized || normalized.includes('\0') || normalized.startsWith('/') || /^[a-zA-Z]:/u.test(normalized)) return null;
  const parts = normalized.split('/');
  if (parts.some((part) => !part || part === '.' || part === '..')) return null;
  if (parts[0] !== 'config' && parts[0] !== 'defaultconfigs') return null;
  return normalized;
}

async function assertNoSymlinkChain(installRoot, absPath) {
  let current = installRoot;
  const rel = relative(installRoot, absPath);
  for (const part of rel.split(sep)) {
    current = join(current, part);
    const info = await lstat(current).catch(() => null);
    if (!info) break;
    if (info.isSymbolicLink()) {
      throw new PclBoxError('UNSAFE_PATH', `拒绝通过符号链接读写配置：${part}`, { status: 400 });
    }
  }
}

async function validateEditAction(target, action) {
  const relPath = normalizeEditPath(action.path);
  if (!relPath) return { ok: false, error: '配置文件路径不在允许范围（仅 config/、defaultconfigs/）' };
  const search = typeof action.search === 'string' ? action.search : '';
  const replace = typeof action.replace === 'string' ? action.replace : '';
  if (!search) return { ok: false, error: 'edit_text 缺少 search 原文' };
  if (search.length > 8000 || replace.length > 12000) return { ok: false, error: '单次文本修改过大' };
  const absPath = resolve(target.installRoot, relPath);
  try {
    assertPathInside(target.installRoot, absPath, '实例目录');
    await assertNoSymlinkChain(target.installRoot, absPath);
    const info = await lstat(absPath).catch(() => null);
    if (!info || !info.isFile() || info.size > MAX_CONFIG_BYTES) {
      return { ok: false, error: '目标文件不存在、不是普通文件或超过 1 MiB' };
    }
    const text = await readFile(absPath, 'utf8');
    const first = text.indexOf(search);
    if (first < 0) return { ok: false, error: 'search 原文未在文件中找到' };
    if (text.indexOf(search, first + search.length) >= 0) return { ok: false, error: 'search 原文出现多次，无法安全确定替换位置' };
    return { ok: true, relPath, absPath, search, replace, bytes: info.size };
  } catch (error) {
    return { ok: false, error: asPclBoxError(error).message };
  }
}

async function pickRepairInstall(ctx, target, profile, candidate) {
  const kind = ['mod', 'shader', 'resourcepack'].includes(candidate.kind) ? candidate.kind : 'mod';
  const query = safeText(candidate.query ?? candidate.slug ?? candidate.name, 90);
  if (query.length < 2) return { ok: false, error: '安装候选缺少 query/slug' };
  const slugInput = safeText(candidate.slug, 80).toLowerCase();
  const installed = (projectId, slug) => {
    if (projectId && profile.installedIds?.has(String(projectId))) return true;
    const token = String(slug ?? '').toLowerCase().replace(/[^a-z0-9]/gu, '');
    return Boolean(token && [...(profile.installedSlugs ?? [])].some((installedToken) => installedToken && (installedToken === token || (token.length >= 4 && installedToken.includes(token)))));
  };
  const resolveProject = async (project) => {
    if (!project || installed(project.id, project.slug)) return null;
    const versions = await ctx.catalog.getProjectVersions(project.id, buildVersionFilters(kind, target), ctx.lifecycleSignal);
    const latest = pickLatestCompatible(versions, target, kind, {
      allowBeta: ctx.settings.allowBetaVersions,
      preferBeta: ctx.settings.allowBetaVersions,
    });
    const file = latest ? primaryFile(latest) : null;
    if (!latest || !file?.filename) return null;
    return {
      kind,
      projectId: project.id,
      slug: project.slug ?? project.id,
      title: project.title ?? project.slug ?? project.id,
      versionId: latest.id,
      versionNumber: latest.version_number ?? latest.name ?? null,
      fileName: file.filename,
      reasonZh: safeText(candidate.reasonZh, 260),
      reasonEn: 'AI crash-repair recommendation.',
    };
  };
  if (slugInput) {
    try {
      const project = await ctx.catalog.getProject(slugInput, ctx.lifecycleSignal);
      const picked = await resolveProject(project);
      if (picked) return { ok: true, item: picked };
    } catch {
      // Fall through to live search.
    }
  }
  if (typeof ctx.catalog.search === 'function') {
    try {
      const result = await ctx.catalog.search({
        kind,
        query,
        target,
        offset: 0,
        limit: 5,
        sort: 'relevance',
      }, ctx.lifecycleSignal);
      for (const hit of result?.hits ?? []) {
        const projectId = hit.project_id ?? hit.id;
        if (!projectId || installed(projectId, hit.slug ?? projectId)) continue;
        try {
          const project = await ctx.catalog.getProject(projectId, ctx.lifecycleSignal);
          const picked = await resolveProject(project);
          if (picked) return { ok: true, item: picked };
        } catch {
          // Try next search hit.
        }
      }
    } catch {
      // No candidate from catalog.
    }
  }
  return { ok: false, error: `没有找到兼容当前 ${target.minecraftVersion}/${target.loader} 的“${query}”` };
}

function actionLabelZh(action) {
  if (action.type === 'install') return `安装 ${action.title ?? action.query ?? action.slug}`;
  if (action.type === 'disable_mod') return `禁用 ${action.fileName}`;
  if (action.type === 'enable_mod') return `重新启用 ${action.fileName}`;
  if (action.type === 'options') return `设置 ${action.key} = ${action.value}`;
  if (action.type === 'edit_text') return `修改 ${action.path}`;
  return action.type;
}

/** Builds a token-estimated AI repair plan without changing any files. */
export async function previewAiRepair(ctx, options = {}) {
  await ctx.init();
  const target = await ctx.resolveTargetFull();
  ctx.requireValidTarget(target);
  if (!ctx.isAiAvailable() || !ctx.ai?.complete) {
    throw new PclBoxError('AI_UNAVAILABLE', '当前 DSH 没有可用的默认模型。AI 修复必须由模型实际参与，请先配置模型后重试。', { status: 503 });
  }
  const profile = await analyzeInstanceProfile(ctx, target);
  const evidence = await collectRepairEvidence(target, profile, options.snapshots);
  const systemPrompt = repairSystemPrompt();
  const userPrompt = buildRepairUserPrompt(target, profile, evidence, options.prompt);
  const tokenEstimate = estimateAiUsage({
    useAi: true,
    aiAvailable: true,
    systemPrompt,
    userPrompt,
    expectedOutputTokens: 1300,
    label: 'ai-crash-repair',
  });

  let rawReply;
  try {
    rawReply = await ctx.ai.complete({
      system: systemPrompt,
      prompt: userPrompt,
      signal: options.signal ?? ctx.lifecycleSignal,
      maxTokens: 8192,
    });
  } catch (error) {
    throw new PclBoxError('AI_REPAIR_FAILED', `AI 修复规划失败：${asPclBoxError(error).message}`, { status: 502, details: { cause: asPclBoxError(error).code } });
  }
  const parsed = extractJsonObject(rawReply);
  if (!parsed || typeof parsed !== 'object') {
    throw new PclBoxError('AI_REPAIR_INVALID', 'AI 没有返回可解析的修复 JSON，请重试。', { status: 502 });
  }

  const rejected = [];
  const actions = [];
  const rawActions = Array.isArray(parsed.actions) ? parsed.actions : [];
  for (const raw of rawActions.slice(0, 12)) {
    if (!raw || typeof raw !== 'object' || typeof raw.type !== 'string') continue;
    const reasonZh = safeText(raw.reasonZh, 360);
    const reasonEn = safeText(raw.reasonEn, 360) || 'AI-selected repair action.';
    if (raw.type === 'install') {
      const picked = await pickRepairInstall(ctx, target, profile, raw);
      if (picked.ok) actions.push({ type: 'install', ...picked.item, reasonEn, labelZh: actionLabelZh({ type: 'install', ...picked.item }) });
      else rejected.push(safeText(picked.error, 240));
    } else if (raw.type === 'disable_mod') {
      const fileName = typeof raw.fileName === 'string' ? raw.fileName.trim() : '';
      const match = profile.installedMods.find((mod) => mod.fileName === fileName);
      if (match) actions.push({ type: 'disable_mod', fileName, reasonZh, reasonEn, labelZh: actionLabelZh({ type: 'disable_mod', fileName }) });
      else rejected.push(`不允许禁用未安装或不存在的文件：${fileName || '(空)'}`);
    } else if (raw.type === 'enable_mod') {
      const fileName = typeof raw.fileName === 'string' ? raw.fileName.trim() : '';
      if ((profile.disabledModFiles ?? []).some((file) => file.name === fileName)) {
        actions.push({ type: 'enable_mod', fileName, reasonZh, reasonEn, labelZh: actionLabelZh({ type: 'enable_mod', fileName }) });
      } else {
        rejected.push(`不允许启用未处于禁用状态的未知文件：${fileName || '(空)'}`);
      }
    } else if (raw.type === 'options') {
      const value = sanitizeOptionTweak(raw.key, raw.value);
      if (value !== null) {
        actions.push({ type: 'options', key: String(raw.key), value, reasonZh, reasonEn, labelZh: actionLabelZh({ type: 'options', key: String(raw.key), value }) });
      } else {
        rejected.push(`不安全的 options 参数：${safeText(raw.key, 80)}`);
      }
    } else if (raw.type === 'edit_text') {
      const check = await validateEditAction(target, raw);
      if (check.ok) {
        actions.push({
          type: 'edit_text',
          path: check.relPath,
          search: check.search,
          replace: check.replace,
          reasonZh,
          reasonEn,
          labelZh: actionLabelZh({ type: 'edit_text', path: check.relPath }),
        });
      } else {
        rejected.push(`配置文件修改被拒绝（${check.error}）`);
      }
    } else {
      rejected.push(`未知动作类型：${safeText(raw.type, 60)}`);
    }
  }

  let rollbackSnapshotId = typeof parsed.rollbackSnapshotId === 'string' ? parsed.rollbackSnapshotId.trim() : null;
  if (rollbackSnapshotId && !(evidence.snapshots ?? []).some((snapshot) => snapshot.id === rollbackSnapshotId)) {
    rejected.push(`未知快照，已忽略：${safeText(rollbackSnapshotId, 100)}`);
    rollbackSnapshotId = null;
  }
  if (rollbackSnapshotId && actions.length > 0) {
    rejected.push('AI 同时给出回滚与其他动作；已忽略回滚，只保留可逆动作。');
    rollbackSnapshotId = null;
  }

  const manualSteps = stringList(parsed.manualStepsZh, 8, 800);
  const actionsWithIds = actions.map((action) => ({ ...action, id: `${action.type}-${actions.indexOf(action) + 1}` }));
  const plan = {
    generatedAt: isoNow(),
    target: {
      gameDir: target.gameDir,
      installRoot: target.installRoot,
      versionId: target.versionId,
      minecraftVersion: target.minecraftVersion,
      loader: target.loader,
    },
    diagnosisZh: safeText(parsed.diagnosisZh, 1400),
    diagnosisEn: safeText(parsed.diagnosisEn, 1400) || safeText(parsed.diagnosisZh, 1400),
    strategyZh: safeText(parsed.strategyZh, 700),
    strategyEn: safeText(parsed.strategyEn, 700) || safeText(parsed.strategyZh, 700),
    confidence: Math.max(0, Math.min(1, Number(parsed.confidence) || 0)),
    actions: actionsWithIds,
    rollbackSnapshotId,
    manualSteps,
    rejected,
    evidence: {
      crashFiles: evidence.crashTexts.map((item) => ({ path: item.path, bytes: item.bytes, truncated: item.truncated })),
      ruleFindings: evidence.ruleFindings.length,
      suspectedMods: evidence.suspectedMods,
      snapshotsConsidered: evidence.snapshots.length,
    },
    tokenEstimate,
    aiUsed: true,
    canApply: actionsWithIds.length > 0 || Boolean(rollbackSnapshotId),
  };
  return plan;
}

function assertPlanTarget(plan, target) {
  const planTarget = plan?.target ?? {};
  if (resolve(planTarget.installRoot ?? '') !== resolve(target.installRoot)
    || resolve(planTarget.gameDir ?? '') !== resolve(target.gameDir)
    || planTarget.versionId !== target.versionId) {
    throw new PclBoxError('PLAN_TARGET_CHANGED', '当前实例或游戏目录已变化，请重新让 AI 生成修复方案。', { status: 409 });
  }
}

/** Applies a confirmed AI repair plan with a snapshot and best-effort rollback. */
export async function applyAiRepairPlan(ctx, plan, job) {
  await ctx.init();
  const target = await ctx.resolveTargetFull();
  ctx.requireValidTarget(target);
  assertPlanTarget(plan, target);

  if (plan.rollbackSnapshotId) {
    job.report({ phaseKey: 'restoring', current: 0, total: 1, item: '回滚快照', message: 'AI 修复选择回滚到指定快照，正在创建安全快照并恢复文件' });
    const result = await ctx.autoRollbackUpdate(target, { id: plan.rollbackSnapshotId }, job);
    if (!result?.rolledBack) {
      throw new PclBoxError('ROLLBACK_FAILED', result?.rollbackError?.message ?? 'AI 修复回滚失败。', { status: 500 });
    }
    job.report({ phaseKey: 'done', message: 'AI 修复已通过快照回滚完成，请重新启动游戏验证' });
    return { kind: 'ai_repair', rolledBack: true, snapshotId: plan.rollbackSnapshotId, ...result };
  }

  const actions = Array.isArray(plan.actions) ? plan.actions : [];
  if (actions.length === 0) {
    throw new PclBoxError('NOTHING_TO_REPAIR', 'AI 没有给出可执行的修复动作，请查看手动步骤或重新规划。', { status: 400 });
  }
  const bucket = ctx.getBucket(target.gameDir, true);
  job.report({ phaseKey: 'snapshot', current: 0, total: 1, item: 'AI 修复前快照', message: '正在创建 AI 修复前的安全快照' });
  const snapshot = await ctx.createSnapshot(target, bucket, {
    reason: 'update',
    label: `AI 修复前（${safeText(plan.diagnosisZh, 60)}）`,
  });
  const modsDir = join(target.installRoot, KIND_META.mod.dir);
  const disabled = [];
  const enabled = [];
  const installed = [];
  const configUpdated = [];
  const filesEdited = [];
  const failures = [];
  const optionsPath = resolve(target.installRoot, 'options.txt');
  let optionsText = null;
  let optionsChanged = false;
  let processed = 0;
  job.report({ phaseKey: 'applying', current: 0, total: actions.length, message: `正在执行 AI 修复（0/${actions.length}）` });
  try {
    for (const action of actions) {
      processed += 1;
      job.report({
        phaseKey: 'applying',
        current: processed,
        total: actions.length,
        item: action.labelZh ?? action.type,
        message: `正在执行 AI 修复 ${processed}/${actions.length}：${action.labelZh ?? action.type}`,
      });
      if (action.type === 'disable_mod') {
        const fileName = String(action.fileName ?? '');
        if (fileName.includes('/') || fileName.includes('\\') || fileName.includes('..')) throw new PclBoxError('UNSAFE_PATH', `非法的模组文件名：${fileName}`);
        const sourcePath = resolve(modsDir, fileName);
        assertPathInside(modsDir, sourcePath, '模组目录');
        if (!(await pathExists(sourcePath))) continue;
        const info = await lstat(sourcePath);
        if (info.isSymbolicLink() || !info.isFile()) throw new PclBoxError('UNSAFE_PATH', `拒绝操作符号链接：${fileName}`);
        const targetPath = `${sourcePath}.disabled`;
        assertPathInside(modsDir, targetPath, '模组目录');
        if (await pathExists(targetPath)) {
          const dstInfo = await lstat(targetPath);
          if (dstInfo.isSymbolicLink()) throw new PclBoxError('UNSAFE_PATH', `拒绝覆盖符号链接：${fileName}`);
          await rm(targetPath, { force: true });
        }
        await rename(sourcePath, targetPath);
        disabled.push({ fileName, disabledName: `${fileName}.disabled` });
      } else if (action.type === 'enable_mod') {
        const fileName = String(action.fileName ?? '');
        if (fileName.includes('/') || fileName.includes('\\') || fileName.includes('..') || !isPclDisabledModName(fileName)) {
          throw new PclBoxError('UNSAFE_PATH', `非法的已禁用模组文件名：${fileName}`);
        }
        const sourcePath = resolve(modsDir, fileName);
        assertPathInside(modsDir, sourcePath, '模组目录');
        if (!(await pathExists(sourcePath))) continue;
        const info = await lstat(sourcePath);
        if (info.isSymbolicLink() || !info.isFile()) throw new PclBoxError('UNSAFE_PATH', `拒绝操作符号链接：${fileName}`);
        const restoredName = restorePclDisabledModName(fileName);
        const targetPath = resolve(modsDir, restoredName);
        assertPathInside(modsDir, targetPath, '模组目录');
        if (await pathExists(targetPath)) {
          const dstInfo = await lstat(targetPath);
          if (dstInfo.isSymbolicLink()) throw new PclBoxError('UNSAFE_PATH', `拒绝覆盖符号链接：${fileName}`);
          await rm(targetPath, { force: true });
        }
        await rename(sourcePath, targetPath);
        enabled.push({ fileName, restoredName });
      } else if (action.type === 'install') {
        try {
          const installPlan = await ctx.planInstall({ projectId: action.projectId, versionId: action.versionId, kind: action.kind ?? 'mod' });
          const result = await ctx.installPlan(installPlan, job);
          installed.push(...(result.installed ?? []));
        } catch (error) {
          failures.push({ title: action.title ?? action.query ?? action.projectId, code: asPclBoxError(error).code, message: asPclBoxError(error).message });
        }
      } else if (action.type === 'options') {
        const sanitized = sanitizeOptionTweak(action.key, action.value);
        if (sanitized === null) continue;
        if (optionsText === null) {
          await assertNotSymlink(optionsPath, 'options.txt');
          optionsText = (await pathExists(optionsPath)) ? await readFile(optionsPath, 'utf8') : '';
        }
        optionsText = applyOptionsTxtUpdates(optionsText, { [action.key]: sanitized });
        configUpdated.push({ key: action.key, value: sanitized });
        optionsChanged = true;
      } else if (action.type === 'edit_text') {
        const check = await validateEditAction(target, action);
        if (!check.ok) throw new PclBoxError('AI_REPAIR_INVALID_EDIT', `AI 配置文件修改失效：${check.error}`);
        const information = await lstat(check.absPath);
        if (information.isSymbolicLink() || !information.isFile()) throw new PclBoxError('UNSAFE_PATH', `拒绝编辑符号链接：${check.relPath}`);
        const content = await readFile(check.absPath, 'utf8');
        const at = content.indexOf(check.search);
        if (at < 0 || content.indexOf(check.search, at + check.search.length) >= 0) {
          throw new PclBoxError('AI_REPAIR_INVALID_EDIT', `配置文件内容已变化：${check.relPath}`);
        }
        const updated = `${content.slice(0, at)}${check.replace}${content.slice(at + check.search.length)}`;
        await atomicWriteTextSafe(target.installRoot, check.absPath, updated, check.relPath);
        filesEdited.push({ path: check.relPath, reasonZh: action.reasonZh });
      }
    }
    if (optionsChanged) {
      await atomicWriteTextSafe(target.installRoot, optionsPath, optionsText, 'options.txt');
    }
    await ctx.invalidateUpdateCheck();
    job.report({
      phaseKey: 'done',
      message: failures.length > 0
        ? `AI 修复已执行 ${processed} 项，但有 ${failures.length} 项安装失败；已应用的内容可用快照回退`
        : `AI 修复已执行 ${processed} 项，修改前快照已保存；请重新启动游戏并复检`,
    });
    return {
      kind: 'ai_repair',
      rolledBack: false,
      snapshot,
      installed,
      disabled,
      enabled,
      configUpdated,
      filesEdited,
      failures,
      actionsApplied: processed,
    };
  } catch (error) {
    for (const item of disabled) {
      const from = resolve(modsDir, item.disabledName);
      const to = resolve(modsDir, item.fileName);
      if ((await pathExists(from)) && !(await pathExists(to))) await rename(from, to).catch(() => {});
    }
    for (const item of enabled) {
      const from = resolve(modsDir, item.restoredName);
      const to = resolve(modsDir, item.fileName);
      if ((await pathExists(from)) && !(await pathExists(to))) await rename(from, to).catch(() => {});
    }
    await ctx.autoRollbackUpdate(target, snapshot, job);
    throw error;
  }
}
