/** Stateful Host service for Minecraft resource discovery, planning, and installation. */

import { createHash, randomUUID } from 'node:crypto';
import { copyFile, lstat, mkdir, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path';
import {
  APP_ID,
  APP_VERSION,
  BACKUP_DIR_NAME,
  DEFAULT_CONCURRENCY,
  DEFAULT_MAX_ARCHIVE_BYTES,
  DEFAULT_MAX_ARCHIVE_ENTRIES,
  DEFAULT_MAX_DOWNLOAD_BYTES,
  ISOLATION_MODES,
  JOB_HISTORY_LIMIT,
  KIND_META,
  SNAPSHOT_DIR_NAME,
} from './constants.js';
import { PclBoxError, asPclBoxError } from './errors.js';
import {
  assertPathInside,
  atomicWriteJson,
  hashFile,
  isPathInside,
  moveToBackup,
  normalizeZipPath,
  pathExists,
  readJsonFile,
  resolveUserPath,
  safeDirName,
  safeFileName,
  uniqueDirectoryPath,
  entryBelongsToTarget,
} from './fs-utils.js';
import {
  commonGameDirs,
  discoverGameDirs,
  inspectGameDir,
  listRegularFiles,
  listVersions,
  resolveInstallBase,
} from './minecraft.js';
import {
  buildVersionFilters,
  isVersionCompatible,
  normalizeProject,
  normalizeVersion,
  pickLatestCompatible,
} from './modrinth.js';
import { Catalog } from './catalog.js';
import { containsCjk, extractJsonObject, heuristicSearchPlan, normalizeSearchPlan } from './ai.js';
import { chooseDirectoryDialog } from './folder-picker.js';
import { localAliasSearchPlan } from './chinese-aliases.js';
import { readModJarInfo } from './mod-compat.js';
import { analyzeInstanceProfile } from './instance-profile.js';
import { diagnosePostUpdateCrash } from './crash-diagnose.js';
import { DEFAULT_SOLVER_LIMITS } from './update-solver.js';
import { GitHubReleaseClient } from './github-releases.js';
import {
  applyPerformanceTuning as applyPerformanceTuningDomain,
  detectHardwareProfile as detectHardwareProfileDomain,
  previewPerformanceTuning as previewPerformanceTuningDomain,
} from './hardware-tuner.js';
import {
  applyPackPlan as applyPackPlanDomain,
  previewPackPlan as previewPackPlanDomain,
} from './pack-builder.js';
import {
  applyLocalizationPack as applyLocalizationPackDomain,
  estimateLocalizationTokens as estimateLocalizationTokensDomain,
} from './localizer.js';
import {
  applyAiRepairPlan as applyAiRepairPlanDomain,
  previewAiRepair as previewAiRepairDomain,
} from './ai-repair.js';
import { ADDON_LINKS_CACHE_VERSION, discoverAddons as discoverAddonsDomain, filterAvailableAddons } from './addon-discovery.js';
import { applySourceMatches as applySourceMatchesDomain, previewSourceMatches as previewSourceMatchesDomain } from './source-match.js';
import {
  createResourceNode,
  extensionAllowed,
  kindFromProjectType,
  parsePackIndex,
  planInstall as planInstallDomain,
  planModpack as planModpackDomain,
  planResource as planResourceDomain,
  preparePackPreview as preparePackPreviewDomain,
  publicPlan,
  publicTarget,
  resolveDestination,
  selectVersionForKind,
  validateProjectId,
  validateVersionId,
} from './planner.js';
import {
  candidateModInfosFromCache,
  checkPackMods as checkPackModsDomain,
  checkUpdates as checkUpdatesDomain,
  checkWorldUpdate as checkWorldUpdateDomain,
  clearGitHubSource as clearGitHubSourceDomain,
  collectModCompatibilityIssues as collectModCompatibilityIssuesDomain,
  diagnoseCrash as diagnoseCrashDomain,
  executeUpdateJob,
  preflightModCompatibility as preflightModCompatibilityDomain,
  previewGitHubBinding as previewGitHubBindingDomain,
  readInstalledModInfo as readInstalledModInfoDomain,
  readInstalledModInfos as readInstalledModInfosDomain,
  replacedModFileNames,
  setGitHubBinding as setGitHubBindingDomain,
  suggestGitHubBinding as suggestGitHubBindingDomain,
  solveBatchUpdateSelection as solveBatchUpdateSelectionDomain,
  updatePackMod as updatePackModDomain,
} from './updater.js';

export { publicPlan };
import {
  combineSignals,
  downloadOnce,
  downloadOnceCurl,
  downloadToTemp,
  isTrustedResourceHost,
  runPool,
  validateDownloadUrl,
  verifyFileHashes,
} from './downloader.js';
import {
  SNAPSHOT_KINDS,
  SNAPSHOT_PATHS,
  assertSnapshotMatchesTarget,
  createSnapshot,
  pruneSnapshots,
  publicSnapshot,
  readSnapshot,
  readSnapshotManifests,
  restoreSnapshotFiles,
} from './snapshots.js';
import {
  extractZipEntries,
  findWorldRoot,
  listZipEntries,
  validateZipLimits,
} from './zip.js';

const DEFAULT_SETTINGS = Object.freeze({
  gameDir: null,
  versionId: null,
  isolationMode: 'auto',
  autoDependencies: true,
  allowBetaVersions: false,
  curseForgeMode: 'auto',
});
const SETTING_KEYS = new Set(Object.keys(DEFAULT_SETTINGS));
const CURSE_FORGE_MODES = new Set(['auto', 'off', 'official', 'mcim']);
const UPDATE_CHECK_CACHE_VERSION = 1;
const UPDATE_CHECK_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const RESOURCE_PREFIXES = new Set(['mods', 'resourcepacks', 'shaderpacks', 'versions']);

function nowIso() {
  return new Date().toISOString();
}

function bucketKey(gameDir) {
  const value = resolve(gameDir);
  return process.platform === 'win32' ? value.toLowerCase() : value;
}

function posixRelative(from, to) {
  return relative(from, to).split(sep).join('/');
}

function toJsonSafe(value) {
  return JSON.parse(JSON.stringify(value));
}

function copySettings(settings) {
  return {
    gameDir: settings.gameDir,
    versionId: settings.versionId,
    isolationMode: settings.isolationMode,
    autoDependencies: Boolean(settings.autoDependencies),
    allowBetaVersions: Boolean(settings.allowBetaVersions),
    curseForgeMode: settings.curseForgeMode ?? 'auto',
  };
}

function trimString(value, max = 256) {
  return String(value ?? '').trim().slice(0, max);
}

async function moveFile(source, destination) {
  await mkdir(dirname(destination), { recursive: true });
  try {
    await rename(source, destination);
  } catch (error) {
    if (error?.code === 'EXDEV') {
      await copyFile(source, destination);
      await rm(source, { force: true });
      return;
    }
    throw error;
  }
}

/** The app service shared by the Web routes and the Agent tool. */
export class PclBoxService {
  /**
   * @param {{
   *   dataDir?: string,
   *   env?: NodeJS.ProcessEnv,
   *   fetchImpl?: typeof fetch,
   *   modrinth?: import('./modrinth.js').ModrinthClient,
   *   curseForge?: false | { mode?: 'mcim'|'official', apiKey?: string|null },
   *   catalog?: Catalog,
   *   ai?: { complete: (input: { system: string, prompt: string, maxTokens?: number, signal?: AbortSignal }) => Promise<string>, model?: () => unknown } | null,
   *   maxDownloadBytes?: number,
   *   maxArchiveBytes?: number,
   *   concurrency?: number,
   *   now?: () => Date,
   * }} [options]
   */
  constructor(options = {}) {
    this.env = options.env ?? process.env;
    this.dataDir = options.dataDir ?? join(this.env.DSH_HOME ?? join(homedir(), '.dsh'), 'pclbox');
    this.settingsPath = join(this.dataDir, 'settings.json');
    this.statePath = join(this.dataDir, 'state.json');
    this.translationsPath = join(this.dataDir, 'translations.json');
    this.updateCachePath = join(this.dataDir, 'update-check.json');
    this.addonLinksPath = join(this.dataDir, 'addon-links.json');
    this._addonLinks = null;
    this.aiCachePath = join(this.dataDir, 'ai-cache.json');
    this._aiCache = null;
    this.learnedAliasesPath = join(this.dataDir, 'learned-aliases.json');
    this._learnedAliases = null;
    this.snapshotsDir = join(this.dataDir, SNAPSHOT_DIR_NAME);
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch;
    this.githubClient = options.githubClient ?? new GitHubReleaseClient({
      fetchImpl: options.githubFetchImpl ?? this.fetchImpl,
      token: this.env.GITHUB_TOKEN ?? null,
    });
    this._explicitCatalog = options.catalog ?? null;
    this._injectedModrinth = options.modrinth ?? null;
    this._injectedCurseForge = options.curseForge;
    this.ai = options.ai ?? null;
    this.web = options.web ?? null;
    this.chooseDirectoryImpl = options.chooseDirectoryImpl ?? null;
    this.useProxyDownloads = options.useProxyDownloads ?? (options.fetchImpl === undefined);
    this.lifecycle = new AbortController();
    this.maxDownloadBytes = options.maxDownloadBytes ?? DEFAULT_MAX_DOWNLOAD_BYTES;
    this.maxArchiveBytes = options.maxArchiveBytes ?? DEFAULT_MAX_ARCHIVE_BYTES;
    this.concurrency = Math.max(1, options.concurrency ?? DEFAULT_CONCURRENCY);
    this.solverLimits = {
      ...DEFAULT_SOLVER_LIMITS,
      maxFallbackDownloads: 24,
      ...(options.solverLimits ?? {}),
    };
    this.settings = copySettings(DEFAULT_SETTINGS);
    this.state = { version: 1, targets: {} };
    this.jobs = new Map();
    this.activeJob = null;
    this._exclusiveOp = null;
    this.planCache = new Map();
    this.aiRepairPlans = new Map();
    this.addonSearchCache = new Map();
    this.modJarInfoCache = new Map();
    this.lastUpdateCheck = null;
    this.translations = {};
    this.searchPlanCache = new Map();
    this.catalog = this._makeCatalog('auto');
    this._initPromise = null;
    this._writeChain = Promise.resolve();
  }

  /** Aborts active downloads when DSH disposes/reloads this plugin instance. */
  dispose() {
    this.lifecycle.abort(new Error('Block Workshop service disposed'));
  }

  /** Opens the host folder picker and reports what Minecraft structure it contains. */
  async chooseDirectory() {
    const selected = await (this.chooseDirectoryImpl ?? chooseDirectoryDialog)();
    if (!selected) return { path: null, inspection: null };
    const inspection = await inspectGameDir(selected);
    return { path: inspection.path, inspection };
  }

  /** Runs a bounded deep scan for game directories and returns only existing usable folders. */
  async scanGameDirs() {
    const installations = await discoverGameDirs(this.env, { deep: true });
    return { installations: installations.filter((item) => item.exists && item.valid && item.versionCount > 0), scannedAt: nowIso() };
  }

  _makeCatalog(mode) {
    if (this._explicitCatalog) return this._explicitCatalog;
    let cf;
    if (this._injectedCurseForge !== undefined) {
      cf = this._injectedCurseForge;
    } else {
      const key = this.env.CURSEFORGE_API_KEY?.trim();
      if (mode === 'mcim') cf = { mode: 'mcim' };
      else if (mode === 'off') cf = false;
      else cf = key ? { mode: 'official', apiKey: key } : false;
    }
    return new Catalog({
      fetchImpl: this.fetchImpl,
      env: this.env,
      modrinth: this._injectedModrinth ?? undefined,
      curseForge: cf,
    });
  }

  /** Loads persisted settings and managed entries once. */
  init() {
    this._initPromise ??= (async () => {
      await mkdir(this.dataDir, { recursive: true });
      const rawSettings = await readJsonFile(this.settingsPath, {});
      const next = copySettings(DEFAULT_SETTINGS);
      if (rawSettings && typeof rawSettings === 'object' && !Array.isArray(rawSettings)) {
        if (typeof rawSettings.gameDir === 'string' && rawSettings.gameDir.trim()) next.gameDir = resolve(rawSettings.gameDir);
        if (typeof rawSettings.versionId === 'string' && rawSettings.versionId.trim()) next.versionId = rawSettings.versionId;
        if (ISOLATION_MODES.includes(rawSettings.isolationMode)) next.isolationMode = rawSettings.isolationMode;
        if (typeof rawSettings.autoDependencies === 'boolean') next.autoDependencies = rawSettings.autoDependencies;
        if (typeof rawSettings.allowBetaVersions === 'boolean') next.allowBetaVersions = rawSettings.allowBetaVersions;
        if (CURSE_FORGE_MODES.has(rawSettings.curseForgeMode)) next.curseForgeMode = rawSettings.curseForgeMode;
      }
      this.settings = next;
      const rawState = await readJsonFile(this.statePath, null);
      if (rawState && typeof rawState === 'object' && rawState.targets && typeof rawState.targets === 'object') {
        this.state = { version: 1, targets: rawState.targets };
        for (const bucket of Object.values(this.state.targets)) {
          if (!bucket || typeof bucket !== 'object') continue;
          if (!Array.isArray(bucket.entries)) bucket.entries = [];
        }
      }
      const rawTranslations = await readJsonFile(this.translationsPath, null);
      if (rawTranslations && typeof rawTranslations === 'object' && !Array.isArray(rawTranslations)) {
        this.translations = rawTranslations;
      }
      const rawUpdateCache = await readJsonFile(this.updateCachePath, null);
      if (rawUpdateCache?.version === UPDATE_CHECK_CACHE_VERSION && rawUpdateCache.result && typeof rawUpdateCache.result === 'object') {
        this.lastUpdateCheck = rawUpdateCache.result;
      }
      if (!this._explicitCatalog) this.catalog = this._makeCatalog(this.settings.curseForgeMode);
    })().catch((error) => {
      this._initPromise = null;
      throw error;
    });
    return this._initPromise;
  }

  _assertNotBusy(ignoreOp = null) {
    if (this.activeJob || (this._exclusiveOp && this._exclusiveOp !== ignoreOp)) {
      throw new PclBoxError('BUSY', '已有安装或更新任务在运行，请等待当前任务完成。', { status: 409 });
    }
  }

  async _withExclusiveOp(label, fn) {
    this._assertNotBusy();
    const token = { id: randomUUID(), label };
    this._exclusiveOp = token;
    try {
      return await fn(token);
    } finally {
      if (this._exclusiveOp === token) this._exclusiveOp = null;
    }
  }

  _bucket(gameDir, create = false) {
    const key = bucketKey(gameDir);
    let bucket = this.state.targets[key];
    if (!bucket && create) {
      bucket = { gameDir: resolve(gameDir), entries: [] };
      this.state.targets[key] = bucket;
    }
    return bucket ?? null;
  }

  _queueStateSave() {
    const snapshot = toJsonSafe(this.state);
    const next = this._writeChain.catch(() => {}).then(() => atomicWriteJson(this.statePath, snapshot));
    this._writeChain = next;
    return next;
  }

  _queueUpdateCacheWrite(result) {
    const payload = { version: UPDATE_CHECK_CACHE_VERSION, result: result ? toJsonSafe(result) : null };
    const next = this._writeChain.catch(() => {}).then(() => atomicWriteJson(this.updateCachePath, payload));
    this._writeChain = next;
    return next;
  }

  async _invalidateUpdateCheck() {
    this.lastUpdateCheck = null;
    await this._queueUpdateCacheWrite(null);
  }

  _freshUpdateCheck(target) {
    const cached = this.lastUpdateCheck;
    if (!cached || cached.fingerprint !== target.fingerprint) return null;
    const checkedMs = Date.parse(cached.checkedAt);
    if (!Number.isFinite(checkedMs)) return null;
    const age = Date.now() - checkedMs;
    if (age < 0 || age >= UPDATE_CHECK_CACHE_TTL_MS) return null;
    return cached;
  }

  _readSnapshotManifests() {
    return readSnapshotManifests(this.snapshotsDir);
  }

  _pruneSnapshots(keepIds = []) {
    return pruneSnapshots(this.snapshotsDir, keepIds);
  }

  /** Copies resource files, relevant config, and the managed resource inventory before a batch update. */
  _createSnapshot(target, bucket, options = {}) {
    return createSnapshot(this.snapshotsDir, target, bucket, options);
  }

  _readSnapshot(snapshotId) {
    return readSnapshot(this.snapshotsDir, snapshotId);
  }

  _assertSnapshotMatchesTarget(manifest, target) {
    return assertSnapshotMatchesTarget(manifest, target);
  }

  /** Lists rollback points that were made for the currently connected instance. */
  async listSnapshots(target = null) {
    const resolvedTarget = target ?? await this._resolveTargetFull();
    if (!resolvedTarget.valid) return [];
    const snapshots = await this._readSnapshotManifests();
    return snapshots
      .filter((snapshot) => (
        resolve(snapshot.manifest.gameDir) === resolve(resolvedTarget.gameDir)
        && resolve(snapshot.manifest.installRoot) === resolve(resolvedTarget.installRoot)
        && snapshot.manifest.versionId === resolvedTarget.versionId
      ))
      .map((snapshot) => publicSnapshot(snapshot.manifest));
  }

  _restoreSnapshotFiles(target, manifest, job) {
    return restoreSnapshotFiles(this.snapshotsDir, target, manifest, job);
  }

  _moveFile(source, destination) {
    return moveFile(source, destination);
  }

  /**
   * Automatically restores files and the managed inventory to an update snapshot
   * after a mid-update failure. Always writes a pre-rollback safety snapshot
   * first so a failed recovery never leaves the instance worse off.
   */
  async _autoRollbackUpdate(target, updateSnapshot, job) {
    let safetySnapshot = null;
    try {
      job.report({
        phaseKey: 'restoring',
        current: 0,
        total: SNAPSHOT_PATHS.length,
        item: '自动回滚',
        message: '更新中途失败，正在自动回滚到更新前状态',
        activeItems: [],
      });
      const snapshot = await this._readSnapshot(updateSnapshot.id);
      this._assertSnapshotMatchesTarget(snapshot.manifest, target);
      const bucket = this._bucket(target.gameDir, true);
      safetySnapshot = await this._createSnapshot(target, bucket, {
        reason: 'pre-rollback',
        label: `自动回滚「${snapshot.manifest.label || snapshot.id}」前安全快照`,
        keepIds: [snapshot.id],
      });
      await this._restoreSnapshotFiles(target, snapshot.manifest, job);
      const previousEntries = bucket.entries;
      bucket.entries = [
        ...bucket.entries.filter((entry) => !(SNAPSHOT_KINDS.has(entry.kind) && entryBelongsToTarget(entry, target))),
        ...toJsonSafe(snapshot.manifest.resourceEntries).filter((entry) => entryBelongsToTarget(entry, target)),
      ];
      try {
        await this._queueStateSave();
      } catch (saveError) {
        bucket.entries = previousEntries;
        throw saveError;
      }
      await this._invalidateUpdateCheck().catch(() => {});
      return { rolledBack: true, safetySnapshot, rollbackError: null };
    } catch (error) {
      return { rolledBack: false, safetySnapshot, rollbackError: asPclBoxError(error) };
    }
  }

  /**
   * Restores the resource directories and managed inventory captured before an
   * update. A fresh safety snapshot is written first, so the rollback itself is
   * reversible. Worlds and modpack version directories are intentionally untouched.
   */
  async restoreSnapshot(snapshotId) {
    await this.init();
    return this._withExclusiveOp('rollback', async (op) => {
      const target = await this._resolveTargetFull();
      this._requireValidTarget(target);
      const snapshot = await this._readSnapshot(snapshotId);
      this._assertSnapshotMatchesTarget(snapshot.manifest, target);
      return this._startJob('rollback', '回退到快照', async (job) => {
        const bucket = this._bucket(target.gameDir, true);
        const safety = await this._createSnapshot(target, bucket, {
          reason: 'pre-rollback',
          label: `回退到「${snapshot.manifest.label || snapshot.id}」前自动快照`,
          keepIds: [snapshot.id],
        });
        await this._restoreSnapshotFiles(target, snapshot.manifest, job);
        const previousEntries = bucket.entries;
        bucket.entries = [
          ...bucket.entries.filter((entry) => !(SNAPSHOT_KINDS.has(entry.kind) && entryBelongsToTarget(entry, target))),
          ...toJsonSafe(snapshot.manifest.resourceEntries).filter((entry) => entryBelongsToTarget(entry, target)),
        ];
        try {
          await this._queueStateSave();
        } catch (saveError) {
          bucket.entries = previousEntries;
          throw saveError;
        }
        await this._invalidateUpdateCheck();
        job.report({ phaseKey: 'finishing', current: SNAPSHOT_PATHS.length, total: SNAPSHOT_PATHS.length, message: '正在整理快照恢复结果', activeItems: [] });
        return {
          snapshot: publicSnapshot(snapshot.manifest),
          safetySnapshot: safety,
          restoredEntryCount: snapshot.manifest.resourceEntries.length,
        };
      }, { handoffOp: op });
    });
  }

  _settingsTargetKey() {
    return this.settings.gameDir ? bucketKey(this.settings.gameDir) : null;
  }

  _targetFingerprint(target) {
    return [target.versionId, target.minecraftVersion, target.loader, target.installRoot, this.settings.allowBetaVersions].join('|');
  }

  async _resolveTargetFull() {
    await this.init();
    const settings = this.settings;
    const result = {
      configured: Boolean(settings.gameDir),
      valid: false,
      gameDir: settings.gameDir,
      versionId: null,
      minecraftVersion: null,
      loader: null,
      shaderLoaders: [],
      isolated: false,
      installRoot: null,
      version: null,
      versions: [],
      error: null,
      fingerprint: '',
    };
    if (!settings.gameDir) return result;
    let info;
    try {
      info = await stat(settings.gameDir);
    } catch {
      result.error = 'DIRECTORY_NOT_FOUND';
      return result;
    }
    if (!info.isDirectory()) {
      result.error = 'NOT_A_DIRECTORY';
      return result;
    }
    const versions = await listVersions(settings.gameDir);
    result.versions = versions;
    if (versions.length === 0) {
      result.error = 'NO_VERSIONS';
      return result;
    }
    const selected = settings.versionId ? versions.find((version) => version.id === settings.versionId) : null;
    if (!selected) {
      result.error = 'VERSION_NOT_FOUND';
      return result;
    }
    const base = resolveInstallBase(settings.gameDir, selected, settings.isolationMode);
    result.valid = true;
    result.versionId = selected.id;
    result.version = selected;
    result.minecraftVersion = selected.minecraftVersion;
    result.loader = selected.loader;
    result.shaderLoaders = selected.shaderLoaders;
    result.isolated = base.isolated;
    result.installRoot = base.root;
    result.fingerprint = this._targetFingerprint(result);
    return result;
  }

  _requireValidTarget(target) {
    if (target.valid) return target;
    if (!target.configured) {
      throw new PclBoxError('TARGET_REQUIRED', '还没有连接 Minecraft 游戏目录。请先在「实例配置」里选择 .minecraft 目录和版本。');
    }
    const messages = {
      DIRECTORY_NOT_FOUND: '配置的 Minecraft 游戏目录不存在，请在「实例配置」里重新选择。',
      NOT_A_DIRECTORY: '配置的游戏路径不是目录，请重新选择 .minecraft 文件夹。',
      NO_VERSIONS: '这个 .minecraft 目录里没有可用版本，请先用 PCL2、HMCL 或官方启动器安装一个版本。',
      VERSION_NOT_FOUND: '配置的游戏版本不存在，请在「实例配置」里重新选择版本。',
    };
    throw new PclBoxError('TARGET_INVALID', messages[target.error] ?? '当前 Minecraft 实例不可用，请检查实例配置。', {
      details: { reason: target.error },
    });
  }

  _publicInstalledEntry(entry, exists = true) {
    return {
      id: entry.id,
      kind: entry.kind,
      projectId: entry.projectId ?? null,
      projectSlug: entry.projectSlug ?? null,
      versionId: entry.versionId ?? null,
      title: entry.title,
      versionNumber: entry.versionNumber ?? null,
      versionName: entry.versionName ?? null,
      versionType: entry.versionType ?? null,
      fileName: entry.fileName ?? null,
      relativePath: entry.relPath,
      fileSize: entry.fileSize ?? null,
      sha1: entry.sha1 ?? null,
      source: entry.source ?? 'modrinth',
      sourceUrl: entry.sourceUrl ?? null,
      externalSource: entry.externalSource ? toJsonSafe(entry.externalSource) : null,
      installedAt: entry.installedAt ?? null,
      updatedAt: entry.updatedAt ?? null,
      previousVersionId: entry.previousVersionId ?? null,
      packId: entry.packId ?? null,
      disabled: Boolean(entry.disabled),
      disabledAt: entry.disabledAt ?? null,
      exists,
    };
  }

  async _decorateEntries(entries, gameDir) {
    const result = [];
    for (const entry of entries) {
      const file = resolve(gameDir, entry.relPath);
      const exists = isPathInside(gameDir, file) && (await pathExists(file));
      result.push(this._publicInstalledEntry(entry, exists));
    }
    result.sort((left, right) => String(right.updatedAt ?? '').localeCompare(String(left.updatedAt ?? '')));
    return result;
  }

  /**
   * Adopts every untracked local mod, shader, and resource pack. Files matching
   * a Modrinth SHA-1 gain a remote identity and update checking; unmatched files
   * are recorded as local inventory with no remote link. Files are never moved.
   */
  async adoptExisting(options = {}) {
    await this.init();
    return this._withExclusiveOp('adopt', async () => {
    const target = await this._resolveTargetFull();
    this._requireValidTarget(target);
    const bucket = this._bucket(target.gameDir, true);
    const previousEntries = bucket.entries.slice();
    const tracked = new Set(bucket.entries.filter((entry) => entryBelongsToTarget(entry, target)).map((entry) => entry.relPath));
    const candidates = [];
    let truncated = false;
    for (const kind of ['mod', 'shader', 'resourcepack']) {
      const files = await listRegularFiles(join(target.installRoot, KIND_META[kind].dir));
      for (const file of files) {
        if (!extensionAllowed(kind, file.name)) continue;
        const relPath = posixRelative(target.gameDir, file.path);
        if (tracked.has(relPath)) continue;
        if (candidates.length >= 200) {
          truncated = true;
          break;
        }
        candidates.push({ kind, file, relPath });
      }
      if (truncated) break;
    }
    if (candidates.length === 0) return { adopted: [], unrecognized: [], scanned: 0, truncated };
    const hashOutcomes = await this._runPool(candidates, Math.min(8, Math.max(this.concurrency, 6)), async (candidate) => {
      const [info, hashes] = await Promise.all([stat(candidate.file.path), hashFile(candidate.file.path)]);
      return { ...candidate, size: info.size, sha1: hashes.sha1, sha512: hashes.sha512 };
    });
    const failedHash = hashOutcomes.find((outcome) => !outcome.ok);
    if (failedHash) throw failedHash.error;
    const hashed = hashOutcomes.map((outcome) => outcome.value);
    const hashChunks = [];
    for (let index = 0; index < hashed.length; index += 100) {
      hashChunks.push(hashed.slice(index, index + 100).map((item) => item.sha1));
    }
    const lookupOutcomes = await this._runPool(hashChunks, 4, (chunk) => this.catalog.getVersionsByHashes(chunk, 'sha1', options.signal));
    const lookup = {};
    for (const outcome of lookupOutcomes) {
      if (!outcome.ok) throw outcome.error;
      Object.assign(lookup, outcome.value ?? {});
    }
    const projectIds = [...new Set(Object.values(lookup ?? {}).map((version) => version.project_id).filter(Boolean))];
    const projects = projectIds.length > 0 ? await this.catalog.getProjects(projectIds, options.signal) : [];
    const projectMap = new Map(projects.map((project) => [project.id, project]));
    const adopted = [];
    const recognized = [];
    const local = [];
    const unrecognized = [];
    const timestamp = nowIso();
    for (const item of hashed) {
      const version = lookup?.[item.sha1];
      if (!version || !version.project_id) {
        // Local-only builds (GitHub releases, CurseForge files not indexed by
        // Modrinth, loader-hybrid drops) still belong in the inventory so they
        // can be backed up, removed, and included in compatibility preflight.
        let title = item.file.name.replace(/\.[^.]+$/u, '');
        let versionNumber = null;
        if (item.kind === 'mod') {
          try {
            const info = readModJarInfo(await readFile(item.file.path), item.file.name);
            const primary = info.mods.find((mod) => !mod.nested) ?? info.mods[0];
            if (primary) {
              title = primary.name || primary.id || title;
              versionNumber = primary.version || null;
            }
          } catch {
            // A non-zip or unreadable jar is still tracked by its filename and hashes.
          }
        }
        const entry = {
          id: randomUUID(),
          kind: item.kind,
          projectId: null,
          projectSlug: null,
          versionId: null,
          title,
          versionNumber,
          versionName: null,
          versionType: null,
          fileName: item.file.name,
          relPath: item.relPath,
          fileSize: item.size,
          sha1: item.sha1,
          sha512: item.sha512,
          source: 'local',
          adopted: true,
          installedAt: timestamp,
          updatedAt: timestamp,
          previousVersionId: null,
          packId: null,
        };
        bucket.entries.push(entry);
        const pub = this._publicInstalledEntry(entry, true);
        adopted.push(pub);
        local.push(pub);
        continue;
      }
      const project = projectMap.get(version.project_id);
      const entry = {
        id: randomUUID(),
        kind: item.kind,
        projectId: version.project_id,
        projectSlug: project?.slug ?? null,
        versionId: version.id,
        title: project?.title ?? version.project_id,
        versionNumber: version.version_number ?? null,
        versionName: version.name ?? null,
        versionType: version.version_type ?? null,
        publishedAt: version.date_published ?? null,
        fileName: item.file.name,
        relPath: item.relPath,
        fileSize: item.size,
        sha1: item.sha1,
        sha512: item.sha512,
        source: 'modrinth',
        adopted: true,
        installedAt: timestamp,
        updatedAt: timestamp,
        previousVersionId: null,
        packId: null,
      };
      bucket.entries.push(entry);
      const pub = this._publicInstalledEntry(entry, true);
      adopted.push(pub);
      recognized.push(pub);
    }
    if (adopted.length > 0) {
      try {
        await this._queueStateSave();
      } catch (saveError) {
        bucket.entries = previousEntries;
        throw saveError;
      }
      await this._invalidateUpdateCheck();
    }
    return { adopted, recognized, local, unrecognized, scanned: hashed.length, truncated };
    });
  }

  async _inventorySummary(target, entries) {
    if (!target.valid) return { mods: { total: 0, tracked: 0 }, shaders: { total: 0, tracked: 0 }, resourcepacks: { total: 0, tracked: 0 }, worlds: { total: 0, tracked: 0 } };
    const trackedByKind = new Map();
    for (const entry of entries) trackedByKind.set(entry.kind, (trackedByKind.get(entry.kind) ?? 0) + 1);
    const counts = {};
    for (const [key, kind] of [['mods', 'mod'], ['shaders', 'shader'], ['resourcepacks', 'resourcepack']]) {
      const files = (await listRegularFiles(join(target.installRoot, KIND_META[kind].dir)))
        .filter((file) => extensionAllowed(kind, file.name));
      let total = files.length;
      if (kind === 'mod') {
        // A disabled mod keeps its ledger entry but no longer ends in `.jar`, so count
        // the still-present disabled files here and keep "tracked / total" consistent.
        for (const entry of entries) {
          if (entry.kind === 'mod' && entry.disabled && await pathExists(resolve(target.gameDir, entry.relPath))) {
            total += 1;
          }
        }
      }
      counts[key] = { total, tracked: trackedByKind.get(kind) ?? 0 };
    }
    const worldDirs = [];
    try {
      const saves = await readdir(join(target.gameDir, 'saves'), { withFileTypes: true });
      for (const entry of saves) {
        if (entry.isDirectory() && !entry.name.startsWith('.') && (await pathExists(join(target.gameDir, 'saves', entry.name, 'level.dat')))) {
          worldDirs.push(entry.name);
        }
      }
    } catch {
      // A missing saves directory is equivalent to zero installed worlds.
    }
    counts.worlds = { total: worldDirs.length, tracked: trackedByKind.get('world') ?? 0 };
    return counts;
  }

  /** Returns everything the Web panel needs for its initial render. */
  async getBootstrap() {
    await this.init();
    const target = await this._resolveTargetFull();
    const installations = await discoverGameDirs(this.env);
    if (this.settings.gameDir && !installations.some((item) => resolve(item.path) === resolve(this.settings.gameDir))) {
      const inspection = await inspectGameDir(this.settings.gameDir);
      installations.unshift({ ...inspection, versionCount: inspection.versions.length });
    }
    const bucket = target.gameDir ? this._bucket(target.gameDir, false) : null;
    const entries = target.valid
      ? (bucket?.entries ?? []).filter((entry) => entryBelongsToTarget(entry, target))
      : [];
    const installed = target.gameDir ? await this._decorateEntries(entries, target.gameDir) : [];
    const inventory = await this._inventorySummary(target, entries);
    const cachedUpdates = this._freshUpdateCheck(target);
    const snapshots = target.valid ? await this.listSnapshots(target) : [];
    const jobs = [...this.jobs.values()]
      .sort((left, right) => String(right.createdAt).localeCompare(String(left.createdAt)))
      .slice(0, 8)
      .map((job) => this._publicJob(job));
    return {
      app: { id: APP_ID, version: APP_VERSION },
      settings: copySettings(this.settings),
      target: publicTarget(target),
      installations,
      installed,
      inventory,
      snapshots,
      updates: cachedUpdates ? toJsonSafe(cachedUpdates) : null,
      jobs,
      sources: this.catalog.sourceInfo(),
      ai: { available: this._aiAvailable() },
    };
  }

  /** Reads candidate game directories without saving the selection. */
  async inspectPath(inputPath) {
    await this.init();
    const resolved = resolveUserPath(inputPath);
    const inspection = await inspectGameDir(resolved);
    return {
      ...inspection,
      versionCount: inspection.versions.length,
      defaultPath: commonGameDirs(this.env)[0] ?? null,
    };
  }

  /** Persists instance selection and installer preferences. */
  async setSettings(patch) {
    await this.init();
    return this._withExclusiveOp('config', async () => {
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
      throw new PclBoxError('INVALID_SETTINGS', '配置数据格式无效。');
    }
    for (const key of Object.keys(patch)) {
      if (!SETTING_KEYS.has(key)) throw new PclBoxError('INVALID_SETTINGS', `未知配置项：${key}`);
    }
    const next = copySettings(this.settings);
    if ('isolationMode' in patch) {
      if (!ISOLATION_MODES.includes(patch.isolationMode)) throw new PclBoxError('INVALID_SETTINGS', '目录隔离模式无效。');
      next.isolationMode = patch.isolationMode;
    }
    if ('autoDependencies' in patch) {
      if (typeof patch.autoDependencies !== 'boolean') throw new PclBoxError('INVALID_SETTINGS', '自动安装依赖必须是布尔值。');
      next.autoDependencies = patch.autoDependencies;
    }
    if ('allowBetaVersions' in patch) {
      if (typeof patch.allowBetaVersions !== 'boolean') throw new PclBoxError('INVALID_SETTINGS', '版本通道设置必须是布尔值。');
      next.allowBetaVersions = patch.allowBetaVersions;
    }
    if ('curseForgeMode' in patch) {
      if (!CURSE_FORGE_MODES.has(patch.curseForgeMode)) throw new PclBoxError('INVALID_SETTINGS', '下载源模式无效。');
      next.curseForgeMode = patch.curseForgeMode;
    }
    let directoryChanged = false;
    if ('gameDir' in patch) {
      if (patch.gameDir === null || patch.gameDir === '') {
        directoryChanged = Boolean(next.gameDir);
        next.gameDir = null;
        next.versionId = null;
      } else {
        if (typeof patch.gameDir !== 'string') throw new PclBoxError('INVALID_SETTINGS', '游戏目录必须是路径字符串。');
        const resolved = resolveUserPath(patch.gameDir);
        let info;
        try {
          info = await stat(resolved);
        } catch {
          throw new PclBoxError('GAME_DIR_NOT_FOUND', '找不到这个游戏目录，请检查路径。');
        }
        if (!info.isDirectory()) throw new PclBoxError('GAME_DIR_NOT_FOUND', '所选路径不是目录，请选择 .minecraft 文件夹。');
        directoryChanged = !next.gameDir || bucketKey(next.gameDir) !== bucketKey(resolved);
        next.gameDir = resolved;
        if (directoryChanged) next.versionId = null;
      }
    }
    if ('versionId' in patch && next.gameDir) {
      if (patch.versionId !== null && typeof patch.versionId !== 'string') {
        throw new PclBoxError('INVALID_SETTINGS', '版本 ID 必须是字符串。');
      }
      next.versionId = patch.versionId || null;
    }
    if (next.gameDir && !next.versionId) {
      const versions = await listVersions(next.gameDir);
      next.versionId = versions[0]?.id ?? null;
    }
    if (next.gameDir && next.versionId) {
      const versions = await listVersions(next.gameDir);
      if (!versions.some((version) => version.id === next.versionId)) {
        throw new PclBoxError('VERSION_NOT_FOUND', '所选游戏版本不在这个目录中，请重新选择。');
      }
    }
    await atomicWriteJson(this.settingsPath, next);
    this.settings = next;
    if (!this._explicitCatalog && this._injectedCurseForge === undefined) this.catalog = this._makeCatalog(next.curseForgeMode);
    await this._invalidateUpdateCheck();
    return copySettings(next);
    });
  }

  _sourceFilter(sources) {
    if (!Array.isArray(sources)) return undefined;
    const allowed = new Set(['modrinth', 'curseforge']);
    const selected = [...new Set(sources.filter((item) => typeof item === 'string' && allowed.has(item)))];
    return selected.length > 0 ? selected : undefined;
  }

  _aiAvailable() {
    if (!this.ai) return false;
    return typeof this.ai.isAvailable === 'function' ? Boolean(this.ai.isAvailable()) : Boolean(this.ai.complete);
  }

  async _loadAiCache() {
    if (!this._aiCache) {
      const raw = await readJsonFile(this.aiCachePath, null);
      this._aiCache = raw && typeof raw === 'object' && raw.entries && typeof raw.entries === 'object'
        ? { version: 1, entries: raw.entries }
        : { version: 1, entries: {} };
    }
    return this._aiCache;
  }

  async _saveAiCache() {
    if (!this._aiCache) return;
    try {
      const write = this._writeChain.catch(() => {}).then(() => atomicWriteJson(this.aiCachePath, this._aiCache));
      this._writeChain = write;
      await write;
    } catch {
      // AI cache persistence is best-effort and must never break the request.
    }
  }

  _aiCacheKey(label, system, prompt) {
    let model = '';
    try {
      model = JSON.stringify(this.ai?.model?.() ?? '');
    } catch {
      model = '';
    }
    return createHash('sha256').update(`${label}\u0000${model}\u0000${system}\u0000${prompt}`).digest('hex');
  }

  async _loadLearnedAliases() {
    if (!this._learnedAliases) {
      const raw = await readJsonFile(this.learnedAliasesPath, null);
      this._learnedAliases = raw && typeof raw === 'object' && raw.entries && typeof raw.entries === 'object'
        ? { version: 1, entries: raw.entries }
        : { version: 1, entries: {} };
    }
    return this._learnedAliases;
  }

  async _saveLearnedAliases() {
    if (!this._learnedAliases) return;
    try {
      const write = this._writeChain.catch(() => {}).then(() => atomicWriteJson(this.learnedAliasesPath, this._learnedAliases));
      this._writeChain = write;
      await write;
    } catch {
      // Learned alias persistence is best-effort.
    }
  }

  _learnedAliasKey(kind, text) {
    return `${kind}|${String(text ?? '').trim().toLowerCase().replace(/\s+/gu, ' ')}`;
  }

  /**
   * Looks up a previously AI-interpreted search request. Good interpretations
   * are distilled into a persistent "learned translation library"; reusing
   * one costs zero tokens and works even after a restart.
   */
  async _learnedSearchPlan(kind, text) {
    const store = await this._loadLearnedAliases();
    const entry = store.entries[this._learnedAliasKey(kind, text)];
    if (!entry || !Array.isArray(entry.keywords) || entry.keywords.length === 0) return null;
    entry.uses = (Number(entry.uses) || 0) + 1;
    entry.lastUsedAt = Date.now();
    await this._saveLearnedAliases();
    return {
      keywords: entry.keywords,
      summaryZh: entry.summaryZh ?? '',
      summaryEn: entry.summaryEn ?? '',
      aiMode: 'learned',
      learnedAt: entry.createdAt ?? null,
    };
  }

  async _rememberSearchPlan(kind, text, plan) {
    if (!plan || plan.aiMode !== 'llm' || !Array.isArray(plan.keywords)) return;
    const keywords = plan.keywords
      .filter((keyword) => typeof keyword === 'string' && keyword.trim())
      .map((keyword) => keyword.trim().slice(0, 90))
      .slice(0, 3);
    if (keywords.length === 0) return;
    const store = await this._loadLearnedAliases();
    const key = this._learnedAliasKey(kind, text);
    const existing = store.entries[key];
    const now = Date.now();
    store.entries[key] = {
      keywords,
      summaryZh: plan.summaryZh ?? '',
      summaryEn: plan.summaryEn ?? '',
      createdAt: existing?.createdAt ?? now,
      lastUsedAt: now,
      uses: Number(existing?.uses) || 0,
    };
    const keys = Object.keys(store.entries);
    if (keys.length > 500) {
      keys
        .sort((a, b) => (Number(store.entries[a]?.lastUsedAt) || 0) - (Number(store.entries[b]?.lastUsedAt) || 0))
        .slice(0, keys.length - 500)
        .forEach((oldKey) => { delete store.entries[oldKey]; });
    }
    await this._saveLearnedAliases();
  }

  _pruneAiCache(cache) {
    const entries = Object.entries(cache.entries);
    if (entries.length <= 300) return;
    entries.sort((a, b) => (Number(b[1].lastUsedAt) || 0) - (Number(a[1].lastUsedAt) || 0));
    cache.entries = Object.fromEntries(entries.slice(0, 300));
  }

  /**
   * Persistent, model-aware cache for reusable AI results: search planning,
   * pack/tuning recommendations and source matching. Safety-critical calls
   * (crash diagnosis) bypass it and always read fresh evidence.
   */
  async _aiCachedComplete({ label = 'general', system, prompt, maxTokens, signal, ttlMs = 30 * 24 * 60 * 60 * 1000 } = {}) {
    if (!this.ai?.complete) throw new PclBoxError('AI_UNAVAILABLE', '当前 DSH 没有可用的默认模型。');
    const cache = await this._loadAiCache();
    const key = this._aiCacheKey(label, system ?? '', prompt ?? '');
    const now = Date.now();
    const entry = cache.entries[key];
    if (entry && typeof entry.value === 'string' && (!entry.expiresAt || entry.expiresAt > now)) {
      entry.lastUsedAt = now;
      entry.hits = (Number(entry.hits) || 0) + 1;
      await this._saveAiCache();
      return entry.value;
    }
    const value = await this.ai.complete({ system, prompt, maxTokens, signal });
    if (typeof value === 'string') {
      cache.entries[key] = {
        label,
        createdAt: now,
        lastUsedAt: now,
        hits: 0,
        expiresAt: now + ttlMs,
        value,
      };
      this._pruneAiCache(cache);
      await this._saveAiCache();
    }
    return value;
  }

  async _interpretQuery({ kind, query, target, signal, forceAi = false }) {
    const text = trimString(query, 400);
    if (!text) return { keywords: [''], summaryZh: '', summaryEn: '', aiMode: 'off' };
    const localPlan = localAliasSearchPlan(kind, text);
    if (localPlan) return localPlan;
    const learnedPlan = await this._learnedSearchPlan(kind, text);
    if (learnedPlan) return learnedPlan;
    if (!forceAi && !containsCjk(text)) return { keywords: [text], summaryZh: '', summaryEn: '', aiMode: 'off' };
    const cacheKey = `${kind}|${text}|${target?.minecraftVersion ?? ''}|${target?.loader ?? ''}|${this._aiAvailable() ? 'ai' : 'local'}|${forceAi ? 'force' : 'auto'}`;
    if (this.searchPlanCache.has(cacheKey)) return this.searchPlanCache.get(cacheKey);
    let plan = null;
    let aiError = null;
    if (this._aiAvailable()) {
      const system = [
        'You translate Minecraft resource search requests for Modrinth and CurseForge.',
        'Return only one JSON object with exactly these keys: keywords (array of 1 to 3 short English search queries), summary_zh (one concise Simplified Chinese sentence describing what the user wants), summary_en (the same in English).',
        'Keywords must be English, contain no sites or URLs, and contain no code fences. Keep them short. Do not invent project names unless very confident.',
        'If the resource type is modpack or shader, include that word naturally in the first keyword.',
      ].join(' ');
      const prompt = JSON.stringify({ query: text, resource_type: kind, minecraft_version: target?.minecraftVersion ?? null, loader: target?.loader ?? null });
      try {
        const raw = await this._aiCachedComplete({ label: 'search-plan', system, prompt, maxTokens: 1000, signal });
        plan = normalizeSearchPlan(extractJsonObject(raw), text);
        if (!plan) aiError = 'AI 返回内容无法解析。';
      } catch (error) {
        if (signal?.aborted) throw new PclBoxError('ABORTED', '操作已取消。', { status: 499 });
        aiError = asPclBoxError(error).message;
      }
    }
    if (!plan) {
      plan = heuristicSearchPlan(kind, text);
      if (aiError) plan = { ...plan, aiError };
    } else if (plan.aiMode === 'llm') {
      await this._rememberSearchPlan(kind, text, plan);
    }
    this.searchPlanCache.set(cacheKey, plan);
    if (this.searchPlanCache.size > 200) this.searchPlanCache.delete(this.searchPlanCache.keys().next().value);
    return plan;
  }

  async _runQueryPlan(kind, target, plan, { offset, limit, sort, sources, signal }) {
    const keywords = plan.keywords?.length ? plan.keywords : [''];
    let lastResult = null;
    const attempts = offset > 0 ? keywords.slice(0, 1) : keywords;
    for (let index = 0; index < attempts.length; index += 1) {
      const keyword = attempts[index];
      lastResult = await this.catalog.search({ kind, query: keyword, target, offset, limit, sort, sources }, signal);
      if ((lastResult.hits?.length ?? 0) > 0 || index === attempts.length - 1) return { ...lastResult, usedQuery: keyword };
    }
    return { ...(lastResult ?? { hits: [], total_hits: 0, sourcesUsed: [], sourceErrors: [] }), usedQuery: attempts[0] ?? '' };
  }

  /** Searches all enabled sources, auto-translating Chinese queries with the DSH model when available. */
  async search(kind, options = {}) {
    await this.init();
    if (kind === 'world') {
      throw new PclBoxError('WORLD_SEARCH_UNSUPPORTED', '世界存档请用 ZIP 导入；模组、光影、材质包和整合包支持多源搜索。');
    }
    if (!KIND_META[kind]?.projectType) throw new PclBoxError('INVALID_KIND', '不支持的资源类型。');
    const query = trimString(options.query, 400);
    const limit = Math.max(1, Math.min(Number(options.limit) || 18, 24));
    const offset = Math.max(0, Math.min(Number(options.offset) || 0, 10000));
    const sort = options.sort || 'relevance';
    const target = await this._resolveTargetFull();
    const sources = this._sourceFilter(options.sources);
    const plan = await this._interpretQuery({ kind, query, target, signal: options.signal });
    const result = await this._runQueryPlan(kind, target, plan, { offset, limit, sort, sources, signal: options.signal });
    return {
      kind,
      query,
      normalizedQuery: result.usedQuery ?? plan.keywords[0] ?? '',
      queryPlan: plan,
      hits: result.hits ?? [],
      total: result.total_hits ?? 0,
      offset,
      limit,
      provider: 'multi',
      sourcesUsed: result.sourcesUsed ?? [],
      sourceErrors: result.sourceErrors ?? [],
      sources: this.catalog.sourceInfo(),
      target: publicTarget(target),
    };
  }

  /** AI-assisted natural-language search across every enabled source. */
  async aiSearch(input = {}) {
    await this.init();
    const kind = input.kind;
    if (!KIND_META[kind]?.projectType || kind === 'world') {
      throw new PclBoxError('INVALID_KIND', 'AI 搜索支持模组、光影、材质包和整合包。');
    }
    const query = trimString(input.query, 500);
    if (!query) throw new PclBoxError('INVALID_REQUEST', '请先描述想找的内容。');
    const target = await this._resolveTargetFull();
    const sources = this._sourceFilter(input.sources);
    const limit = Math.max(1, Math.min(Number(input.limit) || 24, 24));
    const plan = await this._interpretQuery({ kind, query, target, signal: input.signal, forceAi: true });
    const result = await this._runQueryPlan(kind, target, plan, { offset: 0, limit, sort: 'relevance', sources, signal: input.signal });
    return {
      kind,
      query,
      normalizedQuery: result.usedQuery ?? plan.keywords[0] ?? '',
      queryPlan: plan,
      intent: plan,
      aiMode: plan.aiMode,
      aiAvailable: this._aiAvailable(),
      hits: result.hits ?? [],
      total: result.total_hits ?? 0,
      limit,
      provider: 'multi',
      sourcesUsed: result.sourcesUsed ?? [],
      sourceErrors: result.sourceErrors ?? [],
      sources: this.catalog.sourceInfo(),
      target: publicTarget(target),
    };
  }

  /**
   * AI-powered addon discovery for the mod install screen. The model proposes
   * addon-focused catalog queries, real candidates are filtered for this
   * instance, and the model summarizes their content from real descriptions.
   */
  async searchAddons(input = {}) {
    await this.init();
    const target = await this._resolveTargetFull();
    this._requireValidTarget(target);
    const result = await discoverAddonsDomain(this._updaterContext(), input);
    const searchId = this._registerAddonSearch(target, result.addons);
    return { ...result, searchId };
  }

  _registerAddonSearch(target, addons) {
    const searchId = randomUUID();
    this.addonSearchCache.set(searchId, {
      createdAt: Date.now(),
      target: {
        gameDir: target.gameDir,
        installRoot: target.installRoot,
        versionId: target.versionId,
      },
      items: new Map((addons ?? []).map((addon) => [addon.id, {
        projectId: addon.id,
        versionId: addon.versionId,
        title: addon.title,
        kind: 'mod',
      }])),
    });
    while (this.addonSearchCache.size > 12) this.addonSearchCache.delete(this.addonSearchCache.keys().next().value);
    return searchId;
  }

  async _loadAddonLinks() {
    if (!this._addonLinks) {
      const raw = await readJsonFile(this.addonLinksPath, null);
      this._addonLinks = raw && typeof raw === 'object' && raw.entries && typeof raw.entries === 'object'
        ? { version: 1, entries: raw.entries }
        : { version: 1, entries: {} };
    }
    return this._addonLinks;
  }

  async _saveAddonLinks() {
    if (!this._addonLinks) return;
    await atomicWriteJson(this.addonLinksPath, this._addonLinks);
  }

  /**
   * Returns AI-curated related addons for a specific mod, using a persistent
   * per-instance cache so reopening the detail dialog is instant. The first
   * open (or refresh: true) asks the model to regenerate the list.
   */
  async relatedAddons(projectId, options = {}) {
    await this.init();
    const target = await this._resolveTargetFull();
    this._requireValidTarget(target);
    const id = validateProjectId(projectId);
    const rawProject = await this.catalog.getProject(id, options.signal);
    const kind = kindFromProjectType(rawProject.project_type);
    if (kind !== 'mod') {
      throw new PclBoxError('INVALID_REQUEST', '只有模组详情页支持关联附属模组。', { status: 400 });
    }
    const project = normalizeProject(rawProject);
    const cacheKey = `${project.id}:${target.minecraftVersion}:${target.loader}`;
    const store = await this._loadAddonLinks();
    const rawCached = store.entries[cacheKey] ?? null;
    const cachedEntry = rawCached?.cacheVersion === ADDON_LINKS_CACHE_VERSION ? rawCached : null;
    if (rawCached && !cachedEntry) {
      // Ranking/coverage schema changed: drop the old narrow list and rebuild.
      delete store.entries[cacheKey];
    }
    const maxAgeMs = 14 * 24 * 60 * 60 * 1000;
    const ageMs = cachedEntry ? Date.now() - Date.parse(cachedEntry.generatedAt ?? 0) : Infinity;
    let entry = cachedEntry;
    let refreshError = null;
    let servedFromCache = Boolean(cachedEntry) && !options.refresh && ageMs < maxAgeMs;
    if (!servedFromCache) {
      try {
        const result = await discoverAddonsDomain(this._updaterContext(), {
          query: `${project.title} 的附属模组`,
          baseHint: { id: project.id, slug: project.slug, title: project.title },
          signal: options.signal,
        });
        entry = {
          ...result,
          searchId: undefined,
          generatedAt: new Date().toISOString(),
          targetSignature: `${target.minecraftVersion}|${target.loader}|${target.versionId}`,
          baseProjectId: project.id,
          cacheVersion: ADDON_LINKS_CACHE_VERSION,
        };
        delete entry.searchId;
        store.entries[cacheKey] = entry;
        await this._saveAddonLinks();
        servedFromCache = false;
      } catch (error) {
        if (!cachedEntry) throw error;
        refreshError = asPclBoxError(error).message;
        servedFromCache = true;
      }
    }
    // Hide addons that have become installed (active or disabled) since the
    // cache was generated, so the detail tab never offers duplicates.
    const profile = await analyzeInstanceProfile(this._updaterContext(), target);
    const availableAddons = filterAvailableAddons(entry.addons ?? [], profile);
    const searchId = this._registerAddonSearch(target, availableAddons);
    return {
      ...entry,
      addons: availableAddons,
      total: availableAddons.length,
      searchId,
      cached: servedFromCache,
      stale: !servedFromCache && Boolean(refreshError),
      refreshError,
      baseProject: { id: project.id, title: project.title, slug: project.slug, iconUrl: project.iconUrl },
    };
  }

  /** Installs the selected addon candidates from a recent AI discovery result. */
  async installAddons(input = {}) {
    await this.init();
    const cached = this.addonSearchCache.get(String(input.searchId ?? ''));
    if (!cached) {
      throw new PclBoxError('ADDON_SEARCH_EXPIRED', '这个附属模组搜索结果已过期，请重新搜索后再安装。', { status: 404 });
    }
    const target = await this._resolveTargetFull();
    this._requireValidTarget(target);
    if (cached.target.gameDir !== target.gameDir
      || cached.target.installRoot !== target.installRoot
      || cached.target.versionId !== target.versionId) {
      throw new PclBoxError('PLAN_TARGET_CHANGED', '当前实例或游戏目录已变化，请重新搜索附属模组。', { status: 409 });
    }
    const projectIds = Array.isArray(input.projectIds) ? [...new Set(input.projectIds.map(String))] : [];
    const addItems = projectIds.map((id) => cached.items.get(id)).filter(Boolean);
    if (addItems.length === 0) {
      throw new PclBoxError('INVALID_REQUEST', '请先选择要安装的附属模组。', { status: 400 });
    }
    const started = await this.applyPackBuilder({ mode: 'modify', addItems });
    this.addonSearchCache.delete(String(input.searchId ?? ''));
    return started;
  }

  /** Translates a project introduction to Simplified Chinese with the configured DSH model and caches it. */
  async translateProject(projectRef, options = {}) {
    await this.init();
    const id = validateProjectId(projectRef);
    const raw = await this.catalog.getProject(id, options.signal);
    const project = normalizeProject(raw);
    if (!this._aiAvailable()) {
      return { available: false, translated: false, descriptionZh: '', bodyZh: '', cached: false, aiMode: 'off' };
    }
    const fullText = [project.description, project.body].filter(Boolean).join('\n\n').slice(0, 3600);
    if (!fullText) return { available: true, translated: false, descriptionZh: '', bodyZh: '', cached: false, aiMode: 'off' };
    const hash = createHash('sha1').update(fullText).digest('hex');
    const cacheKey = `${project.id}:${hash}`;
    if (this.translations[cacheKey]) return { ...this.translations[cacheKey], cached: true };
    const system = [
      'You translate Minecraft mod and modpack introductions into natural Simplified Chinese for a launcher UI.',
      'Keep mod names, commands, version numbers, and URLs accurate. Do not add claims or omit important caveats. Solely output one JSON object with keys description_zh and body_zh (strings); use empty strings for absent parts and preserve paragraph breaks.',
    ].join(' ');
    const prompt = JSON.stringify({ title: project.title, source: project.sourceLabel, description: project.description.slice(0, 500), body: project.body.slice(0, 1800) });
    let rawText;
    try {
      rawText = await this.ai.complete({ system, prompt, maxTokens: 6000, signal: options.signal });
    } catch (error) {
      if (options.signal?.aborted) throw new PclBoxError('ABORTED', '操作已取消。', { status: 499 });
      throw error;
    }
    if (!rawText) throw new PclBoxError('AI_FAILED', '模型没有返回中文简介内容。');
    const parsed = extractJsonObject(rawText);
    let descriptionZh = '';
    let bodyZh = '';
    if (parsed && typeof parsed.description_zh === 'string') {
      descriptionZh = parsed.description_zh.slice(0, 1400);
      bodyZh = typeof parsed.body_zh === 'string' ? parsed.body_zh.slice(0, 5000) : '';
    } else {
      bodyZh = rawText.slice(0, 5000);
    }
    const value = { available: true, translated: Boolean(descriptionZh || bodyZh), descriptionZh, bodyZh, aiMode: 'llm', translatedAt: nowIso() };
    if (value.translated) {
      this.translations[cacheKey] = value;
      const keys = Object.keys(this.translations);
      if (keys.length > 500) {
        for (const oldKey of keys.slice(0, keys.length - 500)) delete this.translations[oldKey];
      }
      const snapshot = toJsonSafe(this.translations);
      const write = this._writeChain.catch(() => {}).then(() => atomicWriteJson(this.translationsPath, snapshot));
      this._writeChain = write;
      await write;
    }
    return { ...value, cached: false };
  }

  /** Loads project details plus versions compatible with the selected instance. */
  async getProjectDetail(projectId, options = {}) {
    await this.init();
    const id = validateProjectId(projectId);
    const target = await this._resolveTargetFull();
    const rawProject = await this.catalog.getProject(id, options.signal);
    const kind = kindFromProjectType(rawProject.project_type);
    if (!kind) throw new PclBoxError('UNSUPPORTED_PROJECT_TYPE', `暂不支持这种 Modrinth 项目类型：${rawProject.project_type}`);
    const normalizedProject = normalizeProject(rawProject);
    const project = await (this.catalog.enrichProjectStats?.(normalizedProject, options.signal) ?? normalizedProject);
    // Modpacks can adapt to another installed instance in the same game directory, so the
    // full version list is needed to flag those versions as adaptable.
    const filters = target.valid && kind !== 'modpack' ? buildVersionFilters(kind, target) : {};
    let versions = await this.catalog.getProjectVersions(rawProject.id, filters, options.signal);
    versions = [...versions].sort((left, right) => Date.parse(right.date_published ?? 0) - Date.parse(left.date_published ?? 0));
    const compatible = versions.filter((version) => isVersionCompatible(version, target, kind));
    let latest = pickLatestCompatible(versions, target, kind, { allowBeta: this.settings.allowBetaVersions, preferBeta: this.settings.allowBetaVersions });
    const adaptableInstances = new Map();
    if (kind === 'modpack' && target.valid) {
      const siblings = (target.versions ?? []).filter((version) => (
        version.id !== target.versionId
        && typeof version.profilePath === 'string'
        && version.loader && version.loader !== 'vanilla'
      ));
      for (const version of versions) {
        if (isVersionCompatible(version, target, kind)) continue;
        for (const sibling of siblings) {
          const pseudo = { valid: true, minecraftVersion: sibling.minecraftVersion, loader: sibling.loader };
          if (!isVersionCompatible(version, pseudo, kind)) continue;
          adaptableInstances.set(version.id, {
            versionId: sibling.id,
            minecraftVersion: sibling.minecraftVersion,
            loader: sibling.loader,
          });
          break;
        }
      }
      if (!latest) {
        const byDateDesc = (left, right) => (Date.parse(right.date_published ?? '') || 0) - (Date.parse(left.date_published ?? '') || 0);
        const adaptableVersions = versions.filter((version) => adaptableInstances.has(version.id));
        const stable = adaptableVersions.filter((version) => version.version_type === 'release').sort(byDateDesc);
        const chosen = this.settings.allowBetaVersions ? [...adaptableVersions].sort(byDateDesc) : stable;
        latest = chosen[0] ?? null;
      }
    }
    return {
      kind,
      project,
      versions: versions.slice(0, 40).map((version) => ({
        ...normalizeVersion(version),
        compatible: isVersionCompatible(version, target, kind),
        adaptable: adaptableInstances.has(version.id),
        adaptableInstance: adaptableInstances.get(version.id) ?? null,
      })),
      compatibleCount: compatible.length,
      adaptableCount: adaptableInstances.size,
      suggestedVersionId: latest?.id ?? null,
      target: publicTarget(target),
      allowBetaVersions: this.settings.allowBetaVersions,
    };
  }

  _plannerContext() {
    return {
      init: () => this.init(),
      resolveTargetFull: () => this._resolveTargetFull(),
      requireValidTarget: (target) => this._requireValidTarget(target),
      catalog: this.catalog,
      ai: this.ai ? { ...this.ai, complete: (args) => this._aiCachedComplete({ label: 'planner-ai', ...args }) } : null,
      web: this.web,
      isAiAvailable: () => this._aiAvailable(),
      settings: this.settings,
      getBucket: (gameDir, create = false) => this._bucket(gameDir, create),
      downloadToTemp: (url, opts) => this._downloadToTemp(url, opts),
      verifyFileHashes: (actual, expected) => this._verifyFileHashes(actual, expected),
      validateDownloadUrl: (url, opts) => this._validateDownloadUrl(url, opts),
      maxArchiveBytes: this.maxArchiveBytes,
    };
  }

  _updaterContext() {
    return {
      init: () => this.init(),
      resolveTargetFull: () => this._resolveTargetFull(),
      requireValidTarget: (target) => this._requireValidTarget(target),
      getBucket: (gameDir, create = false) => this._bucket(gameDir, create),
      assertAllowedEntryRelPath: (entry) => this._assertAllowedEntryRelPath(entry),
      publicInstalledEntry: (entry, exists) => this._publicInstalledEntry(entry, exists),
      catalog: this.catalog,
      ai: this.ai,
      web: this.web,
      isAiAvailable: () => this._aiAvailable(),
      githubClient: this.githubClient,
      fetchImpl: this.fetchImpl,
      settings: this.settings,
      solverLimits: this.solverLimits,
      modJarInfoCache: this.modJarInfoCache,
      lifecycleSignal: this.lifecycle.signal,
      dataDir: this.dataDir,
      snapshotsDir: this.snapshotsDir,
      maxDownloadBytes: this.maxDownloadBytes,
      concurrency: this.concurrency,
      validateDownloadUrl: (url, opts) => this._validateDownloadUrl(url, opts),
      downloadToTemp: (url, opts) => this._downloadToTemp(url, opts),
      verifyFileHashes: (actual, expected) => this._verifyFileHashes(actual, expected),
      runPool: (items, limit, worker) => this._runPool(items, limit, worker),
      backupPath: (source, backupRoot, candidate, job) => this._backupPath(source, backupRoot, candidate, job),
      createSnapshot: (target, bucket, opts) => this._createSnapshot(target, bucket, opts),
      autoRollbackUpdate: (target, snapshot, job) => this._autoRollbackUpdate(target, snapshot, job),
      planInstall: (input, opts) => this.planInstall(input, opts),
      installPlan: (plan, job) => this._installPlan(plan, job),
      installResourceNodes: (plan, bucket, job) => this._installResourceNodes(plan, bucket, job),
      importWorld: (input, job, existing) => this._importWorld(input, job, existing),
      freshUpdateCheck: (target) => this._freshUpdateCheck(target),
      checkUpdates: (opts) => this.checkUpdates(opts),
      setLastUpdateCheck: (result) => { this.lastUpdateCheck = result; },
      queueUpdateCacheWrite: (result) => this._queueUpdateCacheWrite(result),
      queueStateSave: () => this._queueStateSave(),
      invalidateUpdateCheck: () => this._invalidateUpdateCheck(),
      cachedAiComplete: (args) => this._aiCachedComplete(args),
    };
  }

  _destination(kind, target, fileName) {
    return resolveDestination(kind, target, fileName);
  }

  _resourceNode(input) {
    return createResourceNode(input);
  }

  async _planResource(projectRaw, kind, selectedVersion, target, options = {}) {
    return planResourceDomain(projectRaw, kind, selectedVersion, target, this._plannerContext(), options);
  }

  async _planModpack(projectRaw, kind, selectedVersion, target, options = {}) {
    return planModpackDomain(projectRaw, kind, selectedVersion, target, this._plannerContext(), options);
  }

  _selectVersionForKind(projectRaw, kind, selectedVersion, target) {
    return selectVersionForKind(projectRaw, kind, selectedVersion, target, { allowBetaVersions: this.settings.allowBetaVersions });
  }

  /**
   * Builds a preview plan. Internal callers may pass non-enumerable options via planInstall.
   */
  async planInstall(input = {}, options = {}) {
    return planInstallDomain(input, this._plannerContext(), options);
  }

  /** Returns the browser-safe preview of an install. */
  async previewInstall(input = {}) {
    const plan = await this.planInstall(input);
    const planId = randomUUID();
    this.planCache.set(planId, { plan, createdAt: Date.now() });
    while (this.planCache.size > 20) this.planCache.delete(this.planCache.keys().next().value);
    return { ...publicPlan(plan), planId };
  }

  _publicJob(job) {
    return {
      id: job.id,
      type: job.type,
      label: job.label,
      status: job.status,
      createdAt: job.createdAt,
      startedAt: job.startedAt,
      updatedAt: job.updatedAt,
      finishedAt: job.finishedAt,
      progress: job.progress ? { ...job.progress } : null,
      message: job.message ?? null,
      result: job.result ? toJsonSafe(job.result) : null,
      error: job.error ? toJsonSafe(job.error) : null,
    };
  }

  _report(job, patch) {
    job.updatedAt = nowIso();
    job.progress = { ...(job.progress ?? {}), ...patch };
    if (typeof patch.message === 'string') job.message = patch.message;
  }

  _startJob(type, label, work, options = {}) {
    const handoffOp = options.handoffOp ?? null;
    this._assertNotBusy(handoffOp);
    const now = nowIso();
    const job = {
      id: randomUUID(),
      type,
      label,
      status: 'queued',
      createdAt: now,
      startedAt: null,
      updatedAt: now,
      finishedAt: null,
      progress: { phaseKey: 'queued', message: '等待开始…', current: 0, total: 0 },
      message: '等待开始…',
      result: null,
      error: null,
    };
    this.jobs.set(job.id, job);
    this.activeJob = job;
    if (handoffOp && this._exclusiveOp === handoffOp) this._exclusiveOp = null;
    job.report = (patch) => this._report(job, patch);
    job.promise = (async () => {
      job.status = 'running';
      job.startedAt = nowIso();
      job.updatedAt = job.startedAt;
      try {
        const result = await work(job);
        job.result = result ?? null;
        job.status = 'done';
        job.progress = { ...(job.progress ?? {}), phaseKey: 'done', message: job.message ?? '操作完成。' };
      } catch (error) {
        const normalized = asPclBoxError(error);
        job.status = 'error';
        job.error = normalized.toJSON();
        job.message = normalized.message;
        job.progress = { ...(job.progress ?? {}), phaseKey: 'error', message: normalized.message };
      } finally {
        job.finishedAt = nowIso();
        job.updatedAt = job.finishedAt;
        if (this.activeJob === job) this.activeJob = null;
        this._trimJobs();
      }
    })();
    return this._publicJob(job);
  }

  _trimJobs() {
    if (this.jobs.size <= JOB_HISTORY_LIMIT) return;
    for (const [id, job] of this.jobs) {
      if (this.jobs.size <= JOB_HISTORY_LIMIT) break;
      if (job.status === 'queued' || job.status === 'running') continue;
      this.jobs.delete(id);
    }
  }

  /** Returns a snapshot of one queued, running, or completed job. */
  getJob(jobId) {
    const job = this.jobs.get(String(jobId));
    if (!job) throw new PclBoxError('JOB_NOT_FOUND', '找不到这个后台任务。', { status: 404 });
    return this._publicJob(job);
  }

  /** Removes completed/failed jobs from the in-memory download history; an active job is kept. */
  clearFinishedJobs() {
    for (const [id, job] of this.jobs) {
      if (job.status !== 'queued' && job.status !== 'running') this.jobs.delete(id);
    }
    return [...this.jobs.values()]
      .sort((left, right) => String(right.createdAt).localeCompare(String(left.createdAt)))
      .map((job) => this._publicJob(job));
  }

  /** Waits for a job without blocking the HTTP event loop. */
  async waitForJob(jobId, options = {}) {
    const job = this.jobs.get(String(jobId));
    if (!job) throw new PclBoxError('JOB_NOT_FOUND', '找不到这个后台任务。', { status: 404 });
    const timeoutMs = options.timeoutMs ?? 10 * 60_000;
    const deadline = Date.now() + timeoutMs;
    while (job.status === 'queued' || job.status === 'running') {
      if (options.signal?.aborted) throw new PclBoxError('ABORTED', '等待任务已取消；后台任务会继续执行。', { status: 499 });
      if (Date.now() > deadline) throw new PclBoxError('JOB_TIMEOUT', '等待安装任务超时；可以在面板中查看后台任务进度。');
      await new Promise((resolvePromise) => setTimeout(resolvePromise, 100));
    }
    return this._publicJob(job);
  }

  _isTrustedResourceHost(host, allowForgeCdn = false) {
    return isTrustedResourceHost(host, allowForgeCdn);
  }

  _validateDownloadUrl(rawUrl, options = {}) {
    return validateDownloadUrl(rawUrl, options);
  }

  _verifyFileHashes(file, hashes, options = {}) {
    return verifyFileHashes(file, hashes, options);
  }

  _combineSignals(externalSignal) {
    return combineSignals(this.lifecycle.signal, externalSignal);
  }

  _downloadToTemp(rawUrl, options = {}) {
    return downloadToTemp(this, rawUrl, options);
  }

  /** Runs bounded workers and returns every result (ok or error) after all workers finish. */
  _runPool(items, limit, worker) {
    return runPool(items, limit, worker);
  }

  _downloadOnceCurl(rawUrl, options = {}, proxyOpts = {}) {
    return downloadOnceCurl(this, rawUrl, options, proxyOpts);
  }

  _downloadOnce(rawUrl, options = {}) {
    return downloadOnce(this, rawUrl, options);
  }

  _assertAllowedEntryRelPath(entry) {
    const rel = normalizeZipPath(entry.relPath);
    const parts = rel.split('/');
    if (parts.length < 2) throw new PclBoxError('UNSAFE_PATH', '已纳管记录的路径无效，已拒绝操作。');
    if (entry.kind === 'world' && parts[0] !== 'saves') throw new PclBoxError('UNSAFE_PATH', '地图记录不在 saves 目录中。');
    if (entry.kind === 'modpack' && parts[0] !== 'versions') throw new PclBoxError('UNSAFE_PATH', '整合包记录不在 versions 目录中。');
    if (!['world', 'modpack'].includes(entry.kind) && !RESOURCE_PREFIXES.has(parts[0])) {
      throw new PclBoxError('UNSAFE_PATH', '资源记录不在允许的安装目录中。');
    }
    return rel;
  }

  async _backupPath(source, backupRoot, relativePath, job) {
    if (!(await pathExists(source))) return null;
    const normalized = relativePath.split(sep).join('/').replace(/^\/+/u, '');
    let candidate = normalized;
    let ordinal = 2;
    while (await pathExists(join(backupRoot, candidate))) {
      const extension = extname(normalized);
      const stem = normalized.slice(0, -extension.length);
      candidate = `${stem}-${ordinal}${extension}`;
      ordinal += 1;
    }
    const moved = await moveToBackup(source, backupRoot, candidate);
    if (moved && job) job.progress = { ...(job.progress ?? {}), backupDir: backupRoot };
    return moved;
  }

  async _readInstalledModInfo(absolutePath, fileName) {
    return readInstalledModInfoDomain(absolutePath, fileName, this.modJarInfoCache);
  }

  async _collectModCompatibilityIssues(target, bucket, nodes, candidateInfos) {
    return collectModCompatibilityIssuesDomain(target, bucket, nodes, candidateInfos, this.modJarInfoCache);
  }

  async _preflightModCompatibility(target, bucket, nodes, downloadResults) {
    return preflightModCompatibilityDomain(target, bucket, nodes, downloadResults, this.modJarInfoCache);
  }

  async _readInstalledModInfos(target) {
    return readInstalledModInfosDomain(target, this.modJarInfoCache);
  }

  _replacedModFileNames(target, bucket, nodes) {
    return replacedModFileNames(target, bucket, nodes);
  }

  async _candidateModInfosFromCache(nodes, tempDownloadCache) {
    return candidateModInfosFromCache(nodes, tempDownloadCache);
  }

  async _solveBatchUpdateSelection(target, bucket, groups, tempDownloadCache, job) {
    return solveBatchUpdateSelectionDomain(target, bucket, groups, tempDownloadCache, job, this._updaterContext());
  }

  async _installResourceNodes(plan, bucket, job) {
    const { target } = plan;
    let nodes = plan.nodes;
    const { gameDir } = target;
    const backupRoot = join(this.dataDir, BACKUP_DIR_NAME, `${Date.now()}-${job.id.slice(0, 8)}`);
    const installedEntries = [];
    let total = nodes.length;
    const totalBytes = nodes.reduce((sum, node) => sum + (Number(node.file?.size) || 0), 0);
    const byteTotals = new Map();
    const active = new Map();
    let completed = 0;
    const publishDownloadProgress = () => {
      let sum = 0;
      for (const value of byteTotals.values()) sum += value;
      const activeItems = [...active.values()];
      job.progress = {
        ...(job.progress ?? {}),
        phaseKey: 'downloading',
        current: completed,
        total,
        bytes: sum,
        totalBytes,
        activeItems,
        item: activeItems[0] ?? job.progress?.item ?? null,
      };
      job.updatedAt = nowIso();
    };
    publishDownloadProgress();
    let downloadResults = await this._runPool(nodes, this.concurrency, async (node, index) => {
      active.set(index, node.projectTitle);
      publishDownloadProgress();
      try {
        const result = await this._downloadToTemp(node.file.url, {
          onBytes: (bytes) => { byteTotals.set(index, bytes); publishDownloadProgress(); },
          allowForgeCdn: node.source === 'curseforge',
        });
        byteTotals.set(index, result.bytes);
        completed += 1;
        active.delete(index);
        publishDownloadProgress();
        return result;
      } catch (error) {
        active.delete(index);
        publishDownloadProgress();
        throw error;
      }
    });
    const failedDownload = downloadResults.find((result) => !result.ok);
    if (failedDownload) {
      for (const result of downloadResults) {
        if (result.ok) await rm(result.value.tempFile, { force: true }).catch(() => {});
      }
      throw failedDownload.error;
    }
    let deferred = [];
    let acceptedUpdateIds = null;
    let selectedByEntryId = null;
    let solverStats = null;
    const extraWarnings = [];
    if (Array.isArray(plan.updateGroups) && plan.updateGroups.length > 0) {
      job.report({
        phaseKey: 'verifying',
        current: total,
        total,
        item: '智能兼容求解',
        message: '正在为整批更新求解兼容组合',
        activeItems: [],
      });
      const tempDownloadCache = new Map();
      for (let index = 0; index < nodes.length; index += 1) {
        const url = nodes[index]?.file?.url;
        if (url && downloadResults[index]?.ok) {
          tempDownloadCache.set(url, downloadResults[index].value);
        }
      }
      try {
        const selection = await this._solveBatchUpdateSelection(target, bucket, plan.updateGroups, tempDownloadCache, job);
        acceptedUpdateIds = selection.acceptedEntryIds;
        selectedByEntryId = selection.selectedByEntryId;
        deferred = selection.deferred;
        solverStats = selection.solverStats;
        extraWarnings.push(...(selection.warnings ?? []));
        const keptTempFiles = new Set(selection.downloadResults.map((item) => item?.value?.tempFile).filter(Boolean));
        for (const cached of tempDownloadCache.values()) {
          if (cached?.tempFile && !keptTempFiles.has(cached.tempFile)) {
            await rm(cached.tempFile, { force: true }).catch(() => {});
          }
        }
        nodes = selection.nodes;
        downloadResults = selection.downloadResults;
        total = nodes.length;
      } catch (error) {
        for (const cached of tempDownloadCache.values()) {
          if (cached?.tempFile) await rm(cached.tempFile, { force: true }).catch(() => {});
        }
        for (const result of downloadResults) {
          if (result?.ok) await rm(result.value.tempFile, { force: true }).catch(() => {});
        }
        throw error;
      }
    } else if (nodes.some((node) => node.kind === 'mod')) {
      job.report({
        phaseKey: 'verifying',
        current: total,
        total,
        item: '更新兼容性预检',
        message: '正在检查安装后的模组依赖与冲突',
        activeItems: [],
      });
      try {
        await this._preflightModCompatibility(target, bucket, nodes, downloadResults);
      } catch (error) {
        for (const result of downloadResults) {
          if (result.ok) await rm(result.value.tempFile, { force: true }).catch(() => {});
        }
        throw error;
      }
    }
    try {
      for (let index = 0; index < nodes.length; index += 1) {
        const node = nodes[index];
        const downloaded = downloadResults[index].value;
        try {
        job.report({ phaseKey: 'verifying', current: index, total, item: node.projectTitle, message: `正在校验 ${node.fileName}`, activeItems: [] });
        this._verifyFileHashes({ sha1: downloaded.sha1, sha512: downloaded.sha512 }, node.rawHashes);
        job.report({ phaseKey: 'installing', current: index, total, item: node.projectTitle, message: `正在安装 ${node.fileName}` });
        const destination = resolve(target.installRoot, KIND_META[node.kind].dir, node.fileName);
        assertPathInside(gameDir, destination, '安装路径');
        assertPathInside(target.installRoot, destination, '实例目录');
        const relativePath = posixRelative(gameDir, destination);
        const existingAtDestination = await pathExists(destination);
        if (existingAtDestination) {
          const destinationStat = await lstat(destination);
          if (destinationStat.isDirectory()) {
            throw new PclBoxError('DESTINATION_IS_DIRECTORY', `目标路径是目录，无法作为文件安装：${relativePath}`);
          }
          await this._backupPath(destination, backupRoot, relativePath, job);
        }
        await mkdir(dirname(destination), { recursive: true });
        await this._moveFile(downloaded.tempFile, destination);

        const matchingIds = new Set(node.replaceEntryIds ?? []);
        const oldEntries = bucket.entries.filter(
          (entry) => entryBelongsToTarget(entry, target)
            && (matchingIds.has(entry.id) || (node.role === 'root' && entry.kind === node.kind && entry.projectId === node.projectId)),
        );
        let kept = oldEntries.find((entry) => entry.id === node.preferEntryId)
          ?? oldEntries.find((entry) => entry.relPath === relativePath)
          ?? oldEntries[0]
          ?? null;
        for (const oldEntry of oldEntries) {
          const oldPath = resolve(gameDir, this._assertAllowedEntryRelPath(oldEntry));
          assertPathInside(gameDir, oldPath, '旧资源路径');
          if (oldEntry === kept && oldEntry.relPath === relativePath) continue;
          if (oldPath !== destination) await this._backupPath(oldPath, backupRoot, oldEntry.relPath, job);
        }
        bucket.entries = bucket.entries.filter((entry) => !oldEntries.includes(entry) || entry === kept);
        const timestamp = nowIso();
        const newEntry = {
          id: kept?.id ?? randomUUID(),
          kind: node.kind,
          projectId: node.projectId,
          projectSlug: node.projectSlug,
          versionId: node.versionId,
          title: node.projectTitle,
          versionNumber: node.versionNumber,
          versionName: node.versionName,
          versionType: node.versionType,
          publishedAt: node.publishedAt ?? null,
          fileName: node.fileName,
          relPath: relativePath,
          fileSize: downloaded.bytes,
          sha1: downloaded.sha1,
          sha512: downloaded.sha512,
          source: node.source ?? 'modrinth',
          installedAt: kept?.installedAt ?? timestamp,
          updatedAt: timestamp,
          previousVersionId: kept && kept.versionId && kept.versionId !== node.versionId ? kept.versionId : kept?.previousVersionId ?? null,
          packId: null,
        };
        if (kept) {
          const at = bucket.entries.findIndex((entry) => entry.id === kept.id);
          if (at >= 0) bucket.entries[at] = newEntry;
          else bucket.entries.push(newEntry);
        } else {
          bucket.entries.push(newEntry);
        }
        await this._queueStateSave();
        installedEntries.push(this._publicInstalledEntry(newEntry, true));
        } finally {
          await rm(downloaded.tempFile, { force: true }).catch(() => {});
        }
      }
    } finally {
      for (const result of downloadResults) {
        if (result?.ok && result.value?.tempFile) {
          await rm(result.value.tempFile, { force: true }).catch(() => {});
        }
      }
    }
    job.report({ phaseKey: 'finishing', current: nodes.length, total: nodes.length, message: '正在整理安装结果' });
    return {
      installed: installedEntries,
      skipped: plan.skipped,
      warnings: [...(plan.warnings ?? []), ...extraWarnings],
      backupDir: backupRoot,
      deferred,
      acceptedUpdateIds,
      selectedByEntryId,
      solverStats,
    };
  }

  _parsePackIndex(buffer, entries, packId) {
    return parsePackIndex(buffer, entries, packId, {
      validateDownloadUrl: (url, opts) => this._validateDownloadUrl(url, opts),
    });
  }

  async _preparePackPreview(node, target, signal) {
    return preparePackPreviewDomain(node, target, {
      downloadToTemp: (url, opts) => this._downloadToTemp(url, opts),
      verifyFileHashes: (actual, expected) => this._verifyFileHashes(actual, expected),
      validateDownloadUrl: (url, opts) => this._validateDownloadUrl(url, opts),
      maxArchiveBytes: this.maxArchiveBytes,
      signal,
    });
  }

  async _installPack(plan, bucket, job) {
    const node = plan.nodes[0];
    const target = plan.target;
    const { gameDir } = target;
    const versionsDir = join(gameDir, 'versions');
    const backupRoot = join(this.dataDir, BACKUP_DIR_NAME, `${Date.now()}-${job.id.slice(0, 8)}`);
    const stagingDir = join(versionsDir, `.pclbox-staging-${job.id}`);
    let stagingCreated = false;
    try {
      const preview = node.packPreview ?? await this._preparePackPreview(node, target);
      const { buffer, index, files, entries, packMc, declaredLoader, metadata } = preview;
      job.report({ phaseKey: 'verifying', current: 0, total: 1, item: node.projectTitle, message: '正在校验整合包' });
      await mkdir(versionsDir, { recursive: true });
      if (await pathExists(node.absolutePath)) {
        throw new PclBoxError('PACK_DIR_EXISTS', `目标整合包目录已存在：versions/${node.packId}`);
      }
      await mkdir(stagingDir);
      stagingCreated = true;
      const totalSteps = files.length + 2;
      const packByteTotals = new Map();
      const packActive = new Map();
      const packTotalBytes = files.reduce((sum, entry) => sum + (Number(entry.fileSize) || 0), 0);
      let packCompleted = 0;
      const publishPackDownloadProgress = () => {
        let sum = 0;
        for (const value of packByteTotals.values()) sum += value;
        const activeItems = [...packActive.values()];
        job.progress = {
          ...(job.progress ?? {}),
          phaseKey: 'downloading',
          current: packCompleted,
          total: totalSteps,
          bytes: sum,
          totalBytes: packTotalBytes,
          activeItems,
          item: activeItems[0] ?? job.progress?.item ?? null,
        };
        job.updatedAt = nowIso();
      };
      publishPackDownloadProgress();
      const packDownloadResults = await this._runPool(files, this.concurrency, async (entry, index) => {
        packActive.set(index, entry.path);
        publishPackDownloadProgress();
        try {
          const fileDownload = await this._downloadToTemp(entry.download, {
            allowUserUrl: true,
            httpsOnly: true,
            timeoutMs: 10 * 60_000,
            onBytes: (bytes) => {
              packByteTotals.set(index, bytes);
              publishPackDownloadProgress();
            },
          });
          this._verifyFileHashes({ sha1: fileDownload.sha1, sha512: fileDownload.sha512 }, entry.hashes);
          packByteTotals.set(index, fileDownload.bytes);
          packCompleted += 1;
          packActive.delete(index);
          publishPackDownloadProgress();
          return fileDownload;
        } catch (error) {
          packActive.delete(index);
          publishPackDownloadProgress();
          throw error;
        }
      });
      const failedPackDownload = packDownloadResults.find((result) => !result.ok);
      let packMoveError = null;
      for (let index = 0; index < files.length; index += 1) {
        const result = packDownloadResults[index];
        if (!result.ok) continue;
        const fileDownload = result.value;
        try {
          const destination = resolve(stagingDir, files[index].path);
          assertPathInside(stagingDir, destination, '整合包文件');
          await mkdir(dirname(destination), { recursive: true });
          await moveFile(fileDownload.tempFile, destination);
        } catch (error) {
          if (!packMoveError) packMoveError = error;
        } finally {
          await rm(fileDownload.tempFile, { force: true }).catch(() => {});
        }
      }
      if (failedPackDownload) throw failedPackDownload.error;
      if (packMoveError) throw packMoveError;
      job.report({ phaseKey: 'extracting', current: files.length + 1, total: totalSteps, item: 'overrides', message: '正在解压整合包覆盖文件' });
      for (const prefix of ['overrides/', 'client-overrides/']) {
        const selected = entries.filter((entry) => !entry.isDirectory && entry.name.startsWith(prefix));
        if (selected.length === 0) continue;
        await extractZipEntries(
          buffer,
          selected,
          stagingDir,
          (entry) => {
            const relativePath = entry.name.slice(prefix.length);
            if (!relativePath) return null;
            if (relativePath === `${node.packId}.json` || relativePath === '.dsh-pclbox-isolated' || relativePath.startsWith('.dsh-pclbox/')) {
              throw new PclBoxError('UNSAFE_ARCHIVE_PATH', `整合包 overrides 试图覆盖保留文件：${relativePath}`);
            }
            return relativePath;
          },
          { overwrite: true },
        );
      }
      // Clone the selected instance's loader profile. The new isolated version keeps
      // the loader, libraries, arguments, and asset index that the user already has.
      const adaptedProfilePath = preview.adapter?.profilePath ?? null;
      const profileSourceId = preview.adapter?.versionId ?? target.version.id;
      const profileSourcePath = adaptedProfilePath ?? target.version.profilePath;
      const sourceProfile = JSON.parse((await readFile(profileSourcePath, 'utf8')).replace(/^\uFEFF/u, ''));
      const clonedProfile = { ...sourceProfile, id: node.packId };
      const profileText = `${JSON.stringify(clonedProfile, null, 2)}\n`;
      await writeFile(join(stagingDir, `${node.packId}.json`), profileText, { flag: 'w' });
      await writeFile(
        join(stagingDir, '.dsh-pclbox-isolated'),
        `Created by dsh-pclbox from ${target.version.id}\n`,
        { flag: 'w' },
      );
      await mkdir(join(stagingDir, '.dsh-pclbox'), { recursive: true });
      await writeFile(
        join(stagingDir, '.dsh-pclbox', 'pack.json'),
        `${JSON.stringify({
          projectId: node.projectId,
          projectSlug: node.projectSlug,
          versionId: node.versionId,
          versionNumber: node.versionNumber,
          title: node.projectTitle,
          minecraftVersion: packMc,
          loader: declaredLoader ?? target.loader,
          profileFrom: profileSourceId,
          installedAt: nowIso(),
        }, null, 2)}\n`,
        { flag: 'w' },
      );
      await writeFile(join(stagingDir, '.dsh-pclbox', node.fileName), buffer, { flag: 'w' });
      await writeFile(join(stagingDir, 'modrinth.index.json'), `${JSON.stringify(index, null, 2)}\n`, { flag: 'w' });
      await rename(stagingDir, node.absolutePath);
      stagingCreated = false;

      const oldEntries = bucket.entries.filter(
        (entry) => entry.kind === 'modpack'
          && (entry.id === node.preferEntryId || (node.replaceEntryIds ?? []).includes(entry.id)),
      );
      const kept = oldEntries.find((entry) => entry.id === node.preferEntryId) ?? oldEntries[0] ?? null;
      for (const oldEntry of oldEntries) {
        if (oldEntry === kept) continue;
        const oldPath = resolve(gameDir, this._assertAllowedEntryRelPath(oldEntry));
        assertPathInside(gameDir, oldPath, '旧整合包路径');
        if (oldPath !== node.absolutePath) await this._backupPath(oldPath, backupRoot, oldEntry.relPath, job);
        bucket.entries = bucket.entries.filter((entry) => entry !== oldEntry);
      }
      if (kept && kept.relPath !== node.relativePath) {
        const oldPath = resolve(gameDir, this._assertAllowedEntryRelPath(kept));
        assertPathInside(gameDir, oldPath, '旧整合包路径');
        if (oldPath !== node.absolutePath) await this._backupPath(oldPath, backupRoot, kept.relPath, job);
      }
      const timestamp = nowIso();
      const newEntry = {
        id: kept?.id ?? randomUUID(),
        kind: 'modpack',
        projectId: node.projectId,
        projectSlug: node.projectSlug,
        versionId: node.versionId,
        title: node.projectTitle,
        versionNumber: node.versionNumber,
        versionName: node.versionName,
        versionType: node.versionType,
        fileName: node.fileName,
        relPath: node.relativePath,
        fileSize: metadata.bytes,
        sha1: metadata.sha1,
        sha512: metadata.sha512,
        source: 'modrinth',
        installedAt: kept?.installedAt ?? timestamp,
        updatedAt: timestamp,
        previousVersionId: kept && kept.versionId && kept.versionId !== node.versionId ? kept.versionId : kept?.previousVersionId ?? null,
        packId: node.packId,
      };
      if (kept) {
        const at = bucket.entries.findIndex((entry) => entry.id === kept.id);
        if (at >= 0) bucket.entries[at] = newEntry;
        else bucket.entries.push(newEntry);
      } else {
        bucket.entries.push(newEntry);
      }
      await this._queueStateSave();
      job.report({ phaseKey: 'finishing', current: totalSteps, total: totalSteps, message: '正在整理安装结果' });
      return {
        installed: [this._publicInstalledEntry(newEntry, true)],
        skipped: [],
        warnings: plan.warnings,
        backupDir: backupRoot,
        pack: { id: node.packId, modCount: files.filter((file) => file.path.startsWith('mods/') || file.path.startsWith('mods\\')).length },
      };
    } finally {
      if (stagingCreated) await rm(stagingDir, { recursive: true, force: true }).catch(() => {});
    }
  }

  _assertBucketForTarget(bucket, target) {
    if (bucket.gameDir && bucketKey(bucket.gameDir) !== bucketKey(target.gameDir)) {
      throw new PclBoxError('TARGET_CHANGED', '安装目标在任务执行期间发生了变化，请重试。');
    }
    bucket.gameDir = target.gameDir;
  }

  async _installPlan(plan, job) {
    const bucket = this._bucket(plan.target.gameDir, true);
    this._assertBucketForTarget(bucket, plan.target);
    return plan.isPack ? this._installPack(plan, bucket, job) : this._installResourceNodes(plan, bucket, job);
  }

  /** Starts an asynchronous install of the selected project version and its required mods. */
  async install(input = {}) {
    await this.init();
    return this._withExclusiveOp('install', async (op) => {
      await this._invalidateUpdateCheck();
      return this._startJob('install', '安装资源', async (job) => {
        job.report({ phaseKey: 'resolving', current: 0, total: 0, message: '正在解析版本与必需依赖' });
        let plan = null;
        if (input.planId) {
          const planId = String(input.planId);
          const cached = this.planCache.get(planId);
          this.planCache.delete(planId);
          if (cached && Date.now() - cached.createdAt < 10 * 60_000) {
            const currentTarget = await this._resolveTargetFull();
            if (currentTarget.valid && cached.plan.target.fingerprint === currentTarget.fingerprint) plan = cached.plan;
          }
        }
        if (!plan) plan = await this.planInstall(input);
        return this._installPlan(plan, job);
      }, { handoffOp: op });
    });
  }

  /** Starts an asynchronous uninstall; existing files move into the plugin backup folder. */
  async uninstall(entryIds) {
    await this.init();
    return this._withExclusiveOp('remove', async (op) => {
      if (!Array.isArray(entryIds) || entryIds.length === 0) throw new PclBoxError('INVALID_REQUEST', '没有选择要移除的资源。');
      const wanted = new Set(entryIds.map((id) => String(id)));
      if (wanted.size > 100) throw new PclBoxError('INVALID_REQUEST', '一次最多移除 100 项资源。');
      const target = await this._resolveTargetFull();
      if (!target.configured || !target.gameDir) throw new PclBoxError('TARGET_REQUIRED', '还没有连接 Minecraft 游戏目录。');
      await this._invalidateUpdateCheck();
      return this._startJob('remove', '移除资源', async (job) => {
        const bucket = this._bucket(target.gameDir, false);
        if (!bucket) return { removed: [], missing: [...wanted], backupDir: null };
        const backupRoot = join(this.dataDir, BACKUP_DIR_NAME, `${Date.now()}-${job.id.slice(0, 8)}`);
        const removed = [];
        const missing = [];
        let index = 0;
        for (const entry of [...bucket.entries]) {
          if (!wanted.has(entry.id)) continue;
          if (target.valid && !entryBelongsToTarget(entry, target)) continue;
          index += 1;
          job.report({
            phaseKey: 'removing',
            current: index - 1,
            total: wanted.size,
            item: entry.title,
            message: `正在移除 ${entry.title}`,
          });
          const relativePath = this._assertAllowedEntryRelPath(entry);
          const absolutePath = resolve(target.gameDir, relativePath);
          assertPathInside(target.gameDir, absolutePath, '资源路径');
          if (await pathExists(absolutePath)) await this._backupPath(absolutePath, backupRoot, relativePath, job);
          const previousEntries = bucket.entries;
          bucket.entries = bucket.entries.filter((item) => item.id !== entry.id);
          try {
            await this._queueStateSave();
          } catch (saveError) {
            bucket.entries = previousEntries;
            throw saveError;
          }
          removed.push({ id: entry.id, title: entry.title, relativePath, backupDir: backupRoot });
        }
        for (const id of wanted) {
          if (!removed.some((item) => item.id === id)) missing.push(id);
        }
        job.report({ phaseKey: 'done', current: removed.length, total: wanted.size, message: '移除完成' });
        return { removed, missing, backupDir: backupRoot };
      }, { handoffOp: op });
    });
  }

  /**
   * Renames tracked mod JARs to `<name>.jar.disabled` (reversible, no backup copy needed)
   * and keeps the ledger entry addressable so the UI can offer 启用/移除 later.
   */
  async disableMods(entryIds) {
    return this._renameMods(entryIds, true);
  }

  /** Restores a disabled mod file and its enabled ledger entry. */
  async enableMods(entryIds) {
    return this._renameMods(entryIds, false);
  }

  async _renameMods(entryIds, disable) {
    await this.init();
    const verb = disable ? '禁用' : '启用';
    return this._withExclusiveOp(disable ? 'disable' : 'enable', async (op) => {
      if (!Array.isArray(entryIds) || entryIds.length === 0) throw new PclBoxError('INVALID_REQUEST', `没有选择要${verb}的模组。`);
      const wanted = new Set(entryIds.map((id) => String(id)));
      if (wanted.size > 100) throw new PclBoxError('INVALID_REQUEST', `一次最多${verb} 100 个模组。`);
      const target = await this._resolveTargetFull();
      if (!target.configured || !target.gameDir) throw new PclBoxError('TARGET_REQUIRED', '还没有连接 Minecraft 游戏目录。');
      await this._invalidateUpdateCheck();
      const doneKey = disable ? 'disabled' : 'enabled';
      return this._startJob(disable ? 'disable' : 'enable', `${verb}模组`, async (job) => {
        const bucket = this._bucket(target.gameDir, false);
        const done = [];
        const missing = [];
        const skipped = [];
        if (!bucket) return { [doneKey]: done, missing: [...wanted], skipped };
        let index = 0;
        for (const entry of [...bucket.entries]) {
          if (!wanted.has(entry.id)) continue;
          if (!target.valid || !entryBelongsToTarget(entry, target)) {
            skipped.push({ id: entry.id, title: entry.title, reason: 'out-of-scope' });
            continue;
          }
          if (entry.kind !== 'mod') {
            skipped.push({ id: entry.id, title: entry.title, reason: 'not-a-mod' });
            continue;
          }
          if (disable && entry.disabled) {
            skipped.push({ id: entry.id, title: entry.title, reason: 'already-disabled' });
            continue;
          }
          if (!disable && !entry.disabled) {
            skipped.push({ id: entry.id, title: entry.title, reason: 'already-enabled' });
            continue;
          }
          const relativePath = this._assertAllowedEntryRelPath(entry);
          const enabledRelative = disable ? relativePath : relativePath.replace(/\.(?:disabled|old)$/iu, '');
          const targetRelative = disable ? `${relativePath}.disabled` : enabledRelative;
          if (disable && !/\.jar$/iu.test(relativePath)) {
            skipped.push({ id: entry.id, title: entry.title, reason: 'not-a-jar' });
            continue;
          }
          if (!disable && (!/\.jar\.(?:disabled|old)$/iu.test(relativePath) || !/\.jar$/iu.test(enabledRelative))) {
            skipped.push({ id: entry.id, title: entry.title, reason: 'not-a-jar' });
            continue;
          }
          const sourcePath = resolve(target.gameDir, relativePath);
          const targetPath = resolve(target.gameDir, targetRelative);
          assertPathInside(target.gameDir, sourcePath, '资源路径');
          assertPathInside(target.gameDir, targetPath, '资源路径');
          index += 1;
          job.report({
            phaseKey: 'applying',
            current: index - 1,
            total: wanted.size,
            item: entry.title,
            message: `正在${verb} ${entry.title}`,
          });
          if (!(await pathExists(sourcePath))) {
            missing.push(entry.id);
            continue;
          }
          const sourceStat = await lstat(sourcePath);
          if (sourceStat.isSymbolicLink() || !sourceStat.isFile()) {
            throw new PclBoxError('UNSAFE_PATH', `拒绝操作符号链接或非普通文件：${entry.fileName ?? relativePath}`);
          }
          if (await pathExists(targetPath)) {
            throw new PclBoxError(
              disable ? 'DISABLE_CONFLICT' : 'ENABLE_CONFLICT',
              disable
                ? `已存在同名的已禁用文件：${targetRelative}`
                : `已存在同名文件，无法启用：${targetRelative}`,
              { status: 409 },
            );
          }
          const previous = { ...entry };
          await rename(sourcePath, targetPath);
          entry.relPath = targetRelative;
          entry.fileName = basename(targetRelative);
          if (disable) {
            entry.disabled = true;
            entry.disabledAt = nowIso();
          } else {
            delete entry.disabled;
            delete entry.disabledAt;
          }
          entry.updatedAt = nowIso();
          try {
            await this._queueStateSave();
          } catch (saveError) {
            for (const key of Object.keys(entry)) delete entry[key];
            Object.assign(entry, previous);
            await rename(targetPath, sourcePath).catch(() => {});
            throw saveError;
          }
          done.push({ id: entry.id, title: entry.title, relativePath: targetRelative });
        }
        for (const id of wanted) {
          if (!done.some((item) => item.id === id) && !missing.includes(id) && !skipped.some((item) => item.id === id)) {
            missing.push(id);
          }
        }
        job.report({ phaseKey: 'done', current: done.length, total: wanted.size, message: `${verb}完成` });
        return { [doneKey]: done, missing, skipped };
      }, { handoffOp: op });
    });
  }

  async _checkWorldUpdate(entry) {
    return checkWorldUpdateDomain(entry, {
      validateDownloadUrl: (url, opts) => this._validateDownloadUrl(url, opts),
      fetchImpl: this.fetchImpl,
    });
  }

  async _checkPackMods(packEntry, target, options = {}) {
    return checkPackModsDomain(packEntry, target, this._updaterContext(), options);
  }

  async _updatePackMod(pick, target, job, backupRoot) {
    return updatePackModDomain(pick, target, job, backupRoot, this._updaterContext());
  }

  /** Read-only preview of a GitHub Releases binding against a local mod. */
  async previewGitHubBinding(entryId, binding, options = {}) {
    return previewGitHubBindingDomain(entryId, binding, this._updaterContext(), options);
  }

  /** Manual, read-only AI-assisted GitHub source matching; never persists a binding. */
  async suggestGitHubBinding(entryId, options = {}) {
    return suggestGitHubBindingDomain(entryId, this._updaterContext(), options);
  }

  /** Validates and binds a GitHub Releases source to a local mod. */
  async setGitHubBinding(entryId, binding, options = {}) {
    await this.init();
    return this._withExclusiveOp('github_bind', () => setGitHubBindingDomain(entryId, binding, this._updaterContext(), options));
  }

  /** Unbinds a GitHub Releases source from a local mod without deleting files. */
  async clearGitHubSource(entryId) {
    await this.init();
    return this._withExclusiveOp('github_unbind', () => clearGitHubSourceDomain(entryId, this._updaterContext()));
  }

  /** Strictly read-only post-update crash & Mixin diagnosis. */
  async diagnoseCrash() {
    return diagnoseCrashDomain(this._updaterContext());
  }

  /** Checks tracked entries against the latest compatible versions. */
  async checkUpdates(options = {}) {
    return checkUpdatesDomain(this._updaterContext(), options);
  }

  async _importWorld(input, job, existing = null) {
    const gameDir = input.gameDir;
    let url = input.url ?? null;
    let localPath = input.localPath ?? null;
    let buffer;
    let meta;
    let tempFile = null;
    if (url) {
      if (typeof url !== 'string') throw new PclBoxError('INVALID_REQUEST', '地图链接必须是字符串。');
      url = url.trim();
      this._validateDownloadUrl(url, { allowUserUrl: true });
      job.report({ phaseKey: 'downloading', current: 0, total: 1, message: '正在下载地图 ZIP' });
      const download = await this._downloadToTemp(url, { allowUserUrl: true, onBytes: (bytes) => job.progress = { ...(job.progress ?? {}), bytes } });
      tempFile = download.tempFile;
      meta = download;
      buffer = await readFile(tempFile);
    } else if (localPath) {
      localPath = resolveUserPath(localPath);
      let info;
      try {
        info = await stat(localPath);
      } catch {
        throw new PclBoxError('LOCAL_FILE_NOT_FOUND', '找不到本地地图 ZIP 文件。');
      }
      if (!info.isFile()) throw new PclBoxError('NOT_A_FILE', '本地地图路径必须指向 ZIP 文件。');
      if (info.size > this.maxDownloadBytes) throw new PclBoxError('FILE_TOO_LARGE', '所选文件超过大小上限。');
      job.report({ phaseKey: 'verifying', current: 0, total: 1, message: '正在读取本地地图 ZIP' });
      buffer = await readFile(localPath);
      const hashes = await hashFile(localPath);
      meta = { bytes: info.size, sha1: hashes.sha1, sha512: hashes.sha512, etag: null, lastModified: null };
    } else {
      throw new PclBoxError('INVALID_REQUEST', '请提供地图 ZIP 的下载链接或本地路径。');
    }
    let stagingDir = null;
    try {
      if (buffer.length > this.maxDownloadBytes) throw new PclBoxError('FILE_TOO_LARGE', '地图 ZIP 超过大小上限。');
      const entries = listZipEntries(buffer);
      validateZipLimits(entries, { maxEntries: DEFAULT_MAX_ARCHIVE_ENTRIES, maxBytes: this.maxArchiveBytes });
      const root = findWorldRoot(entries);
      const savesDir = join(gameDir, 'saves');
      await mkdir(savesDir, { recursive: true });
      const requestedName = trimString(input.name, 80) || root.suggestedName || safeDirName(basename(localPath ?? new URL(url).pathname), 'world');
      let finalDir;
      if (existing) {
        finalDir = resolve(gameDir, this._assertAllowedEntryRelPath(existing));
        assertPathInside(join(gameDir, 'saves'), finalDir, '地图目录');
      } else {
        finalDir = await uniqueDirectoryPath(join(savesDir, safeDirName(requestedName, 'world')));
      }
      stagingDir = join(savesDir, `.pclbox-staging-${job.id}`);
      await mkdir(stagingDir);
      job.report({ phaseKey: 'extracting', current: 0, total: 1, message: '正在解压地图存档' });
      await extractZipEntries(buffer, root.entries, stagingDir, (entry) => {
        const relativePath = root.prefix ? entry.name.slice(root.prefix.length) : entry.name;
        if (root.prefix && !entry.name.startsWith(root.prefix)) return null;
        return relativePath || null;
      });
      if (!(await pathExists(join(stagingDir, 'level.dat')))) throw new PclBoxError('NOT_A_WORLD', '解压后没有找到 level.dat，地图未安装。');
      const bucket = this._bucket(gameDir, true);
      const backupRoot = join(this.dataDir, BACKUP_DIR_NAME, `${Date.now()}-${job.id.slice(0, 8)}`);
      if (existing) {
        const oldPath = resolve(gameDir, this._assertAllowedEntryRelPath(existing));
        assertPathInside(join(gameDir, 'saves'), oldPath, '地图目录');
        if (await pathExists(oldPath)) await this._backupPath(oldPath, backupRoot, existing.relPath, job);
      } else if (await pathExists(finalDir)) {
        finalDir = await uniqueDirectoryPath(finalDir);
      }
      await rename(stagingDir, finalDir);
      stagingDir = null;
      const timestamp = nowIso();
      const relPath = posixRelative(gameDir, finalDir);
      const entry = {
        id: existing?.id ?? randomUUID(),
        kind: 'world',
        projectId: null,
        projectSlug: null,
        versionId: null,
        title: basename(finalDir),
        versionNumber: existing?.versionNumber ?? null,
        versionName: existing?.versionName ?? null,
        versionType: null,
        fileName: safeFileName(basename(localPath ?? (url ? new URL(url).pathname : 'world.zip')), 'world.zip'),
        relPath,
        fileSize: meta.bytes,
        sha1: meta.sha1,
        sha512: meta.sha512,
        source: url ? 'url' : 'local',
        sourceUrl: url,
        etag: meta.etag ?? null,
        lastModified: meta.lastModified ?? null,
        installedAt: existing?.installedAt ?? timestamp,
        updatedAt: timestamp,
        previousVersionId: null,
        packId: null,
      };
      if (existing) {
        bucket.entries = bucket.entries.map((item) => (item.id === existing.id ? entry : item));
      } else {
        bucket.entries.push(entry);
      }
      await this._queueStateSave();
      return this._publicInstalledEntry(entry, true);
    } finally {
      if (stagingDir) await rm(stagingDir, { recursive: true, force: true }).catch(() => {});
      if (tempFile) await rm(tempFile, { force: true }).catch(() => {});
    }
  }

  /** Starts a ZIP import of a world save from an HTTP(S) URL or a local path. */
  async importMap(input = {}) {
    await this.init();
    return this._withExclusiveOp('import_map', async (op) => {
      const target = await this._resolveTargetFull();
      if (!target.configured || !target.gameDir) throw new PclBoxError('TARGET_REQUIRED', '还没有连接 Minecraft 游戏目录。');
      const hasUrl = typeof input.url === 'string' && input.url.trim();
      const hasLocal = typeof input.localPath === 'string' && input.localPath.trim();
      if (Boolean(hasUrl) === Boolean(hasLocal)) {
        throw new PclBoxError('INVALID_REQUEST', '请只提供下载链接或本地 ZIP 路径其中一个。');
      }
      await this._invalidateUpdateCheck();
      return this._startJob('import_map', '导入地图', async (job) => {
        const installed = await this._importWorld({ ...input, gameDir: target.gameDir }, job);
        job.report({ phaseKey: 'finishing', current: 1, total: 1, message: '地图导入完成' });
        return { installed: [installed], skipped: [], warnings: [], backupDir: job.progress?.backupDir ?? null };
      }, { handoffOp: op });
    });
  }

  /** Starts updates for the chosen entries or every available update. */
  async update(input = {}) {
    await this.init();
    return this._withExclusiveOp('update', async (op) => {
      const target = await this._resolveTargetFull();
      this._requireValidTarget(target);
      const entryIds = Array.isArray(input.entryIds) ? input.entryIds.map(String) : [];
      const all = Boolean(input.all);
      if (!all && entryIds.length === 0) throw new PclBoxError('INVALID_REQUEST', '请选择要更新的资源。');
      return this._startJob('update', '更新资源', async (job) => (
        executeUpdateJob(target, { entryIds, all }, job, this._updaterContext())
      ), { handoffOp: op });
    });
  }

  /** Strictly read-only, 0-token deep instance health audit (JAR deps, conflicts, duplicates, options.txt, recent crashes). */
  async auditInstance() {
    await this.init();
    const target = await this._resolveTargetFull();
    this._requireValidTarget(target);
    const [profile, recentCrash] = await Promise.all([
      analyzeInstanceProfile(this._updaterContext(), target),
      diagnosePostUpdateCrash({ installRoot: target.installRoot, sinceTimestamp: 0 }).catch(() => null),
    ]);
    return {
      target: {
        minecraftVersion: target.minecraftVersion,
        loader: target.loader,
        versionId: target.versionId,
        installRoot: target.installRoot,
      },
      profile: profile.summary,
      options: {
        exists: profile.optionsExists,
        renderDistance: profile.optionsMap.get('renderDistance') ?? null,
        simulationDistance: profile.optionsMap.get('simulationDistance') ?? null,
        graphicsMode: profile.optionsMap.get('graphicsMode') ?? null,
        particles: profile.optionsMap.get('particles') ?? null,
        maxFps: profile.optionsMap.get('maxFps') ?? null,
        lang: profile.optionsMap.get('lang') ?? null,
      },
      recentCrash: recentCrash
        ? {
          found: Boolean(recentCrash.found),
          reportsChecked: recentCrash.reportsChecked ?? [],
          findings: (recentCrash.findings ?? []).slice(0, 8),
          suspectedMods: recentCrash.suspectedMods ?? [],
        }
        : { found: false, reportsChecked: [], findings: [], suspectedMods: [] },
    };
  }

  /** Asks the configured DSH model to diagnose crashes and return a concrete, reviewable repair plan. */
  async previewAiRepair(options = {}) {
    await this.init();
    const target = await this._resolveTargetFull();
    this._requireValidTarget(target);
    const snapshots = await this.listSnapshots(target);
    const plan = await previewAiRepairDomain(this._updaterContext(), { ...options, snapshots });
    const planId = randomUUID();
    this.aiRepairPlans.set(planId, {
      plan,
      createdAt: Date.now(),
      target: { gameDir: target.gameDir, installRoot: target.installRoot, versionId: target.versionId },
    });
    while (this.aiRepairPlans.size > 12) this.aiRepairPlans.delete(this.aiRepairPlans.keys().next().value);
    return { ...plan, planId };
  }

  /** Read-only bulk AI source matching for unmatched local mod entries. */
  async previewSourceMatches(options = {}) {
    await this.init();
    const target = await this._resolveTargetFull();
    this._requireValidTarget(target);
    return previewSourceMatchesDomain(this._updaterContext(), options);
  }

  /** Applies confirmed source matches (catalog identities or GitHub release bindings). */
  async applySourceMatches(input = {}) {
    await this.init();
    return this._withExclusiveOp('source_match', async () => {
      const target = await this._resolveTargetFull();
      this._requireValidTarget(target);
      const result = await applySourceMatchesDomain(this._updaterContext(), input.matches);
      return result;
    });
  }

  /** Applies a reviewed AI crash-repair plan inside a snapshot-backed background job. */
  async applyAiRepair(planId) {
    await this.init();
    const cached = this.aiRepairPlans.get(String(planId ?? ''));
    if (!cached) {
      throw new PclBoxError('AI_REPAIR_PLAN_EXPIRED', '找不到这个 AI 修复方案，请重新生成预览。', { status: 404 });
    }
    return this._withExclusiveOp('ai_repair', async (op) => {
      const target = await this._resolveTargetFull();
      this._requireValidTarget(target);
      if (cached.target.gameDir !== target.gameDir
        || cached.target.installRoot !== target.installRoot
        || cached.target.versionId !== target.versionId) {
        throw new PclBoxError('PLAN_TARGET_CHANGED', '当前实例或游戏目录已变化，请重新让 AI 生成修复方案。', { status: 409 });
      }
      this.aiRepairPlans.delete(String(planId));
      return this._startJob('ai_repair', 'AI 崩溃诊断与修复', async (job) => (
        applyAiRepairPlanDomain(this._updaterContext(), cached.plan, job)
      ), { handoffOp: op });
    });
  }

  /** Opt-in local hardware detection for Smart Tuning (never called automatically). */
  async detectHardwareProfile(options = {}) {
    return detectHardwareProfileDomain(options);
  }

  /** Previews hardware-aware performance mod & config tuning with transparent token estimate. */
  async previewSmartTuning(options = {}) {
    return previewPerformanceTuningDomain(this._updaterContext(), options);
  }

  /** Applies user-confirmed smart performance tuning inside a snapshot-protected job. */
  async applySmartTuning(input = {}) {
    await this.init();
    return this._withExclusiveOp('tune', async (op) => {
      const target = await this._resolveTargetFull();
      this._requireValidTarget(target);
      return this._startJob('tune', '智能模组调优', async (job) => (
        applyPerformanceTuningDomain(this._updaterContext(), input, job)
      ), { handoffOp: op });
    });
  }

  /** Previews smart modpack creation or diff-based modification with transparent token estimate. */
  async previewPackBuilder(options = {}) {
    return previewPackPlanDomain(this._updaterContext(), options);
  }

  /** Executes a user-confirmed modpack build or instance modification job. */
  async applyPackBuilder(input = {}) {
    await this.init();
    return this._withExclusiveOp('pack_build', async (op) => {
      const target = await this._resolveTargetFull();
      this._requireValidTarget(target);
      const label = input.mode === 'create' ? '搭建智能整合包' : '智能更改整合包';
      return this._startJob('pack_build', label, async (job) => (
        applyPackPlanDomain(this._updaterContext(), input, job)
      ), { handoffOp: op });
    });
  }

  /** Strictly read-only scan of untranslated en_us -> zh_cn mod keys and estimated translation tokens. */
  async estimateLocalizationTokens(options = {}) {
    return estimateLocalizationTokensDomain(this._updaterContext(), options);
  }

  /** Generates a non-destructive Chinese localization resource pack (+ optional Layer 2 & 3) inside a snapshot-protected job. */
  async applyLocalizationPack(input = {}) {
    await this.init();
    return this._withExclusiveOp('localize', async (op) => {
      const target = await this._resolveTargetFull();
      this._requireValidTarget(target);
      return this._startJob('localize', '一键智能汉化资源包', async (job) => (
        applyLocalizationPackDomain(this._updaterContext(), input, job)
      ), { handoffOp: op });
    });
  }
}
