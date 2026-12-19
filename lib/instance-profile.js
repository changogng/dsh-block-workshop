// >>> rust-anything: instance-profile-rs is on. `rust-anything disable ../rust/instance-profile-rs` removes this block.
// @ts-ignore
const __rustAnything_instance_profile_rs = ((p) => p && p.env.RUST_ANYTHING_MODE !== 'old' && p.env.RUST_ANYTHING_UNIT_INSTANCE_PROFILE !== 'original' && (() => { try { const m = p.getBuiltinModule('node:module'); const at = p.getBuiltinModule('node:path').join(import.meta.dirname, "../rust/instance-profile-rs/index.cjs"); return m.createRequire(at)(at) } catch (e) { if (p.env.RUST_ANYTHING_MODE === 'new') throw e } })())(globalThis.process)
// @ts-ignore
if (__rustAnything_instance_profile_rs) { normalizeIdToken = __rustAnything_instance_profile_rs.normalizeIdToken; normalizeBilingualToken = __rustAnything_instance_profile_rs.normalizeBilingualToken; isPclDisabledModName = __rustAnything_instance_profile_rs.isPclDisabledModName; restorePclDisabledModName = __rustAnything_instance_profile_rs.restorePclDisabledModName; sanitizeOptionTweak = __rustAnything_instance_profile_rs.sanitizeOptionTweak; parseOptionsTxt = __rustAnything_instance_profile_rs.parseOptionsTxt; applyOptionsTxtUpdates = __rustAnything_instance_profile_rs.applyOptionsTxtUpdates; parseMcVersionParts = __rustAnything_instance_profile_rs.parseMcVersionParts; resolveLoaderKey = __rustAnything_instance_profile_rs.resolveLoaderKey; resolveDependencySlug = __rustAnything_instance_profile_rs.resolveDependencySlug }
// <<< rust-anything: instance-profile-rs
/**
 * Read-only Minecraft instance profiler & health auditor shared by Smart Tuning and Pack Modifier.
 * Inspects real mod JAR metadata (cached via modJarInfoCache), PCL-disabled mods (.jar.disabled / .jar.old),
 * shaderpacks, resourcepacks, and options.txt without mutating any files.
 */

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { KIND_META } from './constants.js';
import { entryBelongsToTarget, pathExists } from './fs-utils.js';
import { listRegularFiles } from './minecraft.js';
import { collectModCompatibilityIssues, readModJarInfo } from './mod-compat.js';

const MAX_JARS_TO_INSPECT = 220;
const MAX_JAR_BYTES_TO_READ = 64 * 1024 * 1024;

export function normalizeIdToken(value) {
  return String(value ?? '').toLowerCase().replace(/[^a-z0-9]/gu, '');
}

export function normalizeBilingualToken(value) {
  return String(value ?? '').toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]/gu, '');
}

/** Files disabled by PCL use either the `.disabled` suffix or the legacy `.old` suffix. */
export function isPclDisabledModName(name) {
  return /\.jar\.(?:disabled|old)$/iu.test(String(name ?? ''));
}

/** Returns the enabled `.jar` name for a PCL-disabled file. */
export function restorePclDisabledModName(name) {
  return String(name ?? '').replace(/\.(?:disabled|old)$/iu, '');
}


export const SAFE_OPTION_ALLOWLIST = new Set([
  'renderDistance',
  'simulationDistance',
  'particles',
  'graphicsMode',
  'entityShadows',
  'biomeBlendRadius',
  'maxFps',
]);

/** Validates and clamps a single options.txt key/value pair against safe Minecraft bounds. Returns null if invalid. */
export function sanitizeOptionTweak(key, rawValue) {
  const k = String(key ?? '').trim();
  if (!SAFE_OPTION_ALLOWLIST.has(k)) return null;
  const v = String(rawValue ?? '').trim();
  if (!v) return null;
  if (k === 'renderDistance') {
    const n = Number.parseInt(v, 10);
    if (!Number.isFinite(n)) return null;
    return String(Math.max(2, Math.min(32, n)));
  }
  if (k === 'simulationDistance') {
    const n = Number.parseInt(v, 10);
    if (!Number.isFinite(n)) return null;
    return String(Math.max(5, Math.min(32, n)));
  }
  if (k === 'particles' || k === 'graphicsMode') {
    return (v === '0' || v === '1' || v === '2') ? v : null;
  }
  if (k === 'entityShadows') {
    const lower = v.toLowerCase();
    return (lower === 'true' || lower === 'false') ? lower : null;
  }
  if (k === 'biomeBlendRadius') {
    const n = Number.parseInt(v, 10);
    if (!Number.isFinite(n)) return null;
    return String(Math.max(0, Math.min(7, n)));
  }
  if (k === 'maxFps') {
    const n = Number.parseInt(v, 10);
    if (!Number.isFinite(n)) return null;
    return String(Math.max(10, Math.min(260, n)));
  }
  return null;
}

export function parseOptionsTxt(content) {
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

export function applyOptionsTxtUpdates(content, updates) {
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

export function parseMcVersionParts(mcVersion) {
  const parts = String(mcVersion ?? '').split('.').map((n) => Number.parseInt(n, 10));
  return {
    major: Number.isFinite(parts[0]) ? parts[0] : 1,
    minor: Number.isFinite(parts[1]) ? parts[1] : 20,
    patch: Number.isFinite(parts[2]) ? parts[2] : 0,
  };
}

/** Resolves ordered optimizer slugs for a given loader + MC version (supports NeoForge 1.21+ native Sodium/Iris). */
export function resolveLoaderKey(target) {
  const loader = String(target?.loader ?? '').toLowerCase();
  const { minor } = parseMcVersionParts(target?.minecraftVersion);
  if (loader === 'neoforge') return minor >= 21 ? 'neoforge-modern' : 'forge';
  if (loader === 'forge') return 'forge';
  if (loader === 'fabric' || loader === 'quilt') return 'fabric';
  return null;
}

const IGNORED_DUP_MOD_IDS = new Set([
  '',
  'minecraft',
  'java',
  'forge',
  'neoforge',
  'fabricloader',
  'quilt_loader',
  'fabric',
  'fabric-api',
  'fabric-api-base',
]);

/** Maps common Minecraft library modIds to their canonical Modrinth slugs for one-click repair. */
export const COMMON_DEP_SLUGS = Object.freeze({
  'fabric': 'fabric-api',
  'fabric-api': 'fabric-api',
  'fabric-api-base': 'fabric-api',
  'fabric-language-kotlin': 'fabric-language-kotlin',
  'kotlinforforge': 'kotlin-for-forge',
  'kotlin_for_forge': 'kotlin-for-forge',
  'cloth-config': 'cloth-config',
  'cloth-config2': 'cloth-config',
  'cloth_config': 'cloth-config',
  'architectury': 'architectury-api',
  'geckolib': 'geckolib',
  'geckolib3': 'geckolib',
  'curios': 'curios',
  'trinkets': 'trinkets',
  'accessories': 'accessories',
  'yungsapi': 'yungs-api',
  'moonlight': 'moonlight',
  'resourcefullib': 'resourceful-lib',
  'resourcefulconfig': 'resourceful-config',
  'citadel': 'citadel',
  'collective': 'collective',
  'balm': 'balm',
  'bookshelf': 'bookshelf',
  'placebo': 'placebo',
  'puzzleslib': 'puzzles-lib',
  'owo': 'owo-lib',
  'flywheel': 'flywheel',
  'patchouli': 'patchouli',
  'iceberg': 'iceberg',
  'framework': 'framework',
  'terrablender': 'terrablender',
  'cardinal-components-api': 'cardinal-components-api',
  'cardinal-components-base': 'cardinal-components-api',
  'polylib': 'polylib',
  'supermartijn642corelib': 'supermartijn642s-core-lib',
  'supermartijn642configlib': 'supermartijn642s-config-lib',
  'cobweb': 'cobweb',
  'coroutil': 'coroutil',
  'cupboard': 'cupboard',
  'glitchcore': 'glitchcore',
  'octolib': 'octolib',
  'fzzy_config': 'fzzy-config',
  'yet_another_config_lib_v3': 'yacl',
  'yet-another-config-lib': 'yacl',
  'modmenu': 'modmenu',
  'forgeconfigapiport': 'forge-config-api-port',
  'configured': 'configured',
  'polymer-core': 'polymer',
  'placeholder-api': 'placeholder-api',
  'sodium': 'sodium',
  'embeddium': 'embeddium',
  'iris': 'iris',
  'create': 'create',
  'farmersdelight': 'farmers-delight',
  'jei': 'jei',
});

export function resolveDependencySlug(modId, loader = '') {
  const clean = String(modId ?? '').trim().toLowerCase();
  if (!clean) return null;
  if (COMMON_DEP_SLUGS[clean]) return COMMON_DEP_SLUGS[clean];
  if (clean.startsWith('fabric-')) {
    return String(loader).toLowerCase() === 'fabric' || String(loader).toLowerCase() === 'quilt'
      ? 'fabric-api'
      : 'forgified-fabric-api';
  }
  if (clean.startsWith('cardinal-components-')) return 'cardinal-components-api';
  return clean.replace(/_/gu, '-');
}

async function readCachedJarInfo(ctx, file) {
  if (file.size > MAX_JAR_BYTES_TO_READ) return null;
  const cache = ctx?.modJarInfoCache;
  const cacheKey = `${file.path}|${file.size}|${file.mtimeMs ?? ''}`;
  if (cache instanceof Map && cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }
  try {
    const buf = await readFile(file.path);
    const info = readModJarInfo(buf, file.name);
    if (cache instanceof Map) {
      if (cache.size > 600) {
        const firstKey = cache.keys().next().value;
        cache.delete(firstKey);
      }
      cache.set(cacheKey, info);
    }
    return info;
  } catch {
    return null;
  }
}

/**
 * Profiles the active Minecraft instance: real mod IDs, disabled mods, shaders, resourcepacks,
 * options.txt state, conflict/redundancy/duplicate diagnostics, heaviness, and health score.
 */
export async function analyzeInstanceProfile(ctx, target) {
  const bucket = ctx.getBucket(target.gameDir, false);
  const trackedEntries = (bucket?.entries ?? []).filter((entry) => entryBelongsToTarget(entry, target));

  const modsDir = join(target.installRoot, KIND_META.mod.dir);
  const shadersDir = join(target.installRoot, KIND_META.shader.dir);
  const resourcepacksDir = join(target.installRoot, KIND_META.resourcepack.dir);

  const [allModDirFiles, shaderFiles, resourcepackFiles] = await Promise.all([
    listRegularFiles(modsDir),
    listRegularFiles(shadersDir),
    listRegularFiles(resourcepacksDir),
  ]);

  const diskModFiles = allModDirFiles.filter((file) => file.name.toLowerCase().endsWith('.jar'));
  const disabledModFiles = allModDirFiles.filter((file) => isPclDisabledModName(file.name));
  const diskShaderFiles = shaderFiles.filter((file) => /\.(?:zip|jar)$/iu.test(file.name));
  const diskResourcepackFiles = resourcepackFiles.filter((file) => /\.(?:zip|jar)$/iu.test(file.name));

  // Read options.txt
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

  // Inspect real JAR metadata concurrently (bounded + cached)
  const jarsToInspect = diskModFiles.slice(0, MAX_JARS_TO_INSPECT);
  const inspectOutcomes = await ctx.runPool(jarsToInspect, 8, async (file) => {
    const info = await readCachedJarInfo(ctx, file);
    return { file, info };
  });

  const trackedByFile = new Map();
  for (const entry of trackedEntries) {
    if (entry.fileName) trackedByFile.set(entry.fileName, entry);
  }

  const installedMods = [];
  const jarInfos = [];
  const modIdToFiles = new Map();
  const installedTokens = new Set();
  const installedIds = new Set();
  const installedSlugs = new Set();

  for (const entry of trackedEntries) {
    if (entry.projectId) installedIds.add(String(entry.projectId));
    if (entry.projectSlug) {
      const tok = normalizeIdToken(entry.projectSlug);
      if (tok) {
        installedSlugs.add(tok);
        installedTokens.add(tok);
      }
    }
    if (entry.title) installedTokens.add(normalizeIdToken(entry.title));
    if (entry.fileName) installedTokens.add(normalizeIdToken(entry.fileName));
  }

  for (const outcome of inspectOutcomes) {
    if (!outcome.ok || !outcome.value) continue;
    const { file, info } = outcome.value;
    const tracked = trackedByFile.get(file.name) ?? null;
    const primaryIds = [];
    const displayNames = [];

    if (info?.readable) jarInfos.push(info);
    if (info?.mods?.length) {
      for (const m of info.mods) {
        // JarJar / nested libraries commonly bundle the same MixinExtras or
        // transition copy in many jars. They are loaded by the loader's nested
        // library mechanism, not as competing top-level mods, so they must not
        // be reported as duplicate mod IDs or offered for disabling.
        if (m.nested) continue;
        if (m.id) {
          const cleanId = String(m.id).trim().toLowerCase();
          primaryIds.push(cleanId);
          installedTokens.add(normalizeIdToken(cleanId));
          if (!IGNORED_DUP_MOD_IDS.has(cleanId) && !cleanId.startsWith('fabric-')) {
            if (!modIdToFiles.has(cleanId)) modIdToFiles.set(cleanId, []);
            modIdToFiles.get(cleanId).push({ fileName: file.name, version: m.version ?? null, mtimeMs: file.mtimeMs ?? 0, size: file.size });
          }
        }
        if (m.name) {
          displayNames.push(String(m.name).trim());
          installedTokens.add(normalizeIdToken(m.name));
        }
      }
    }
    installedTokens.add(normalizeIdToken(file.name));

    installedMods.push({
      fileName: file.name,
      size: file.size,
      mtimeMs: file.mtimeMs ?? 0,
      modIds: primaryIds,
      names: displayNames,
      title: tracked?.title ?? displayNames[0] ?? file.name.replace(/\.jar$/iu, ''),
      projectId: tracked?.projectId ?? null,
      projectSlug: tracked?.projectSlug ?? null,
    });
  }

  // Include any remaining mods beyond MAX_JARS_TO_INSPECT by filename
  for (const file of diskModFiles.slice(MAX_JARS_TO_INSPECT)) {
    const tracked = trackedByFile.get(file.name) ?? null;
    installedTokens.add(normalizeIdToken(file.name));
    installedMods.push({
      fileName: file.name,
      size: file.size,
      mtimeMs: file.mtimeMs ?? 0,
      modIds: [],
      names: [],
      title: tracked?.title ?? file.name.replace(/\.jar$/iu, ''),
      projectId: tracked?.projectId ?? null,
      projectSlug: tracked?.projectSlug ?? null,
    });
  }

  const shaderTokens = new Set(diskShaderFiles.map((f) => normalizeIdToken(f.name)));
  const resourcepackTokens = new Set(diskResourcepackFiles.map((f) => normalizeIdToken(f.name)));

  const hasModAlias = (aliases) => {
    for (const alias of aliases) {
      const clean = normalizeIdToken(alias);
      if (!clean) continue;
      for (const mod of installedMods) {
        if (mod.modIds.some((id) => normalizeIdToken(id) === clean)) return true;
        if (mod.projectSlug && normalizeIdToken(mod.projectSlug) === clean) return true;
        if (clean.length >= 4 && normalizeIdToken(mod.fileName).includes(clean)) return true;
      }
      if (installedSlugs.has(clean)) return true;
    }
    return false;
  };

  const findModsMatching = (regex, idSet = null) => installedMods.filter((mod) => (
    regex.test(mod.fileName)
    || mod.modIds.some((id) => regex.test(id) || (idSet && idSet.has(normalizeIdToken(id))))
    || mod.names.some((name) => regex.test(name))
  ));

  // Detect conflicts, redundancies, and duplicates
  const conflicts = [];
  const conflictFileSet = new Set();
  const pushConflict = (fileName, code, severity, reasonZh, reasonEn) => {
    if (conflictFileSet.has(fileName)) return;
    conflictFileSet.add(fileName);
    conflicts.push({ fileName, code, severity, reasonZh, reasonEn });
  };

  const hasSodiumOrEmbeddium = hasModAlias(['sodium', 'embeddium', 'rubidium']);
  const hasEmbeddium = hasModAlias(['embeddium']);
  const hasIris = hasModAlias(['iris']);
  const hasLithium = hasModAlias(['lithium']);
  const { minor: mcMinor } = parseMcVersionParts(target.minecraftVersion);

  // 1. OptiFine / OptiFabric alongside modern renderer
  if (hasSodiumOrEmbeddium) {
    for (const mod of findModsMatching(/optifine|optifabric/iu)) {
      pushConflict(
        mod.fileName,
        'optifine-conflict',
        'error',
        '与 Sodium/Embeddium 现代渲染管线冲突，建议安全禁用（.jar.disabled）。',
        'Conflicts with Sodium/Embeddium renderer; safely disable (.jar.disabled).',
      );
    }
  }

  // 2. Rubidium alongside Embeddium
  if (hasEmbeddium) {
    for (const mod of findModsMatching(/\brubidium\b|rubidium/iu, new Set(['rubidium']))) {
      if (!/embeddium/iu.test(mod.fileName)) {
        pushConflict(
          mod.fileName,
          'rubidium-duplicate',
          'error',
          '与 Embeddium 属于重复渲染引擎且相互冲突，建议禁用 Rubidium。',
          'Duplicates and conflicts with Embeddium; disable Rubidium.',
        );
      }
    }
  }

  // 3. Iris alongside Oculus
  if (hasIris) {
    for (const mod of findModsMatching(/oculus/iu, new Set(['oculus']))) {
      pushConflict(
        mod.fileName,
        'shader-loader-duplicate',
        'error',
        '与 Iris 光影加载器重复冲突，建议禁用 Oculus。',
        'Duplicates Iris shader loader; disable Oculus.',
      );
    }
  }

  // 4. Lithium alongside Canary / Radium
  if (hasLithium) {
    for (const mod of findModsMatching(/canary|radium/iu, new Set(['canary', 'radium']))) {
      pushConflict(
        mod.fileName,
        'logic-optimizer-duplicate',
        'warn',
        '与 Lithium 优化相同服务端逻辑，同时安装容易引发兼容问题，建议禁用其一。',
        'Overlaps with Lithium tick optimizations and may cause conflicts.',
      );
    }
  }

  // 5. Starlight on MC 1.20+ (obsolete since vanilla 1.20 lighting engine rewrite)
  if (mcMinor >= 20) {
    for (const mod of findModsMatching(/starlight/iu, new Set(['starlight']))) {
      pushConflict(
        mod.fileName,
        'starlight-obsolete',
        'warn',
        'Minecraft 1.20+ 原版已重写光照引擎，Starlight 不再需要且可能导致兼容问题。',
        'Minecraft 1.20+ already rewrote the lighting engine; Starlight is obsolete.',
      );
    }
  }

  // 6. Duplicate mod IDs on disk (keep newest/largest, flag older duplicates)
  const duplicateModIds = [];
  for (const [modId, files] of modIdToFiles.entries()) {
    if (files.length < 2) continue;
    duplicateModIds.push(modId);
    const sorted = [...files].sort((a, b) => (b.mtimeMs - a.mtimeMs) || (b.size - a.size));
    for (const dup of sorted.slice(1)) {
      pushConflict(
        dup.fileName,
        'duplicate-mod-id',
        'error',
        `检测到重复的模组 ID（${modId}），保留较新的 ${sorted[0].fileName}，建议禁用重复副本。`,
        `Duplicate mod ID (${modId}); keeping ${sorted[0].fileName} and disabling this copy.`,
      );
    }
  }

  // 7. Real JAR dependency & declared-conflict evaluation (Fabric depends/breaks + Forge/NeoForge mods.toml)
  const compatIssues = jarInfos.length > 0 ? collectModCompatibilityIssues(jarInfos) : [];
  const missingDepMap = new Map();
  const declaredConflicts = [];
  const versionMismatches = [];
  const hasFabricApi = hasModAlias(['fabric-api', 'fabricapi', 'fabric-api-base', 'forgified-fabric-api']);

  for (const issue of compatIssues) {
    if (issue.kind === 'missing-dependency') {
      const rawDepId = String(issue.dependency ?? '').trim().toLowerCase();
      if (!rawDepId || IGNORED_DUP_MOD_IDS.has(rawDepId)) continue;
      if (rawDepId.startsWith('fabric-') && hasFabricApi) continue;
      const slug = resolveDependencySlug(rawDepId, target.loader);
      const dedupKey = slug || rawDepId;
      if (!missingDepMap.has(dedupKey)) {
        missingDepMap.set(dedupKey, {
          modId: rawDepId,
          slug,
          requiredBy: new Set(),
          requiredRange: issue.requiredRange || '*',
        });
      }
      missingDepMap.get(dedupKey).requiredBy.add(issue.requester);
    } else if (issue.kind === 'conflict') {
      declaredConflicts.push(issue);
      if (issue.installedFile) {
        pushConflict(
          issue.installedFile,
          'declared-conflict',
          'error',
          `模组 ${issue.requester} 声明与 ${issue.dependency}（${issue.installedFile}）不兼容，建议安全禁用其中之一。`,
          `Mod ${issue.requester} declares incompatibility with ${issue.dependency} (${issue.installedFile}).`,
        );
      }
    } else if (issue.kind === 'dependency') {
      versionMismatches.push(issue);
    }
  }

  // Implicit runtime dependencies that mods sometimes omit or soft-declare in mods.toml
  const hasOculusMod = hasModAlias(['oculus']);
  const hasIrisMod = hasModAlias(['iris', 'irisshaders']);
  const hasSodiumEngine = hasModAlias(['sodium', 'embeddium', 'rubidium', 'xenon']);
  if (hasOculusMod && !hasSodiumEngine && !missingDepMap.has('embeddium')) {
    missingDepMap.set('embeddium', {
      modId: 'embeddium',
      slug: 'embeddium',
      requiredBy: new Set(['oculus']),
      requiredRange: '*',
    });
  } else if (hasIrisMod && !hasSodiumEngine && !missingDepMap.has('sodium')) {
    missingDepMap.set('sodium', {
      modId: 'sodium',
      slug: 'sodium',
      requiredBy: new Set(['iris']),
      requiredRange: '*',
    });
  }

  const missingDependencies = [...missingDepMap.values()].map((item) => ({
    modId: item.modId,
    slug: item.slug,
    requiredBy: [...item.requiredBy],
    requiredRange: item.requiredRange,
  }));

  // Classify heaviness & archetype
  const modCount = diskModFiles.length;
  const heaviness = modCount >= 80 ? 'heavy' : modCount >= 25 ? 'medium' : 'light';

  let archetype = 'vanilla-plus';
  if (hasModAlias(['create', 'mekanism', 'ae2', 'appliedenergistics2', 'thermal', 'industrialforegoing', 'techreborn'])) {
    archetype = 'tech';
  } else if (hasModAlias(['twilightforest', 'cataclysm', 'iceandfire', 'alexscaves', 'betterdungeons', 'yungsbetterdungeons', 'epicfight'])) {
    archetype = 'adventure';
  } else if (hasModAlias(['farmersdelight', 'croptopia', 'pamhc2crops', 'letsdo'])) {
    archetype = 'farming';
  } else if (hasModAlias(['iris', 'oculus']) || diskShaderFiles.length > 0 || hasModAlias(['handcrafted', 'chipped', 'supplementaries'])) {
    archetype = 'building';
  }

  // Compute health score (0-100) and human-readable diagnostics
  const diagnostics = [];
  let healthScore = 100;

  if (conflicts.length > 0) {
    healthScore -= Math.min(40, conflicts.length * 15);
    diagnostics.push({
      severity: 'error',
      code: 'conflicts',
      messageZh: `检测到 ${conflicts.length} 个模组冲突或重复项`,
      messageEn: `Detected ${conflicts.length} mod conflict(s) or duplicate(s)`,
    });
  }
  if (missingDependencies.length > 0) {
    healthScore -= Math.min(30, missingDependencies.length * 12);
    const names = missingDependencies.slice(0, 4).map((d) => d.slug || d.modId).join('、');
    diagnostics.push({
      severity: 'error',
      code: 'missing-dependencies',
      messageZh: `检测到 ${missingDependencies.length} 个缺失必需前置（${names}${missingDependencies.length > 4 ? ' 等' : ''}），启动可能崩溃`,
      messageEn: `Missing ${missingDependencies.length} required dependenc(y/ies): ${names}`,
    });
  }
  if (versionMismatches.length > 0) {
    healthScore -= Math.min(20, versionMismatches.length * 10);
    diagnostics.push({
      severity: 'warn',
      code: 'version-mismatches',
      messageZh: `检测到 ${versionMismatches.length} 项模组前置版本范围不匹配`,
      messageEn: `Detected ${versionMismatches.length} mod dependency version mismatch(es)`,
    });
  }

  const hasRendererOpt = hasModAlias(['sodium', 'embeddium', 'rubidium']);
  const hasMemoryOpt = hasModAlias(['ferritecore', 'ferrite-core', 'modernfix']);
  const hasCullingOpt = hasModAlias(['entityculling', 'entity-culling']);
  const hasRecipeViewer = hasModAlias(['jei', 'rei', 'roughlyenoughitems', 'emi']);
  const hasHud = hasModAlias(['jade', 'wthit', 'hwyla', 'appleskin']);
  const hasShaderLoader = hasModAlias(['iris', 'oculus']);

  if (!hasRendererOpt && (target.loader === 'fabric' || target.loader === 'quilt' || target.loader === 'forge' || target.loader === 'neoforge')) {
    healthScore -= 18;
    diagnostics.push({
      severity: 'warn',
      code: 'no-renderer-opt',
      messageZh: '未检测到现代渲染优化模组（Sodium / Embeddium）',
      messageEn: 'No modern rendering optimizer (Sodium / Embeddium) detected',
    });
  }
  if (!hasMemoryOpt && modCount >= 15) {
    healthScore -= 12;
    diagnostics.push({
      severity: 'warn',
      code: 'no-memory-opt',
      messageZh: `当前已有 ${modCount} 个模组，建议补充 FerriteCore 降低内存占用与 GC 卡顿`,
      messageEn: `${modCount} mods installed without FerriteCore memory optimization`,
    });
  }
  if (optionsMap.get('graphicsMode') === '2' && hasRendererOpt) {
    healthScore -= 8;
    diagnostics.push({
      severity: 'warn',
      code: 'fabulous-graphics',
      messageZh: 'options.txt 启用了“极佳 (Fabulous!)”画质，易与 Sodium/光影冲突或掉帧',
      messageEn: 'options.txt uses Fabulous! graphics mode, which can conflict or lag with Sodium/shaders',
    });
  }
  if (hasShaderLoader && diskShaderFiles.length === 0) {
    diagnostics.push({
      severity: 'info',
      code: 'shader-loader-no-pack',
      messageZh: '已安装光影加载器，但 shaderpacks 目录中暂无光影包',
      messageEn: 'Shader loader is installed, but no shader packs found in shaderpacks/',
    });
  }

  healthScore = Math.max(10, Math.min(100, healthScore));

  return {
    bucket,
    trackedEntries,
    diskModFiles,
    disabledModFiles,
    diskShaderFiles,
    diskResourcepackFiles,
    installedMods,
    installedIds,
    installedSlugs,
    installedTokens,
    shaderTokens,
    resourcepackTokens,
    optionsMap,
    optionsExists,
    conflicts,
    declaredConflicts,
    missingDependencies,
    versionMismatches,
    duplicateModIds,
    hasModAlias,
    flags: {
      hasRendererOpt,
      hasMemoryOpt,
      hasCullingOpt,
      hasRecipeViewer,
      hasHud,
      hasShaderLoader,
    },
    summary: {
      modCount,
      disabledModCount: disabledModFiles.length,
      shaderCount: diskShaderFiles.length,
      resourcepackCount: diskResourcepackFiles.length,
      heaviness,
      archetype,
      healthScore,
      conflictCount: conflicts.length,
      declaredConflictCount: declaredConflicts.length,
      missingDependencyCount: missingDependencies.length,
      versionMismatchCount: versionMismatches.length,
      missingDependencies,
      conflicts: conflicts.slice(0, 20),
      versionMismatches: versionMismatches.slice(0, 12).map((m) => ({
        requester: m.requester,
        dependency: m.dependency,
        actualVersion: m.actualVersion,
        requiredRange: m.requiredRange,
        installedFile: m.installedFile,
      })),
      diagnostics,
      disabledModNames: disabledModFiles.slice(0, 20).map((f) => f.name),
    },
  };
}
