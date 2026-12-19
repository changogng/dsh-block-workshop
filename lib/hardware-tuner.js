/** Hardware-aware performance tuning domain: opt-in local hardware probe, mod/config recommendations, and snapshot-backed apply. */

import { execFile } from 'node:child_process';
import { lstat, readFile, rename, writeFile } from 'node:fs/promises';
import { cpus, totalmem } from 'node:os';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { KIND_META } from './constants.js';
import { PclBoxError, asPclBoxError } from './errors.js';
import { assertPathInside, entryBelongsToTarget, pathExists } from './fs-utils.js';
import { listRegularFiles } from './minecraft.js';
import { buildVersionFilters, pickLatestCompatible, primaryFile } from './modrinth.js';
import { estimateAiUsage } from './ai.js';

const execFileAsync = promisify(execFile);

export const PERFORMANCE_TIERS = Object.freeze({
  eco: {
    id: 'eco',
    renderDistance: 8,
    simulationDistance: 6,
    particles: 1, // Decreased
    shaderRecommended: false,
  },
  balanced: {
    id: 'balanced',
    renderDistance: 12,
    simulationDistance: 8,
    particles: 0, // All
    shaderRecommended: false,
  },
  high: {
    id: 'high',
    renderDistance: 16,
    simulationDistance: 10,
    particles: 0,
    shaderRecommended: true,
  },
  ultra: {
    id: 'ultra',
    renderDistance: 20,
    simulationDistance: 12,
    particles: 0,
    shaderRecommended: true,
  },
});

const TIER_IDS = new Set(Object.keys(PERFORMANCE_TIERS));

/** Curated optimization stacks keyed by loader family. */
const OPTIMIZER_STACKS = Object.freeze({
  fabric: [
    { slug: 'sodium', aliases: ['sodium', 'embeddium', 'rubidium'], role: 'renderer', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '现代渲染引擎，显著提升帧率与帧生成稳定性。', reasonEn: 'Modern rendering engine for major FPS and frame-time gains.' },
    { slug: 'lithium', aliases: ['lithium', 'radium', 'canary'], role: 'logic', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '优化服务端与本地世界逻辑计算，不改变原版机制。', reasonEn: 'Optimizes game physics and AI ticks without changing vanilla mechanics.' },
    { slug: 'ferrite-core', aliases: ['ferritecore', 'ferrite-core'], role: 'memory', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '显著降低模组实例内存占用，减少 GC 卡顿。', reasonEn: 'Reduces memory usage and GC stutter in modded instances.' },
    { slug: 'entityculling', aliases: ['entityculling', 'entity-culling'], role: 'culling', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '跳过视野遮挡后的实体与方块实体渲染。', reasonEn: 'Skips rendering hidden entities and block entities behind walls.' },
    { slug: 'immediatelyfast', aliases: ['immediatelyfast'], role: 'batching', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '加速 HUD、告示牌、地图与粒子等即时模式渲染。', reasonEn: 'Speeds up HUD, signs, maps, and immediate-mode rendering.' },
    { slug: 'iris', aliases: ['iris', 'oculus', 'optifine'], role: 'shaders', tiers: ['high', 'ultra'], reasonZh: '与 Sodium 协同支持现代光影包，适合高配/旗舰档位。', reasonEn: 'Modern shader loader designed to pair cleanly with Sodium.' },
  ],
  forge: [
    { slug: 'embeddium', aliases: ['embeddium', 'rubidium', 'sodium'], role: 'renderer', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: 'Forge/NeoForge 主流现代渲染优化引擎，兼容大量模组。', reasonEn: 'Modern Forge/NeoForge rendering engine with broad mod compatibility.' },
    { slug: 'ferrite-core', aliases: ['ferritecore', 'ferrite-core'], role: 'memory', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '大幅降低内存占用与加载峰值。', reasonEn: 'Reduces RAM usage and model memory footprint.' },
    { slug: 'modernfix', aliases: ['modernfix'], role: 'memory-boot', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '加快启动速度并修复多处原版与模组性能瓶颈。', reasonEn: 'Speeds up launch times and fixes common vanilla/modded bottlenecks.' },
    { slug: 'entityculling', aliases: ['entityculling', 'entity-culling'], role: 'culling', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '异步遮挡剔除不可见实体，改善复杂基地帧率。', reasonEn: 'Asynchronously culls hidden entities to improve base FPS.' },
    { slug: 'immediatelyfast', aliases: ['immediatelyfast'], role: 'batching', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '优化即时渲染管线与界面绘制开销。', reasonEn: 'Optimizes immediate-mode rendering and UI draw overhead.' },
    { slug: 'oculus', aliases: ['oculus', 'iris', 'optifine'], role: 'shaders', tiers: ['high', 'ultra'], reasonZh: '搭配 Embeddium 加载光影包，适合高配/旗舰档位。', reasonEn: 'Shader loader paired with Embeddium for high/ultra tiers.' },
  ],
});

function normalizeNameToken(value) {
  return String(value ?? '').toLowerCase().replace(/[^a-z0-9]/gu, '');
}

function classifyHardware({ cpuCores, ramGb, gpuName, vramGb }) {
  const gpuLower = String(gpuName ?? '').toLowerCase();
  const isIntegrated = /intel.*(uhd|hd graphics|iris xe|graphics)|radeon\(tm\) graphics|vega [368]|apple m[1234]?(?!\s*(pro|max|ultra))|microsoft basic/iu.test(gpuLower);
  const isHighEndGpu = /(rtx\s*(30[789]0|40[6789]0|50[6789]0)|rx\s*(6[89]00|7[789]00|90[78]0)|apple m[234]\s*(pro|max|ultra))/iu.test(gpuLower);
  const isMidGpu = /(rtx\s*(20[678]0|30[56]0|4050)|gtx\s*(16[56]0|10[78]0)|rx\s*(6[67]00|7600)|arc\s*a7)/iu.test(gpuLower);

  if ((ramGb >= 30 && cpuCores >= 12 && (vramGb >= 10 || isHighEndGpu))) {
    return { tier: 'ultra', reasonZh: '检测到高规格独立显卡与充足内存，可开启高视距与光影档位。', reasonEn: 'High-end GPU and ample RAM detected; suitable for high render distance and shaders.' };
  }
  if ((ramGb >= 15 && cpuCores >= 8 && (vramGb >= 6 || isHighEndGpu || isMidGpu))) {
    return { tier: 'high', reasonZh: '检测到中高端硬件配置，适合开启完整优化组合与轻量/中等光影。', reasonEn: 'Strong mid-to-high hardware detected; ready for full optimization stack and shaders.' };
  }
  if (ramGb <= 8 || cpuCores <= 4 || (isIntegrated && vramGb > 0 && vramGb < 2)) {
    return { tier: 'eco', reasonZh: '内存或核心数偏紧张，建议优先轻量优化并控制视距以稳定帧率。', reasonEn: 'Limited RAM or CPU cores detected; prioritizing lightweight FPS stability.' };
  }
  return { tier: 'balanced', reasonZh: '硬件处于均衡主流区间，建议开启核心性能优化并保持均衡视距。', reasonEn: 'Balanced mainstream hardware detected; core optimizations and moderate view distance recommended.' };
}

async function probeLocalGpu() {
  const platform = process.platform;
  try {
    if (platform === 'win32') {
      const { stdout } = await execFileAsync(
        'powershell.exe',
        ['-NoProfile', '-Command', 'Get-CimInstance Win32_VideoController | Select-Object Name,AdapterRAM | ConvertTo-Json -Compress'],
        { timeout: 3000, windowsHide: true },
      );
      const parsed = JSON.parse(stdout.trim() || '[]');
      const list = Array.isArray(parsed) ? parsed : [parsed];
      const best = list
        .filter((item) => item?.Name)
        .sort((a, b) => (Number(b.AdapterRAM) || 0) - (Number(a.AdapterRAM) || 0))[0];
      if (best) {
        const rawBytes = Number(best.AdapterRAM) || 0;
        const vramGb = rawBytes > 0 ? Math.round((rawBytes / (1024 ** 3)) * 10) / 10 : null;
        return { gpuName: String(best.Name).trim(), vramGb };
      }
    } else if (platform === 'darwin') {
      const { stdout } = await execFileAsync('system_profiler', ['SPDisplaysDataType', '-json'], { timeout: 3000 });
      const parsed = JSON.parse(stdout || '{}');
      const displays = parsed?.SPDisplaysDataType ?? [];
      const first = displays[0];
      if (first) {
        const gpuName = String(first.sppci_model ?? first._name ?? 'Apple GPU').trim();
        const vramStr = String(first.spdisplays_vram ?? first.spdisplays_vram_shared ?? '');
        const match = vramStr.match(/(\d+(?:\.\d+)?)\s*(GB|MB)/iu);
        let vramGb = null;
        if (match) vramGb = match[2].toUpperCase() === 'GB' ? Number(match[1]) : Math.round((Number(match[1]) / 1024) * 10) / 10;
        return { gpuName, vramGb };
      }
    } else {
      const { stdout } = await execFileAsync('lspci', [], { timeout: 2500 });
      const line = stdout.split(/\r?\n/u).find((row) => /VGA compatible controller|3D controller/iu.test(row));
      if (line) {
        const gpuName = line.replace(/^.*?:\s*/u, '').trim();
        return { gpuName, vramGb: null };
      }
    }
  } catch {
    // GPU probe is best-effort and never blocks hardware tier estimation.
  }
  return { gpuName: null, vramGb: null };
}

/** Opt-in local hardware probe (never called automatically without user trigger). */
export async function detectHardwareProfile({ probeImpl } = {}) {
  if (typeof probeImpl === 'function') {
    const custom = await probeImpl();
    const cpuCores = Math.max(1, Number(custom?.cpuCores) || 4);
    const ramGb = Math.max(1, Number(custom?.ramGb) || 8);
    const gpuName = custom?.gpuName ? String(custom.gpuName) : null;
    const vramGb = Number.isFinite(Number(custom?.vramGb)) ? Number(custom.vramGb) : null;
    const classified = classifyHardware({ cpuCores, ramGb, gpuName, vramGb });
    return {
      platform: custom?.platform ?? process.platform,
      cpuModel: custom?.cpuModel ?? 'Detected CPU',
      cpuCores,
      ramGb,
      gpuName,
      vramGb,
      recommendedTier: classified.tier,
      reasonZh: classified.reasonZh,
      reasonEn: classified.reasonEn,
      localOnly: true,
    };
  }
  const cpuList = cpus();
  const cpuCores = Math.max(1, cpuList.length || 4);
  const cpuModel = cpuList[0]?.model?.trim() || 'Unknown CPU';
  const ramGb = Math.max(1, Math.round((totalmem() / (1024 ** 3)) * 10) / 10);
  const { gpuName, vramGb } = await probeLocalGpu();
  const classified = classifyHardware({ cpuCores, ramGb, gpuName, vramGb });
  return {
    platform: process.platform,
    cpuModel,
    cpuCores,
    ramGb,
    gpuName,
    vramGb,
    recommendedTier: classified.tier,
    reasonZh: classified.reasonZh,
    reasonEn: classified.reasonEn,
    localOnly: true,
  };
}

function parseOptionsTxt(content) {
  const map = new Map();
  for (const rawLine of String(content ?? '').split(/\r?\n/u)) {
    const idx = rawLine.indexOf(':');
    if (idx <= 0) continue;
    const key = rawLine.slice(0, idx).trim();
    const value = rawLine.slice(idx + 1).trim();
    if (key) map.set(key, value);
  }
  return map;
}

function applyOptionsTxtUpdates(content, updates) {
  const lines = String(content ?? '').length > 0 ? String(content).split(/\r?\n/u) : [];
  const remaining = new Map(Object.entries(updates).map(([k, v]) => [k, String(v)]));
  const out = lines.map((line) => {
    const idx = line.indexOf(':');
    if (idx <= 0) return line;
    const key = line.slice(0, idx).trim();
    if (remaining.has(key)) {
      const nextVal = remaining.get(key);
      remaining.delete(key);
      return `${key}:${nextVal}`;
    }
    return line;
  });
  for (const [key, value] of remaining.entries()) {
    out.push(`${key}:${value}`);
  }
  return `${out.filter((line, i) => i < out.length - 1 || line.length > 0).join('\n')}\n`;
}

/** Builds a reviewable smart performance tuning plan with transparent token estimation. */
export async function previewPerformanceTuning(ctx, options = {}) {
  await ctx.init();
  const target = await ctx.resolveTargetFull();
  ctx.requireValidTarget(target);

  const hardware = options.detectHardware ? await detectHardwareProfile({ probeImpl: options.probeImpl }) : null;
  const requestedTier = TIER_IDS.has(options.tier) ? options.tier : (hardware?.recommendedTier ?? 'balanced');
  const tierSpec = PERFORMANCE_TIERS[requestedTier];

  const bucket = ctx.getBucket(target.gameDir, false);
  const trackedEntries = (bucket?.entries ?? []).filter((entry) => entryBelongsToTarget(entry, target));
  const modsDir = join(target.installRoot, KIND_META.mod.dir);
  const diskModFiles = (await listRegularFiles(modsDir)).filter((file) => file.name.toLowerCase().endsWith('.jar'));

  const installedTokens = new Set();
  for (const entry of trackedEntries) {
    if (entry.kind !== 'mod') continue;
    installedTokens.add(normalizeNameToken(entry.projectSlug));
    installedTokens.add(normalizeNameToken(entry.title));
    installedTokens.add(normalizeNameToken(entry.fileName));
  }
  for (const file of diskModFiles) {
    installedTokens.add(normalizeNameToken(file.name));
  }

  const hasInstalledAlias = (aliases) => {
    for (const token of installedTokens) {
      if (!token) continue;
      for (const alias of aliases) {
        const clean = normalizeNameToken(alias);
        if (clean && token.includes(clean)) return true;
      }
    }
    return false;
  };

  const loaderFamily = (target.loader === 'forge' || target.loader === 'neoforge')
    ? 'forge'
    : (target.loader === 'fabric' || target.loader === 'quilt')
      ? 'fabric'
      : null;

  const stack = loaderFamily ? OPTIMIZER_STACKS[loaderFamily] : [];
  const missingSpecs = stack.filter((item) => item.tiers.includes(requestedTier) && !hasInstalledAlias(item.aliases));

  // Resolve compatible candidate versions concurrently against Modrinth/Catalog
  const filters = buildVersionFilters('mod', target);
  const resolvedOutcomes = await ctx.runPool(missingSpecs, 6, async (spec) => {
    const project = await ctx.catalog.getProject(spec.slug, options.signal);
    const versions = await ctx.catalog.getProjectVersions(project.id, filters, options.signal);
    const latest = pickLatestCompatible(versions, target, 'mod', {
      allowBeta: ctx.settings.allowBetaVersions,
      preferBeta: ctx.settings.allowBetaVersions,
    });
    if (!latest) return null;
    const pf = primaryFile(latest);
    return {
      projectId: project.id,
      slug: project.slug ?? spec.slug,
      title: project.title ?? spec.slug,
      description: project.description ?? '',
      iconUrl: project.icon_url ?? null,
      downloads: Number(project.downloads) || 0,
      fileSize: pf?.size ?? null,
      kind: 'mod',
      role: spec.role,
      versionId: latest.id,
      versionNumber: latest.version_number ?? latest.name,
      reasonZh: spec.reasonZh,
      reasonEn: spec.reasonEn,
      recommended: true,
    };
  });
  const addMods = resolvedOutcomes.filter((o) => o.ok && o.value).map((o) => o.value);

  // Detect conflicting/redundant mods on disk (e.g. OptiFine alongside Sodium/Embeddium)
  const disableMods = [];
  const willHaveModernRenderer = hasInstalledAlias(['sodium', 'embeddium', 'rubidium'])
    || addMods.some((item) => item.role === 'renderer');
  if (willHaveModernRenderer) {
    for (const file of diskModFiles) {
      if (/optifine|optifabric/iu.test(file.name)) {
        disableMods.push({
          fileName: file.name,
          reasonZh: '与 Sodium/Embeddium 渲染管线冲突，建议禁用（重命名为 .jar.disabled，可随时恢复）。',
          reasonEn: 'Conflicts with Sodium/Embeddium renderer; disabling (.jar.disabled) is reversible.',
          recommended: true,
        });
      }
    }
  }

  // Inspect options.txt for safe config tweaks
  const optionsPath = join(target.installRoot, 'options.txt');
  let optionsMap = new Map();
  let optionsExists = false;
  if (await pathExists(optionsPath)) {
    try {
      const raw = await readFile(optionsPath, 'utf8');
      optionsMap = parseOptionsTxt(raw);
      optionsExists = true;
    } catch {
      optionsExists = false;
    }
  }
  const configTweaks = [];
  const pushTweak = (key, recommendedValue, labelZh, labelEn) => {
    const currentValue = optionsMap.has(key) ? optionsMap.get(key) : null;
    if (currentValue !== String(recommendedValue)) {
      configTweaks.push({
        key,
        currentValue,
        recommendedValue: String(recommendedValue),
        labelZh,
        labelEn,
        recommended: true,
      });
    }
  };
  pushTweak('renderDistance', tierSpec.renderDistance, '渲染视距（区块）', 'Render Distance (chunks)');
  pushTweak('simulationDistance', tierSpec.simulationDistance, '模拟距离（区块）', 'Simulation Distance (chunks)');
  pushTweak('particles', tierSpec.particles, '粒子效果等级（0=全部 1=较少）', 'Particles (0=All, 1=Decreased)');

  // Transparent token estimation (0 tokens when useAi is false or AI is unavailable)
  const aiAvailable = ctx.isAiAvailable();
  const useAi = Boolean(options.useAi);
  const systemPrompt = '你是 Minecraft 性能调优专家。请用简短中文（不超过120字）解释当前硬件档位与模组调整方案的取舍。';
  const userPrompt = JSON.stringify({
    mc: target.minecraftVersion,
    loader: target.loader,
    tier: requestedTier,
    installedCount: diskModFiles.length,
    add: addMods.map((m) => m.title),
    disable: disableMods.map((m) => m.fileName),
    config: configTweaks.map((c) => `${c.key}:${c.currentValue ?? 'default'}->${c.recommendedValue}`),
  });
  const tokenEstimate = estimateAiUsage({
    useAi,
    aiAvailable,
    systemPrompt,
    userPrompt,
    expectedOutputTokens: 160,
    label: 'smart-tuning-summary',
  });

  let aiSummary = null;
  if (tokenEstimate.willUseAi && ctx.ai?.complete) {
    try {
      const reply = await ctx.ai.complete({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        maxTokens: 200,
        temperature: 0.2,
      });
      if (typeof reply === 'string' && reply.trim()) aiSummary = reply.trim().slice(0, 400);
    } catch {
      // Fall back silently to deterministic summary when model call fails.
    }
  }

  return {
    target: {
      minecraftVersion: target.minecraftVersion,
      loader: target.loader,
      versionId: target.versionId,
      installRoot: target.installRoot,
    },
    hardware,
    tier: requestedTier,
    installedModCount: diskModFiles.length,
    addMods,
    disableMods,
    configTweaks,
    optionsExists,
    aiSummary,
    tokenEstimate,
    canApply: addMods.length > 0 || disableMods.length > 0 || configTweaks.length > 0,
  };
}

/** Applies user-confirmed tuning actions inside a snapshot-protected job. */
export async function applyPerformanceTuning(ctx, input = {}, job) {
  const target = await ctx.resolveTargetFull();
  ctx.requireValidTarget(target);
  const bucket = ctx.getBucket(target.gameDir, true);

  const addItems = Array.isArray(input.addMods) ? input.addMods.filter((item) => item?.projectId) : [];
  const disableFiles = Array.isArray(input.disableFiles) ? input.disableFiles.filter((name) => typeof name === 'string' && name.trim()) : [];
  const configTweaks = Array.isArray(input.configTweaks) ? input.configTweaks.filter((item) => item?.key && item?.recommendedValue !== undefined) : [];

  if (addItems.length === 0 && disableFiles.length === 0 && configTweaks.length === 0) {
    throw new PclBoxError('NOTHING_TO_APPLY', '没有选中任何需要应用的调优项。', { status: 400 });
  }

  job.report({ phaseKey: 'snapshot', current: 0, total: 1, item: '智能调优前快照', message: '正在创建调优前安全快照' });
  const snapshot = await ctx.createSnapshot(target, bucket, {
    reason: 'update',
    label: `智能模组调优前（+${addItems.length} / 禁用 ${disableFiles.length}）`,
  });

  const installed = [];
  const disabled = [];
  const configUpdated = [];
  const failures = [];

  try {
    // 1. Disable selected conflicting JARs safely (.jar -> .jar.disabled)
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
        throw new PclBoxError('UNSAFE_PATH', `拒绝操作符号链接或非普通文件：${fileName}`, { status: 400 });
      }
      const targetPath = `${sourcePath}.disabled`;
      assertPathInside(modsDir, targetPath, '模组目录');
      await rename(sourcePath, targetPath);
      disabled.push({ fileName, disabledName: `${fileName}.disabled` });
    }

    // 2. Install selected performance mods through existing planInstall + installPlan pipeline
    for (let index = 0; index < addItems.length; index += 1) {
      const item = addItems[index];
      job.report({
        phaseKey: 'installing',
        current: index + 1,
        total: addItems.length,
        item: item.title ?? item.projectId,
        message: `正在安装优化模组 ${item.title ?? item.projectId}`,
      });
      try {
        const plan = await ctx.planInstall({
          projectId: item.projectId,
          versionId: item.versionId ?? undefined,
          kind: item.kind ?? 'mod',
        });
        const installResult = await ctx.installPlan(plan, job);
        installed.push(...(installResult.installed ?? []));
      } catch (error) {
        failures.push({
          projectId: item.projectId,
          title: item.title ?? item.projectId,
          code: asPclBoxError(error).code,
          message: asPclBoxError(error).message,
        });
      }
    }

    // 3. Apply selected options.txt tweaks atomically
    if (configTweaks.length > 0) {
      const optionsPath = resolve(target.installRoot, 'options.txt');
      assertPathInside(target.installRoot, optionsPath, '实例目录');
      const existing = (await pathExists(optionsPath)) ? await readFile(optionsPath, 'utf8') : '';
      const updates = {};
      for (const tweak of configTweaks) {
        if (!/^[a-zA-Z0-9_.-]+$/u.test(tweak.key)) continue;
        updates[tweak.key] = String(tweak.recommendedValue);
        configUpdated.push({ key: tweak.key, value: String(tweak.recommendedValue) });
      }
      if (Object.keys(updates).length > 0) {
        const nextText = applyOptionsTxtUpdates(existing, updates);
        const tmpPath = `${optionsPath}.pclbox.tmp`;
        await writeFile(tmpPath, nextText, 'utf8');
        await rename(tmpPath, optionsPath);
      }
    }

    await ctx.invalidateUpdateCheck();
    return {
      snapshot,
      installed,
      disabled,
      configUpdated,
      failures,
    };
  } catch (error) {
    const modsDirRollback = join(target.installRoot, KIND_META.mod.dir);
    for (const item of disabled) {
      const from = resolve(modsDirRollback, item.disabledName);
      const to = resolve(modsDirRollback, item.fileName);
      if (await pathExists(from) && !(await pathExists(to))) {
        await rename(from, to).catch(() => {});
      }
    }
    await ctx.autoRollbackUpdate(target, snapshot, job);
    throw error;
  }
}
