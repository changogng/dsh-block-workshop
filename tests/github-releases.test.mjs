import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GitHubReleaseClient,
  discoverUpdateHintsFromJar,
  fetchGitHubValidated,
  matchAssetGlob,
  resolveAssetIntegrity,
  validateGitHubBinding,
} from '../lib/github-releases.js';
import { makeZip } from './helpers.mjs';

test('matchAssetGlob and validateGitHubBinding prevent ReDoS and enforce bounded globs', () => {
  assert.equal(matchAssetGlob('arcana-1.4.2-1.20.1.jar', 'arcana-*-1.20.1.jar'), true);
  assert.equal(matchAssetGlob('arcana-1.4.2-1.21.1.jar', 'arcana-*-1.20.1.jar'), false);
  assert.equal(matchAssetGlob('mod-v1.jar', 'mod-v?.jar'), true);
  // Pathological wildcard-heavy input is rejected by validateGitHubBinding.
  assert.throws(
    () => validateGitHubBinding({ owner: 'foo', repo: 'bar', assetGlob: '*a*a*a*a*a*a*a*a*a*.jar' }),
    (err) => err.code === 'INVALID_GITHUB_BINDING',
  );
  assert.throws(
    () => validateGitHubBinding({ owner: '../bad', repo: 'bar' }),
    (err) => err.code === 'INVALID_GITHUB_BINDING',
  );
});

test('fetchGitHubValidated validates every redirect hop including release-assets.githubusercontent.com and blocks untrusted hops', async () => {
  const hopChain = [
    { status: 302, headers: new Headers({ location: 'https://release-assets.githubusercontent.com/github-production-release-asset/123/arcana.jar' }) },
    { status: 200, headers: new Headers(), ok: true },
  ];
  let call = 0;
  const okResult = await fetchGitHubValidated(
    async () => hopChain[call++],
    'https://github.com/author/arcana/releases/download/v1.4.2/arcana.jar',
  );
  assert.equal(okResult.response.status, 200);
  assert.equal(okResult.finalUrl, 'https://release-assets.githubusercontent.com/github-production-release-asset/123/arcana.jar');

  // Redirect to untrusted host MUST be rejected.
  await assert.rejects(
    () => fetchGitHubValidated(
      async () => ({ status: 302, headers: new Headers({ location: 'https://evil.example.com/payload.jar' }) }),
      'https://github.com/author/arcana/releases/download/v1.4.2/arcana.jar',
    ),
    (err) => err.code === 'UNTRUSTED_GITHUB_URL',
  );
});

test('GitHubReleaseClient uses ETag caching, surfaces 403 rate limits explicitly, rejects ambiguous assets, and classifies hash integrity', async () => {
  const seenHeaders = [];
  let mode = 'fresh';
  const releasesPayload = [
    {
      id: 101,
      tag_name: 'v1.4.2',
      prerelease: false,
      draft: false,
      published_at: '2025-06-01T00:00:00Z',
      html_url: 'https://github.com/author/arcana/releases/tag/v1.4.2',
      assets: [
        {
          name: 'arcana-1.4.2-1.20.1.jar',
          size: 102400,
          browser_download_url: 'https://github.com/author/arcana/releases/download/v1.4.2/arcana-1.4.2-1.20.1.jar',
          digest: 'sha256:' + 'a'.repeat(64),
        },
        {
          name: 'arcana-1.4.2-1.20.1-sources.jar',
          size: 50000,
          browser_download_url: 'https://github.com/author/arcana/releases/download/v1.4.2/arcana-1.4.2-1.20.1-sources.jar',
        },
      ],
    },
    {
      id: 100,
      tag_name: 'v1.4.1',
      prerelease: false,
      draft: false,
      published_at: '2025-05-01T00:00:00Z',
      assets: [
        { name: 'arcana-1.4.1-forge.jar', size: 90000, browser_download_url: 'https://github.com/author/arcana/releases/download/v1.4.1/arcana-1.4.1-forge.jar' },
        { name: 'arcana-1.4.1-neoforge.jar', size: 90000, browser_download_url: 'https://github.com/author/arcana/releases/download/v1.4.1/arcana-1.4.1-neoforge.jar' },
      ],
    },
  ];

  const fetchImpl = async (_url, init) => {
    seenHeaders.push(init.headers);
    if (mode === 'fresh') {
      return {
        status: 200,
        ok: true,
        headers: new Headers({ etag: '"etag-v1"' }),
        json: async () => releasesPayload,
      };
    }
    if (mode === '304') {
      return { status: 304, ok: false, headers: new Headers() };
    }
    return {
      status: 403,
      ok: false,
      headers: new Headers({ 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1800000000' }),
    };
  };

  const client = new GitHubReleaseClient({ fetchImpl });
  const binding = { owner: 'author', repo: 'arcana', assetGlob: 'arcana-*.jar' };

  const first = await client.listCandidates(binding);
  assert.equal(first.fromCache, false);
  assert.equal(first.candidates.length, 1);
  assert.equal(first.candidates[0].versionNumber, '1.4.2');
  assert.equal(first.candidates[0].integrity.integrityStatus, 'github-digest');
  assert.equal(first.candidates[0].integrity.hashVerified, true);
  assert.equal(first.ambiguous.length, 1);
  assert.equal(first.ambiguous[0].tag, 'v1.4.1');

  // ETag 304 returns cached releases without failing.
  mode = '304';
  const second = await client.listCandidates(binding);
  assert.equal(second.fromCache, true);
  assert.equal(seenHeaders[1]['If-None-Match'], '"etag-v1"');

  // 403 rate limit MUST throw GITHUB_RATE_LIMITED, never return empty candidates.
  mode = '403';
  await assert.rejects(
    () => client.listCandidates({ owner: 'other', repo: 'mod', assetGlob: '*.jar' }),
    (err) => err.code === 'GITHUB_RATE_LIMITED',
  );

  // Sidecar SHA-256 preferred over SHA-1; missing digest explicitly marked unverified-upstream-hash.
  const sidecarIntegrity = resolveAssetIntegrity(
    { name: 'mod-1.0.jar' },
    [
      { name: 'mod-1.0.jar.sha1', browser_download_url: 'https://github.com/a/b/releases/download/v1/mod-1.0.jar.sha1' },
      { name: 'mod-1.0.jar.sha256', browser_download_url: 'https://github.com/a/b/releases/download/v1/mod-1.0.jar.sha256' },
    ],
  );
  assert.equal(sidecarIntegrity.integrityStatus, 'sidecar-sha256');
  assert.equal(sidecarIntegrity.algorithm, 'sha256');

  const unverified = resolveAssetIntegrity({ name: 'mod-1.0.jar' }, []);
  assert.equal(unverified.hashVerified, false);
  assert.equal(unverified.integrityStatus, 'unverified-upstream-hash');
});

test('discoverUpdateHintsFromJar extracts explicit metadata links without guessing from filename', () => {
  const jarWithHints = makeZip({
    'META-INF/mods.toml': [
      'updateJSONURL="https://example.com/arcana/updates.json"',
      'issueTrackerURL="https://github.com/arcana-dev/arcana-tacz/issues"',
    ].join('\n'),
  });
  const hints = discoverUpdateHintsFromJar(jarWithHints, 'arcana-1.1.4.jar');
  assert.equal(hints.found, true);
  assert.equal(hints.updateJsonUrl, 'https://example.com/arcana/updates.json');
  assert.deepEqual(hints.suggestedGitHubRepo, {
    owner: 'arcana-dev',
    repo: 'arcana-tacz',
    url: 'https://github.com/arcana-dev/arcana-tacz',
  });

  // JAR with no links returns found: false (never guesses).
  const bareJar = makeZip({ 'META-INF/mods.toml': '[[mods]]\nmodId="mystery"\nversion="1.0.0"\n' });
  const bareHints = discoverUpdateHintsFromJar(bareJar, 'mystery-1.0.0.jar');
  assert.equal(bareHints.found, false);
  assert.equal(bareHints.suggestedGitHubRepo, null);
});
