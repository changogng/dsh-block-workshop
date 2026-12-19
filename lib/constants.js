/** Shared constants for the PCL Box host service and its agent tool. */

export const APP_ID = 'dsh-pclbox';
export const APP_VERSION = '1.7.7.5';
export const LOCALE_NS = 'pclbox';
export const MODRINTH_BASE = 'https://api.modrinth.com/v2';
export const FABRIC_META = 'https://meta.fabricmc.net/v2';
export const QUILT_META = 'https://meta.quiltmc.org/v3';
export const USER_AGENT = `dsh-pclbox/${APP_VERSION} (DeepSeek Harness plugin)`;
export const CURSEFORGE_API = 'https://api.curseforge.com/v1';
export const MCIM_BASE = 'https://mod.mcimirror.top';
export const CURSEFORGE_LOADER_TYPES = Object.freeze({ forge: 1, fabric: 4, quilt: 5, neoforge: 6 });
export const CURSEFORGE_CLASS_IDS = Object.freeze({ mod: 6, resourcepack: 12, world: 17, modpack: 4471, shader: 6552 });
export const CURSEFORGE_KIND_BY_CLASS = Object.freeze({ 6: 'mod', 12: 'resourcepack', 17: 'world', 4471: 'modpack', 6552: 'shader' });
export const CURSEFORGE_SOURCE_KINDS = Object.freeze(['mod', 'shader', 'resourcepack']);
export const ROUTE_PREFIX = '/api/pclbox';
export const TOOL_NAME = 'minecraft_manager';

/** Per-kind metadata. Directories are relative to the resolved install base. */
export const KIND_META = Object.freeze({
  mod: {
    projectType: 'mod',
    dir: 'mods',
    extensions: ['.jar'],
    zh: '模组',
    en: 'Mods',
  },
  shader: {
    projectType: 'shader',
    dir: 'shaderpacks',
    extensions: ['.zip'],
    zh: '光影',
    en: 'Shaders',
  },
  resourcepack: {
    projectType: 'resourcepack',
    dir: 'resourcepacks',
    extensions: ['.zip'],
    zh: '材质包',
    en: 'Resource packs',
  },
  modpack: {
    projectType: 'modpack',
    dir: 'versions',
    extensions: ['.mrpack'],
    zh: '整合包',
    en: 'Modpacks',
  },
  world: {
    projectType: null,
    dir: 'saves',
    extensions: ['.zip'],
    zh: '地图',
    en: 'Worlds',
  },
});

export const KIND_ORDER = Object.freeze(['mod', 'shader', 'resourcepack', 'modpack', 'world']);
export const LOADER_LABELS = Object.freeze({
  fabric: 'Fabric',
  forge: 'Forge',
  neoforge: 'NeoForge',
  quilt: 'Quilt',
  vanilla: 'Vanilla',
});

export const ISOLATION_MODES = Object.freeze(['auto', 'isolated', 'shared']);
export const DEFAULT_MAX_DOWNLOAD_BYTES = 320 * 1024 * 1024;
export const DEFAULT_MAX_ARCHIVE_BYTES = 1024 * 1024 * 1024;
export const DEFAULT_MAX_ARCHIVE_ENTRIES = 20000;
export const DEFAULT_CONCURRENCY = 4;
export const JOB_HISTORY_LIMIT = 16;
export const BACKUP_DIR_NAME = 'backups';
export const SNAPSHOT_DIR_NAME = 'snapshots';
export const SNAPSHOT_VERSION = 1;
export const SNAPSHOT_RETENTION = 5;
