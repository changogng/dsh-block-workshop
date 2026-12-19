/** Hardware-aware performance tuning domain: opt-in local hardware probe, instance-aware mod/config recommendations, and snapshot-backed apply. */

import { execFile } from 'node:child_process';
import { lstat, readFile, rename, rm } from 'node:fs/promises';
import { cpus, totalmem } from 'node:os';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { KIND_META } from './constants.js';
import { PclBoxError, asPclBoxError } from './errors.js';
import { assertNotSymlink, assertPathInside, atomicWriteTextSafe, pathExists } from './fs-utils.js';
import { buildVersionFilters, pickLatestCompatible, primaryFile } from './modrinth.js';
import { estimateAiUsage } from './ai.js';
import {
  analyzeInstanceProfile,
  applyOptionsTxtUpdates,
  resolveLoaderKey,
  sanitizeOptionTweak,
} from './instance-profile.js';

const execFileAsync = promisify(execFile);

export const PERFORMANCE_TIERS = Object.freeze({
  eco: {
    id: 'eco',
    renderDistance: 8,
    simulationDistance: 6,
    particles: 1, // Decreased
    entityShadows: 'false',
    biomeBlendRadius: 1,
    shaderRecommended: false,
  },
  balanced: {
    id: 'balanced',
    renderDistance: 12,
    simulationDistance: 8,
    particles: 0, // All
    entityShadows: null,
    biomeBlendRadius: null,
    shaderRecommended: false,
  },
  high: {
    id: 'high',
    renderDistance: 16,
    simulationDistance: 10,
    particles: 0,
    entityShadows: null,
    biomeBlendRadius: null,
    shaderRecommended: true,
  },
  ultra: {
    id: 'ultra',
    renderDistance: 20,
    simulationDistance: 12,
    particles: 0,
    entityShadows: null,
    biomeBlendRadius: null,
    shaderRecommended: true,
  },
});

const TIER_IDS = new Set(Object.keys(PERFORMANCE_TIERS));

/** Curated optimization stacks keyed by loader + MC era, with ordered fallback slugs per role. */
const OPTIMIZER_STACKS = Object.freeze({
  fabric: [
    { slugs: ['sodium'], aliases: ['sodium', 'embeddium', 'rubidium'], role: 'renderer', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '现代渲染引擎，显著提升帧率与帧生成稳定性。', reasonEn: 'Modern rendering engine for major FPS and frame-time gains.' },
    { slugs: ['lithium'], aliases: ['lithium', 'radium', 'canary'], role: 'logic', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '优化服务端与本地世界逻辑计算，不改变原版机制。', reasonEn: 'Optimizes game physics and AI ticks without changing vanilla mechanics.' },
    { slugs: ['ferrite-core'], aliases: ['ferritecore', 'ferrite-core'], role: 'memory', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '显著降低模组实例内存占用，减少 GC 卡顿。', reasonEn: 'Reduces memory usage and GC stutter in modded instances.' },
    { slugs: ['entityculling'], aliases: ['entityculling', 'entity-culling'], role: 'culling', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '跳过视野遮挡后的实体与方块实体渲染。', reasonEn: 'Skips rendering hidden entities and block entities behind walls.' },
    { slugs: ['immediatelyfast'], aliases: ['immediatelyfast'], role: 'batching', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '加速 HUD、告示牌、地图与粒子等即时模式渲染。', reasonEn: 'Speeds up HUD, signs, maps, and immediate-mode rendering.' },
    { slugs: ['iris'], aliases: ['iris', 'oculus', 'optifine'], role: 'shaders', tiers: ['high', 'ultra'], reasonZh: '与 Sodium 协同支持现代光影包，适合高配/旗舰档位。', reasonEn: 'Modern shader loader designed to pair cleanly with Sodium.' },
  ],
  'neoforge-modern': [
    { slugs: ['sodium', 'embeddium'], aliases: ['sodium', 'embeddium', 'rubidium'], role: 'renderer', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: 'NeoForge 1.21+ 原生现代渲染引擎（优先 Sodium，自动回退 Embeddium）。', reasonEn: 'Native modern rendering engine for NeoForge 1.21+ (prefers Sodium, falls back to Embeddium).' },
    { slugs: ['lithium', 'modernfix'], aliases: ['lithium', 'radium', 'canary', 'modernfix'], role: 'logic', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '优化世界逻辑与启动加载瓶颈，降低卡顿。', reasonEn: 'Optimizes world ticks and launch bottlenecks.' },
    { slugs: ['ferrite-core'], aliases: ['ferritecore', 'ferrite-core'], role: 'memory', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '大幅降低内存占用与加载峰值。', reasonEn: 'Reduces RAM usage and model memory footprint.' },
    { slugs: ['entityculling'], aliases: ['entityculling', 'entity-culling'], role: 'culling', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '异步遮挡剔除不可见实体，改善复杂基地帧率。', reasonEn: 'Asynchronously culls hidden entities to improve base FPS.' },
    { slugs: ['immediatelyfast'], aliases: ['immediatelyfast'], role: 'batching', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '优化即时渲染管线与界面绘制开销。', reasonEn: 'Optimizes immediate-mode rendering and UI draw overhead.' },
    { slugs: ['iris', 'oculus'], aliases: ['iris', 'oculus', 'optifine'], role: 'shaders', tiers: ['high', 'ultra'], reasonZh: 'NeoForge 1.21+ 现代光影加载器（优先 Iris，自动回退 Oculus）。', reasonEn: 'Modern shader loader for NeoForge 1.21+ (prefers Iris, falls back to Oculus).' },
  ],
  forge: [
    { slugs: ['embeddium', 'rubidium'], aliases: ['embeddium', 'rubidium', 'sodium'], role: 'renderer', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: 'Forge 主流现代渲染优化引擎，兼容大量模组。', reasonEn: 'Modern Forge rendering engine with broad mod compatibility.' },
    { slugs: ['ferrite-core'], aliases: ['ferritecore', 'ferrite-core'], role: 'memory', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '大幅降低内存占用与加载峰值。', reasonEn: 'Reduces RAM usage and model memory footprint.' },
    { slugs: ['modernfix'], aliases: ['modernfix'], role: 'memory-boot', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '加快启动速度并修复多处原版与模组性能瓶颈。', reasonEn: 'Speeds up launch times and fixes common vanilla/modded bottlenecks.' },
    { slugs: ['entityculling'], aliases: ['entityculling', 'entity-culling'], role: 'culling', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '异步遮挡剔除不可见实体，改善复杂基地帧率。', reasonEn: 'Asynchronously culls hidden entities to improve base FPS.' },
    { slugs: ['immediatelyfast'], aliases: ['immediatelyfast'], role: 'batching', tiers: ['eco', 'balanced', 'high', 'ultra'], reasonZh: '优化即时渲染管线与界面绘制开销。', reasonEn: 'Optimizes immediate-mode rendering and UI draw overhead.' },
    { slugs: ['oculus'], aliases: ['oculus', 'iris', 'optifine'], role: 'shaders', tiers: ['high', 'ultra'], reasonZh: '搭配 Embeddium 加载光影包，适合高配/旗舰档位。', reasonEn: 'Shader loader paired with Embeddium for high/ultra tiers.' },
  ],
});

function classifyHardware({ cpuCores, ramGb, gpuName, vramGb }) {
  const gpuLower = String(gpuName ?? '').toLowerCase();
  const isIntegrated = /intel.*(uhd|hd graphics|iris xe|graphics)|radeon\(tm\) graphics|vega [368]|apple m[1234]?(?!\s*(pro|max|ultra))|microsoft basic/iu.test(gpuLower);
  const isHighEndGpu = /(rtx\s*(30[789]0|40[6789]0|50[6789]0)(?:\s*(?:ti|super))?|rx\s*(6[89]00|7[789]00|90[678]0)(?:\s*(?:xt|xtx|gre))?|arc\s*b5[78]0|apple m[234]\s*(pro|max|ultra))/iu.test(gpuLower);
  const isMidGpu = /(rtx\s*(20[678]0|30[56]0|4050|5050)(?:\s*(?:ti|super))?|gtx\s*(16[56]0|10[78]0)(?:\s*(?:ti|super))?|rx\s*(6[67]00|7600)(?:\s*xt)?|arc\s*a7)/iu.test(gpuLower);

  if (ramGb >= 30 && cpuCores >= 12 && (vramGb >= 10 || isHighEndGpu)) {
    return { tier: 'ultra', reasonZh: '检测到高规格独立显卡与充足内存，可开启高视距与光影档位。', reasonEn: 'High-end GPU and ample RAM detected; suitable for high render distance and shaders.' };
  }
  if (ramGb >= 15 && cpuCores >= 8 && (vramGb >= 6 || isHighEndGpu || isMidGpu)) {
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
      // Read 64-bit qwMemorySize from Display class registry to avoid Win32_VideoController.AdapterRAM 4 GiB uint32 cap
      const psCmd = [
        '$gpus = @();',
        'Get-ItemProperty "HKLM:\\SYSTEM\\ControlSet001\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}\\0*" -ErrorAction SilentlyContinue | ForEach-Object {',
        '  if ($_.DriverDesc) { $gpus += [PSCustomObject]@{ Name = $_.DriverDesc; Bytes = [uint64]($_."HardwareInformation.qwMemorySize") } }',
        '};',
        'if ($gpus.Count -eq 0) {',
        '  $gpus = @(Get-CimInstance Win32_VideoController | Select-Object Name, @{Name="Bytes";Expression={[uint64]$_.AdapterRAM}})',
        '}',
        '$gpus | ConvertTo-Json -Compress',
      ].join(' ');
      const { stdout } = await execFileAsync(
        'powershell.exe',
        ['-NoProfile', '-Command', psCmd],
        { timeout: 3500, windowsHide: true },
      );
      const parsed = JSON.parse(stdout.trim() || '[]');
      const list = Array.isArray(parsed) ? parsed : [parsed];
      const best = list
        .filter((item) => item?.Name)
        .sort((a, b) => (Number(b.Bytes) || 0) - (Number(a.Bytes) || 0))[0];
      if (best) {
        const rawBytes = Number(best.Bytes) || 0;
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

/** Builds a reviewable smart performance tuning plan with real JAR profiling and transparent token estimation. */
export async function previewPerformanceTuning(ctx, options = {}) {
  await ctx.init();
  const target = await ctx.resolveTargetFull();
  ctx.requireValidTarget(target);

  const [hardware, profile] = await Promise.all([
    options.detectHardware ? detectHardwareProfile({ probeImpl: options.probeImpl }) : Promise.resolve(null),
    analyzeInstanceProfile(ctx, target),
  ]);

  const requestedTier = TIER_IDS.has(options.tier) ? options.tier : (hardware?.recommendedTier ?? 'balanced');
  const tierSpec = PERFORMANCE_TIERS[requestedTier];
  const loaderKey = resolveLoaderKey(target);
  const stack = loaderKey ? (OPTIMIZER_STACKS[loaderKey] ?? []) : [];

  const missingSpecs = stack.filter((item) => item.tiers.includes(requestedTier) && !profile.hasModAlias(item.aliases));

  // Resolve compatible candidate versions concurrently with ordered fallback slugs per role
  const filters = buildVersionFilters('mod', target);
  const resolvedOutcomes = await ctx.runPool(missingSpecs, 6, async (spec) => {
    for (const slug of spec.slugs) {
      try {
        const project = await ctx.catalog.getProject(slug, options.signal);
        const versions = await ctx.catalog.getProjectVersions(project.id, filters, options.signal);
        const latest = pickLatestCompatible(versions, target, 'mod', {
          allowBeta: ctx.settings.allowBetaVersions,
          preferBeta: ctx.settings.allowBetaVersions,
        });
        if (!latest) continue;
        const pf = primaryFile(latest);
        return {
          projectId: project.id,
          slug: project.slug ?? slug,
          title: project.title ?? slug,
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
      } catch {
        // Try next fallback slug for this role
      }
    }
    return null;
  });
  const addMods = resolvedOutcomes.filter((o) => o.ok && o.value).map((o) => o.value);

  // Build conflict/redundancy disable list from deep instance audit + newly added renderer conflicts
  const disableMap = new Map();
  for (const conflict of profile.conflicts) {
    disableMap.set(conflict.fileName, {
      fileName: conflict.fileName,
      code: conflict.code,
      reasonZh: conflict.reasonZh,
      reasonEn: conflict.reasonEn,
      recommended: true,
    });
  }

  const willHaveModernRenderer = profile.hasModAlias(['sodium', 'embeddium', 'rubidium'])
    || addMods.some((item) => item.role === 'renderer');
  if (willHaveModernRenderer) {
    for (const file of profile.diskModFiles) {
      if (/optifine|optifabric/iu.test(file.name) && !disableMap.has(file.name)) {
        disableMap.set(file.name, {
          fileName: file.name,
          code: 'optifine-conflict',
          reasonZh: '与 Sodium/Embeddium 渲染管线冲突，建议禁用（重命名为 .jar.disabled，可随时恢复）。',
          reasonEn: 'Conflicts with Sodium/Embeddium renderer; disabling (.jar.disabled) is reversible.',
          recommended: true,
        });
      }
    }
  }
  const disableMods = [...disableMap.values()];

  // Scale options.txt recommendations by BOTH hardware tier AND installed mod heaviness
  const isHeavy = profile.summary.heaviness === 'heavy';
  const targetRenderDist = isHeavy ? Math.max(8, tierSpec.renderDistance - 2) : tierSpec.renderDistance;
  const targetSimDist = isHeavy ? Math.max(6, tierSpec.simulationDistance - 2) : tierSpec.simulationDistance;

  const configTweaks = [];
  const pushTweak = (key, recommendedValue, labelZh, labelEn, reasonZh, reasonEn) => {
    const currentValue = profile.optionsMap.has(key) ? profile.optionsMap.get(key) : null;
    if (currentValue !== String(recommendedValue)) {
      configTweaks.push({
        key,
        currentValue,
        recommendedValue: String(recommendedValue),
        labelZh,
        labelEn,
        reasonZh,
        reasonEn,
        recommended: true,
      });
    }
  };

  pushTweak(
    'renderDistance',
    targetRenderDist,
    '渲染视距（区块）',
    'Render Distance (chunks)',
    isHeavy
      ? `当前已安装 ${profile.summary.modCount} 个模组（重度整合包），适度收紧视距至 ${targetRenderDist} 以稳住帧率。`
      : `匹配当前档位的推荐渲染视距（${targetRenderDist} 区块），兼顾视野与帧率。`,
    isHeavy
      ? `Heavy instance (${profile.summary.modCount} mods); trimming render distance to ${targetRenderDist} improves frame stability.`
      : `Matches your selected performance tier (${targetRenderDist} chunks).`,
  );
  pushTweak(
    'simulationDistance',
    targetSimDist,
    '模拟距离（区块）',
    'Simulation Distance (chunks)',
    isHeavy
      ? `重度整合包将模拟距离调整为 ${targetSimDist}，可明显减轻逻辑 Tick（TPS）卡顿。`
      : `控制实体与红石活跃区块范围，降低 CPU 逻辑线程压力。`,
    isHeavy
      ? `Reducing simulation distance to ${targetSimDist} eases CPU tick pressure in heavy packs.`
      : `Keeps entity and chunk tick load balanced for your tier.`,
  );
  pushTweak(
    'particles',
    tierSpec.particles,
    '粒子效果等级（0=全部 1=较少）',
    'Particles (0=All, 1=Decreased)',
    tierSpec.particles === 1
      ? '低配/核显档降低粒子密度，减少战斗与特效场景掉帧。'
      : '当前档位性能充足，可保留完整粒子效果。',
    tierSpec.particles === 1
      ? 'Decreased particles prevent frame drops during heavy combat or effects.'
      : 'Hardware tier can comfortably keep full particle effects.',
  );

  if (tierSpec.entityShadows !== null) {
    pushTweak(
      'entityShadows',
      tierSpec.entityShadows,
      '实体阴影',
      'Entity Shadows',
      '省电/核显档关闭实体阴影可降低大量生物同屏时的绘制开销。',
      'Disabling entity shadows reduces draw-call overhead around crowded mobs.',
    );
  }
  if (tierSpec.biomeBlendRadius !== null) {
    pushTweak(
      'biomeBlendRadius',
      tierSpec.biomeBlendRadius,
      '生物群系过渡半径',
      'Biome Blend Radius',
      '降低群系色彩混合半径，加快区块加载与重建速度。',
      'Lower biome blend radius speeds up chunk meshing on eco hardware.',
    );
  }
  if (profile.optionsMap.get('graphicsMode') === '2' && (willHaveModernRenderer || requestedTier === 'eco')) {
    pushTweak(
      'graphicsMode',
      '1',
      '画质模式（1=高品质）',
      'Graphics Mode (1=Fancy)',
      '“极佳 (Fabulous!)”模式易与 Sodium/光影冲突或显著掉帧，建议切回“高品质 (Fancy)”。',
      'Fabulous! graphics mode often conflicts or lags with Sodium/shaders; Fancy is recommended.',
    );
  }

  // Transparent token estimation (0 tokens when useAi is false or AI is unavailable)
  const aiAvailable = ctx.isAiAvailable();
  const useAi = Boolean(options.useAi);
  const systemPrompt = '你是 Minecraft 性能调优专家。请用简短中文（不超过140字）结合当前实例的模组规模、冲突体检和硬件档位，解释本次调优方案的取舍。';
  const userPrompt = JSON.stringify({
    mc: target.minecraftVersion,
    loader: target.loader,
    tier: requestedTier,
    heaviness: profile.summary.heaviness,
    healthScore: profile.summary.healthScore,
    installedCount: profile.summary.modCount,
    diagnostics: profile.summary.diagnostics.map((d) => d.messageZh),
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
      const reply = await (ctx.cachedAiComplete ?? ((args) => ctx.ai.complete(args)))({
        label: 'smart-tuning-summary',
        system: systemPrompt,
        prompt: userPrompt,
        signal: options.signal ?? ctx.lifecycleSignal,
        maxTokens: 220,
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
    installedModCount: profile.summary.modCount,
    instanceProfile: profile.summary,
    addMods,
    disableMods,
    configTweaks,
    optionsExists: profile.optionsExists,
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
      if (await pathExists(targetPath)) {
        await assertNotSymlink(targetPath, `${fileName}.disabled`);
        await rm(targetPath, { force: true });
      }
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
