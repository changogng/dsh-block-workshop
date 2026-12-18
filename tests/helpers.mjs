import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateRawSync } from 'node:zlib';
import { crc32 } from '../lib/zip.js';
import { PclBoxService } from '../lib/service.js';

/** Builds a minimal ZIP archive from {name, data, method} entries. */
export function makeZip(inputs) {
  const entries = Array.isArray(inputs)
    ? inputs
    : Object.entries(inputs).map(([name, data]) => ({ name, data }));
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  for (const entry of entries) {
    const name = Buffer.from(entry.name, 'utf8');
    let data = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(String(entry.data));
    const method = entry.method ?? 0;
    let compressed = data;
    if (method === 8) {
      compressed = deflateRawSync(data);
    }
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x800, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);
    localParts.push(local, name, compressed);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x800, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(0, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(compressed.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    centralParts.push(central, name);
    offset += local.length + name.length + compressed.length;
  }
  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);
  return Buffer.concat([...localParts, ...centralParts, end]);
}

export function hashesOf(data) {
  const buffer = Buffer.isBuffer(data) ? data : Buffer.from(data);
  return {
    sha1: createHash('sha1').update(buffer).digest('hex'),
    sha512: createHash('sha512').update(buffer).digest('hex'),
  };
}

export function makeJar(label = 'test') {
  return makeZip({
    'META-INF/MANIFEST.MF': 'Manifest-Version: 1.0\n',
    'fabric.mod.json': JSON.stringify({ schemaVersion: 1, id: `test-${label}`, version: label }),
    'payload.txt': `payload-${label}`,
  });
}

export async function makeFixtureGame(root, { withFabric = true, withVanilla = true } = {}) {
  const versions = join(root, 'versions');
  await mkdir(versions, { recursive: true });
  if (withVanilla) {
    const dir = join(versions, '1.21.1');
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, '1.21.1.json'), `${JSON.stringify({
      id: '1.21.1',
      type: 'release',
      releaseTime: '2024-08-08T12:00:00+00:00',
      mainClass: 'net.minecraft.client.main.Main',
      libraries: [],
      arguments: { game: [] },
    }, null, 2)}\n`);
  }
  if (withFabric) {
    const dir = join(versions, '1.21.1-fabric');
    await mkdir(join(dir, 'mods'), { recursive: true });
    await writeFile(join(dir, '1.21.1-fabric.json'), `${JSON.stringify({
      id: '1.21.1-fabric',
      inheritsFrom: '1.21.1',
      type: 'release',
      releaseTime: '2024-09-01T12:00:00+00:00',
      mainClass: 'net.fabricmc.loader.impl.launch.knot.KnotClient',
      arguments: { game: ['--fabric-test'] },
      libraries: [
        { name: 'net.fabricmc:fabric-loader:0.16.0' },
        { name: 'net.fabricmc:intermediary:1.21.1' },
      ],
    }, null, 2)}\n`);
  }
  return root;
}

export function makeProject({ id, slug = id, title = id, projectType = 'mod', iconUrl = null, gallery = [] }) {
  return {
    id,
    slug,
    title,
    description: `${title} description`,
    body: `${title} body`,
    project_type: projectType,
    categories: projectType === 'mod' ? ['fabric', 'utility'] : ['minecraft'],
    display_categories: projectType === 'mod' ? ['fabric', 'utility'] : ['minecraft'],
    downloads: 1234,
    followers: 56,
    icon_url: iconUrl,
    gallery,
    license: { id: 'MIT', name: 'MIT License' },
    published: '2024-01-01T00:00:00.000Z',
    updated: '2025-01-01T00:00:00.000Z',
    client_side: 'required',
    server_side: 'optional',
  };
}

export function makeVersion(project, versionId, {
  versionNumber = versionId,
  date = '2025-01-01T00:00:00.000Z',
  loaders = ['fabric'],
  gameVersions = ['1.21.1'],
  versionType = 'release',
  file,
  files,
  dependencies = [],
  changelog = '',
} = {}) {
  const list = files ?? (file ? [file] : []);
  return {
    id: versionId,
    project_id: project.id,
    name: `${versionNumber} (${project.title})`,
    version_number: versionNumber,
    version_type: versionType,
    game_versions: gameVersions,
    loaders,
    date_published: date,
    downloads: 100,
    changelog,
    dependencies,
    files: list.map((item, index) => ({
      filename: item.filename,
      url: item.url,
      primary: item.primary ?? index === 0,
      size: item.size ?? item.bytes.length,
      hashes: item.hashes ?? hashesOf(item.bytes),
    })),
  };
}

/** In-memory Modrinth stand-in with the same async methods the Host service calls. */
export class FakeModrinth {
  constructor({ projects = [], versions = [], hits = [] } = {}) {
    this.projects = projects;
    this.versions = versions;
    this.hits = hits;
  }

  async search() {
    return { hits: this.hits, total_hits: this.hits.length };
  }

  async getProject(id) {
    const value = this.projects.find((item) => item.id === id || item.slug === id);
    if (!value) throw Object.assign(new Error('not found'), { code: 'NOT_FOUND' });
    return value;
  }

  async getProjects(ids) {
    return this.projects.filter((item) => ids.includes(item.id) || ids.includes(item.slug));
  }

  async getProjectVersions(id, filters = {}) {
    const project = this.projects.find((item) => item.id === id || item.slug === id);
    if (!project) return [];
    return this.versions.filter((version) => {
      if (version.project_id !== project.id) return false;
      if (filters.loaders?.length && !version.loaders.some((loader) => filters.loaders.includes(loader))) return false;
      if (filters.gameVersions?.length && !version.game_versions.some((gv) => filters.gameVersions.includes(gv))) return false;
      return true;
    });
  }

  async getVersion(id) {
    const value = this.versions.find((item) => item.id === id);
    if (!value) throw Object.assign(new Error('not found'), { code: 'NOT_FOUND' });
    return value;
  }

  async getVersionsByHashes(hashes) {
    const wanted = new Set(hashes);
    const result = {};
    for (const version of this.versions) {
      for (const file of version.files ?? []) {
        if (wanted.has(file.hashes?.sha1)) result[file.hashes.sha1] = version;
      }
    }
    return result;
  }
}

export function makeFakeFetch(bodies) {
  const requests = [];
  async function fetchImpl(input, init = {}) {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    requests.push({ url, method: init.method ?? 'GET' });
    if (url.startsWith('https://api.test/')) {
      const payload = bodies[url];
      if (!payload) return new Response('{}', { status: 404 });
      return new Response(JSON.stringify(payload), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    const item = bodies[url];
    if (!item) return new Response('missing', { status: 404 });
    if (init.method === 'HEAD') {
      return new Response(null, { status: 200, headers: item.headers ?? {} });
    }
    if (item.redirectTo) return new Response(null, { status: 302, headers: { location: item.redirectTo } });
    if (item.status && item.status !== 200) return new Response('fail', { status: item.status, headers: item.headers ?? {} });
    return new Response(item.bytes, { status: 200, headers: item.headers ?? { 'content-type': 'application/octet-stream' } });
  }
  return { fetchImpl, requests };
}

export async function makeService(t, options = {}) {
  const root = await testTempDir(t);
  const gameDir = join(root, 'game');
  await mkdir(gameDir, { recursive: true });
  await makeFixtureGame(gameDir);
  const dataDir = join(root, 'data');
  const service = new PclBoxService({
    dataDir,
    env: { USERPROFILE: root, APPDATA: join(root, 'appdata') },
    modrinth: options.modrinth ?? new FakeModrinth(),
    fetchImpl: options.fetchImpl,
    ...options.serviceOptions,
  });
  const settings = await service.setSettings({ gameDir, versionId: '1.21.1-fabric' });
  return { root, gameDir, dataDir, service, settings };
}

/** Creates a unique temp directory that node:test removes after the test. */
export async function testTempDir(t) {
  const directory = await mkdtemp(join(tmpdir(), 'pclbox-test-'));
  t.after(async () => {
    await rm(directory, { recursive: true, force: true });
  });
  return directory;
}
