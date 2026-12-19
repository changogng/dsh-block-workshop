/** Minecraft directory inspection: versions, loaders, isolation, and installed files. */

import { lstat, readdir, readFile, stat } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathExists, isPathInside } from './fs-utils.js';

const VERSION_RESOURCE_HINTS = ['mods', 'resourcepacks', 'shaderpacks', 'saves', 'config', 'modpack.cfg', '.dsh-pclbox-isolated'];

/** Infers the mod loader from a version profile's libraries. */
export function loaderFromLibraries(libraries) {
  const names = (Array.isArray(libraries) ? libraries : [])
    .map((library) => (typeof library === 'string' ? library : library?.name ?? ''))
    .map((name) => String(name).toLowerCase());
  if (names.some((name) => name.startsWith('org.quiltmc:quilt-loader'))) return 'quilt';
  if (names.some((name) => name.startsWith('net.fabricmc:') && name.includes('fabric-loader'))) return 'fabric';
  if (names.some((name) => name.startsWith('net.neoforged:') && (name.includes('neoforge') || name.includes('fancymodloader')))) {
    return 'neoforge';
  }
  if (names.some((name) => name.startsWith('net.minecraftforge:') && (name.includes('forge') || name.includes('fmlloader')))) {
    return 'forge';
  }
  return 'vanilla';
}

/** Finds installed shader-loading mods (Iris or OptiFine) in a version profile. */
export function shaderLoadersFromLibraries(libraries) {
  const names = (Array.isArray(libraries) ? libraries : [])
    .map((library) => (typeof library === 'string' ? library : library?.name ?? ''))
    .map((name) => String(name).toLowerCase());
  const found = [];
  if (names.some((name) => name.includes('iris') || name.includes('oculus'))) found.push('iris');
  if (names.some((name) => name.includes('optifine'))) found.push('optifine');
  return found;
}

/** Extracts the base Minecraft version from a launcher profile. */
export function minecraftVersionFromProfile(profile, id) {
  if (typeof profile?.inheritsFrom === 'string' && profile.inheritsFrom) return profile.inheritsFrom;
  if (typeof profile?.clientVersion === 'string' && profile.clientVersion) return profile.clientVersion;
  // Some Forge/NeoForge launchers write a full profile without inheritsFrom/clientVersion.
  // Its libraries still name the Minecraft version (fmlloader:1.20.1-47.x, neoforge:21.1.x, or net.minecraft:client:1.20.1).
  const libraryNames = (Array.isArray(profile?.libraries) ? profile.libraries : [])
    .map((library) => (typeof library === 'string' ? library : library?.name ?? ''));
  for (const name of libraryNames) {
    const forge = String(name).match(/^net\.minecraftforge:fmlloader:([^-]+)-/i);
    if (forge) return forge[1];
    // NeoForge uses <mcMinor>.<mcPatch>.<build> (e.g. 21.1.42 -> 1.21.1, 21.0.167 -> 1.21, 20.4.237 -> 1.20.4).
    const neoforge = String(name).match(/^net\.neoforged:neoforge:(\d+)\.(\d+)\.\d+/i);
    if (neoforge) {
      const mcMinor = Number(neoforge[1]);
      const mcPatch = Number(neoforge[2]);
      if (mcMinor >= 20 && mcMinor <= 99) {
        return mcPatch === 0 ? `1.${mcMinor}` : `1.${mcMinor}.${mcPatch}`;
      }
    }
    const vanilla = String(name).match(/^net\.minecraft:(?:client|joined|server):([^:]+)$/i);
    if (vanilla) return vanilla[1];
  }
  const match = String(id ?? '').match(/^(\d+\.\d+(?:\.\d+)?(?:-(?:pre|rc)\d+)?)/i);
  return match ? match[1] : String(id ?? '');
}

async function readVersionProfile(versionDir, dirName) {
  let names;
  try {
    names = await readdir(versionDir);
  } catch {
    return null;
  }
  const jsonNames = names.filter((name) => name.toLowerCase().endsWith('.json'));
  if (jsonNames.length === 0) return null;
  const first = jsonNames.includes(`${dirName}.json`) ? `${dirName}.json` : jsonNames[0];
  for (const fileName of [first, ...jsonNames.filter((name) => name !== first)]) {
    const file = join(versionDir, fileName);
    try {
      const profile = JSON.parse((await readFile(file, 'utf8')).replace(/^\uFEFF/u, ''));
      const looksLikeVersionProfile = profile && typeof profile === 'object' && !Array.isArray(profile)
        && (Array.isArray(profile.libraries) || typeof profile.inheritsFrom === 'string' || typeof profile.mainClass === 'string');
      if (looksLikeVersionProfile) {
        const id = typeof profile.id === 'string' && profile.id ? profile.id : dirName;
        return { file, profile, id };
      }
    } catch {
      // A malformed candidate does not prove the version is absent; try the remaining JSON files.
    }
  }
  return null;
}

async function isDirectory(path) {
  try {
    return (await stat(path)).isDirectory();
  } catch {
    return false;
  }
}

async function detectIsolation(versionDir) {
  for (const name of VERSION_RESOURCE_HINTS) {
    if (await pathExists(join(versionDir, name))) return true;
  }
  return false;
}

/** Lists usable version profiles under a .minecraft directory. */
export async function listVersions(gameDir) {
  const versionsDir = join(gameDir, 'versions');
  let names;
  try {
    names = await readdir(versionsDir, { withFileTypes: true });
  } catch {
    return [];
  }
  const versions = [];
  for (const entry of names) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const versionDir = join(versionsDir, entry.name);
    const loaded = await readVersionProfile(versionDir, entry.name);
    if (!loaded) continue;
    const { profile, id, file } = loaded;
    const libraries = Array.isArray(profile.libraries) ? profile.libraries : [];
    let timestamp = Date.parse(profile.releaseTime ?? profile.time ?? '');
    if (!Number.isFinite(timestamp)) timestamp = 0;
    versions.push({
      id,
      dirName: entry.name,
      versionDir,
      profilePath: file,
      inheritedFrom: typeof profile.inheritsFrom === 'string' ? profile.inheritsFrom : null,
      minecraftVersion: minecraftVersionFromProfile(profile, id),
      loader: loaderFromLibraries(libraries),
      shaderLoaders: shaderLoadersFromLibraries(libraries),
      type: typeof profile.type === 'string' ? profile.type : 'release',
      releaseTime: Number.isFinite(timestamp) && timestamp > 0 ? new Date(timestamp).toISOString() : null,
      timestamp,
      isolated: await detectIsolation(versionDir),
    });
  }
  versions.sort((left, right) => right.timestamp - left.timestamp || left.id.localeCompare(right.id));
  return versions;
}

/** Public shape of a version for bootstrap/UI output. */
export function summarizeVersion(version) {
  return {
    id: version.id,
    dirName: version.dirName,
    minecraftVersion: version.minecraftVersion,
    loader: version.loader,
    shaderLoaders: version.shaderLoaders,
    type: version.type,
    releaseTime: version.releaseTime,
    isolated: version.isolated,
  };
}

/** Inspects a candidate game directory without creating or changing it. */
export async function inspectGameDir(gameDir) {
  const resolved = resolve(gameDir);
  const exists = await isDirectory(resolved);
  if (!exists) {
    return { path: resolved, exists: false, valid: false, versions: [], error: 'DIRECTORY_NOT_FOUND' };
  }
  const versions = await listVersions(resolved);
  return { path: resolved, exists: true, valid: true, versions: versions.map(summarizeVersion), error: null };
}

/** Candidate directories that mainstream launchers use, in Windows-first order. */
export function commonGameDirs(env = process.env) {
  const home = env.USERPROFILE || env.HOME || homedir();
  const appData = env.APPDATA || join(home, 'AppData', 'Roaming');
  const candidates = [
    join(appData, '.minecraft'),
    join(home, '.minecraft'),
    join(home, 'Library', 'Application Support', 'minecraft'),
    join(home, '.var', 'app', 'com.mojang', 'Minecraft'),
  ];
  const seen = new Set();
  return candidates.filter((candidate) => {
    const key = resolve(candidate).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const SCAN_SKIP = new Set([
  'windows', 'program files', 'program files (x86)', 'programdata', '$recycle.bin', 'system volume information',
  'node_modules', 'appdata', 'application data', 'local settings', 'templates', 'inetcaches', 'recovery',
  'msocache', 'perflogs', 'config.msi', 'documents and settings', 'intel', 'amd', 'nvidia', 'drivers',
]);

/** Deep, bounded scan of common launcher locations and shallow user/game folders. */
async function deepGameDirCandidates(env = process.env) {
  const home = env.USERPROFILE || env.HOME || homedir();
  const appData = env.APPDATA || join(home, 'AppData', 'Roaming');
  const localAppData = env.LOCALAPPDATA || join(home, 'AppData', 'Local');
  const candidates = new Set(commonGameDirs(env).map((item) => resolve(item)));
  const launcherDirs = [
    'PrismLauncher', 'PrismLauncher/instances', 'ModrinthApp', 'ModrinthApp/profiles', 'CurseForge/minecraft',
    'CurseForge/minecraft/Instances', 'gdlauncher', 'BakaXL', 'ATLauncher/instances', 'TechnicLauncher', 'com.modrinth.theseus',
  ];
  for (const base of [appData, localAppData]) {
    for (const name of launcherDirs) candidates.add(resolve(join(base, ...name.split('/'))));
  }
  const queue = [
    { path: home, depth: 0 },
    { path: appData, depth: 0 },
    { path: localAppData, depth: 0 },
  ];
  if (process.platform === 'win32') {
    const driveLetters = ['C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'];
    for (const letter of driveLetters) {
      for (const name of ['Games', 'Minecraft', '.minecraft', 'MC']) {
        queue.push({ path: `${letter}:\\${name}`, depth: 1 });
      }
    }
  }
  const queued = new Set(queue.map((item) => `${item.path.toLowerCase()}|${item.depth}`));
  const maxDepth = 3;
  const deadline = Date.now() + 7000;
  let visited = 0;
  while (queue.length > 0 && visited < 1800 && Date.now() < deadline) {
    const current = queue.shift();
    visited += 1;
    let entries;
    try {
      entries = await readdir(current.path, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.isSymbolicLink()) continue;
      const lower = entry.name.toLowerCase();
      if (SCAN_SKIP.has(lower)) continue;
      if (lower.startsWith('.') && lower !== '.minecraft') continue;
      const full = join(current.path, entry.name);
      const isNamedGameDir = lower === '.minecraft' || lower === 'minecraft' || lower === 'minecraftbedrock';
      let hasVersions = false;
      try {
        hasVersions = (await stat(join(full, 'versions'))).isDirectory();
      } catch {
        hasVersions = false;
      }
      if (hasVersions) {
        candidates.add(resolve(full));
      }
      if (isNamedGameDir || hasVersions) {
        continue;
      }
      if (current.depth < maxDepth) {
        const key = `${full.toLowerCase()}|${current.depth + 1}`;
        if (!queued.has(key)) {
          queued.add(key);
          queue.push({ path: full, depth: current.depth + 1 });
        }
      }
    }
  }
  return [...candidates];
}

/** Describes candidate directories, including missing defaults, for onboarding. */
export async function discoverGameDirs(env = process.env, { deep = false } = {}) {
  const result = [];
  const candidates = deep ? await deepGameDirCandidates(env) : commonGameDirs(env);
  for (const candidate of candidates) {
    const info = await inspectGameDir(candidate);
    result.push({
      path: info.path,
      exists: info.exists,
      valid: info.valid,
      versionCount: info.versions.length,
      versions: info.versions,
      error: info.error,
    });
  }
  if (deep) {
    result.sort((left, right) => Number(right.versionCount > 0) - Number(left.versionCount > 0)
      || right.versionCount - left.versionCount
      || left.path.localeCompare(right.path));
  }
  return result;
}

/** Resolves where resource files for the selected version should be placed. */
export function resolveInstallBase(gameDir, version, isolationMode = 'auto') {
  if (!version) {
    return {
      root: resolve(gameDir),
      isolated: false,
      reason: 'no-version',
    };
  }
  let isolated;
  if (isolationMode === 'isolated') isolated = true;
  else if (isolationMode === 'shared') isolated = false;
  else isolated = Boolean(version.isolated);
  return {
    root: isolated ? resolve(version.versionDir) : resolve(gameDir),
    isolated,
    reason: isolationMode,
  };
}

/**
 * Lists regular files in a directory, skipping symlinks and hidden files.
 * Includes `size` and `mtimeMs` by default so downstream JAR caches and
 * duplicate-mod resolvers can accurately detect disk changes and file sizes.
 */
export async function listRegularFiles(directory, { recursive = false, maxDepth = 2, includeStats = true } = {}) {
  const files = [];
  async function visit(current, depth) {
    let entries;
    try {
      entries = await readdir(current, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const full = join(current, entry.name);
      if (entry.isSymbolicLink()) continue;
      if (entry.isFile()) {
        if (includeStats) {
          const info = await lstat(full).catch(() => null);
          if (!info || info.isSymbolicLink() || !info.isFile()) continue;
          files.push({ path: full, name: entry.name, depth, size: info.size, mtimeMs: info.mtimeMs });
        } else {
          files.push({ path: full, name: entry.name, depth });
        }
      } else if (recursive && entry.isDirectory() && depth < maxDepth) {
        await visit(full, depth + 1);
      }
    }
  }
  await visit(directory, 0);
  files.sort((left, right) => left.name.localeCompare(right.name));
  return files;
}

/** Ensures a saved relative path stays in the game directory or an allowed backup tree. */
export function resolveEntryPath(gameDir, relativePath) {
  const full = resolve(gameDir, relativePath);
  return isPathInside(gameDir, full) ? full : null;
}
