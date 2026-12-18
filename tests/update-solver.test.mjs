import test from 'node:test';
import assert from 'node:assert/strict';
import { solveModUpdates } from '../lib/update-solver.js';
import { newModCompatibilityIssues } from '../lib/mod-compat.js';

function forgeInfo(fileName, modId, version, dependencies = []) {
  return {
    fileName,
    mods: [{ id: modId, version, displayName: modId, nested: false }],
    dependencies: dependencies.map((dep) => ({
      owner: modId,
      modId: dep.modId,
      versionRange: dep.versionRange ?? '*',
      mandatory: dep.mandatory ?? true,
      conflict: Boolean(dep.conflict),
      ecosystem: dep.ecosystem ?? 'forge',
    })),
    annotationMismatches: [],
  };
}

/**
 * Simulates the old greedy latest-only accept loop for comparison in acceptance tests.
 */
function runGreedyLatestBaseline(baseInfos, items) {
  const accepted = [];
  const replaced = new Set();
  const evaluate = (pairs) => {
    const rep = new Set();
    const added = [];
    for (const { item, candidate } of pairs) {
      for (const f of item.currentFileNames ?? []) rep.add(f.toLowerCase());
      for (const info of candidate.infos) added.push(info);
    }
    const after = [
      ...baseInfos.filter((info) => !rep.has(String(info.fileName).toLowerCase())),
      ...added,
    ];
    return newModCompatibilityIssues(baseInfos, after);
  };
  for (const item of items) {
    const latest = item.candidates[0];
    if (!latest) continue;
    const trial = [...accepted, { item, candidate: latest }];
    if (evaluate(trial).length === 0) {
      accepted.push({ item, candidate: latest });
      for (const f of item.currentFileNames ?? []) replaced.add(f);
    }
  }
  return accepted.map(({ item, candidate }) => ({ id: item.id, versionId: candidate.versionId }));
}

test('backtracking solves second-newest fallback where greedy latest-only updates 0 mods', () => {
  // Installed: engine 1.0.0 and plugin 1.0.0 (requires engine [1.0,2.0)).
  // engine has latest 3.0.0 (too new for plugin) and second-newest 2.0.0.
  // plugin has latest 2.0.0 (requires engine [2.0,3.0)).
  const baseInfos = [
    forgeInfo('engine-1.0.0.jar', 'engine', '1.0.0'),
    forgeInfo('plugin-1.0.0.jar', 'plugin', '1.0.0', [
      { modId: 'engine', versionRange: '[1.0.0,2.0.0)', mandatory: true },
    ]),
  ];

  const items = [
    {
      id: 'engine',
      title: 'Engine Core',
      currentVersionId: 'engine-1.0.0',
      currentFileNames: ['engine-1.0.0.jar'],
      candidates: [
        {
          versionId: 'engine-3.0.0',
          versionNumber: '3.0.0',
          infos: [forgeInfo('engine-3.0.0.jar', 'engine', '3.0.0')],
        },
        {
          versionId: 'engine-2.0.0',
          versionNumber: '2.0.0',
          infos: [forgeInfo('engine-2.0.0.jar', 'engine', '2.0.0')],
        },
      ],
    },
    {
      id: 'plugin',
      title: 'Engine Plugin',
      currentVersionId: 'plugin-1.0.0',
      currentFileNames: ['plugin-1.0.0.jar'],
      candidates: [
        {
          versionId: 'plugin-2.0.0',
          versionNumber: '2.0.0',
          infos: [
            forgeInfo('plugin-2.0.0.jar', 'plugin', '2.0.0', [
              { modId: 'engine', versionRange: '[2.0.0,3.0.0)', mandatory: true },
            ]),
          ],
        },
      ],
    },
  ];

  // Confirm greedy latest-only fails completely (0 updates).
  const greedyResult = runGreedyLatestBaseline(baseInfos, items);
  assert.equal(greedyResult.length, 0);

  // Bounded backtracking discovers [engine 2.0.0, plugin 2.0.0].
  const solved = solveModUpdates({ baseInfos, items });
  assert.equal(solved.deferred.length, 0);
  assert.deepEqual(
    solved.selected.map((s) => ({ id: s.id, versionId: s.versionId })).sort((a, b) => a.id.localeCompare(b.id)),
    [
      { id: 'engine', versionId: 'engine-2.0.0' },
      { id: 'plugin', versionId: 'plugin-2.0.0' },
    ],
  );
});

test('NOT-COMPATIBLE conflict search finds maximal compatible set independent of input order', () => {
  // mod_a 2.0 declares NOT-COMPATIBLE with both mod_b 2.0 and mod_c 2.0.
  // Greedy starting with [mod_a, mod_b, mod_c] picks only mod_a (1 mod);
  // backtracking always picks [mod_b, mod_c] (2 mods) regardless of input order.
  const baseInfos = [
    forgeInfo('moda-1.0.jar', 'moda', '1.0.0'),
    forgeInfo('modb-1.0.jar', 'modb', '1.0.0'),
    forgeInfo('modc-1.0.jar', 'modc', '1.0.0'),
  ];

  const itemA = {
    id: 'moda',
    title: 'Mod A',
    currentVersionId: 'a-1',
    currentFileNames: ['moda-1.0.jar'],
    candidates: [
      {
        versionId: 'a-2',
        versionNumber: '2.0.0',
        infos: [
          forgeInfo('moda-2.0.jar', 'moda', '2.0.0', [
            { modId: 'modb', versionRange: '[1.0.0,2.0.0)', mandatory: false },
            { modId: 'modc', versionRange: '[1.0.0,2.0.0)', mandatory: false },
          ]),
        ],
      },
    ],
  };
  const itemB = {
    id: 'modb',
    title: 'Mod B',
    currentVersionId: 'b-1',
    currentFileNames: ['modb-1.0.jar'],
    candidates: [
      {
        versionId: 'b-2',
        versionNumber: '2.0.0',
        infos: [
          forgeInfo('modb-2.0.jar', 'modb', '2.0.0', [
            { modId: 'moda', versionRange: '[1.0.0,2.0.0)', mandatory: false },
          ]),
        ],
      },
    ],
  };
  const itemC = {
    id: 'modc',
    title: 'Mod C',
    currentVersionId: 'c-1',
    currentFileNames: ['modc-1.0.jar'],
    candidates: [
      {
        versionId: 'c-2',
        versionNumber: '2.0.0',
        infos: [
          forgeInfo('modc-2.0.jar', 'modc', '2.0.0', [
            { modId: 'moda', versionRange: '[1.0.0,2.0.0)', mandatory: false },
          ]),
        ],
      },
    ],
  };

  // Greedy picks only mod_a when mod_a is first.
  const greedyFirstA = runGreedyLatestBaseline(baseInfos, [itemA, itemB, itemC]);
  assert.deepEqual(greedyFirstA, [{ id: 'moda', versionId: 'a-2' }]);

  // Backtracking yields the exact same maximal set [modb, modc] for every permutation.
  for (const permutation of [
    [itemA, itemB, itemC],
    [itemC, itemB, itemA],
    [itemB, itemA, itemC],
  ]) {
    const solved = solveModUpdates({ baseInfos, items: permutation });
    assert.deepEqual(
      solved.selected.map((s) => s.id).sort(),
      ['modb', 'modc'],
    );
    assert.equal(solved.deferred.length, 1);
    assert.equal(solved.deferred[0].id, 'moda');
    assert.equal(solved.deferred[0].reason, 'incompatible');
    assert.ok(solved.deferred[0].issues.length > 0);
  }
});

test('explicit Forge NOT-COMPATIBLE range blocks incompatible pair and picks fallback version', () => {
  const baseInfos = [
    forgeInfo('host-1.0.jar', 'host', '1.0.0'),
    forgeInfo('ext-1.0.jar', 'ext', '1.0.0'),
  ];
  const items = [
    {
      id: 'host',
      title: 'Host',
      currentVersionId: 'host-1.0',
      currentFileNames: ['host-1.0.jar'],
      candidates: [
        {
          versionId: 'host-2.0',
          versionNumber: '2.0.0',
          infos: [forgeInfo('host-2.0.jar', 'host', '2.0.0')],
        },
      ],
    },
    {
      id: 'ext',
      title: 'Extension',
      currentVersionId: 'ext-1.0',
      currentFileNames: ['ext-1.0.jar'],
      candidates: [
        {
          versionId: 'ext-2.1',
          versionNumber: '2.1.0',
          infos: [
            forgeInfo('ext-2.1.jar', 'ext', '2.1.0', [
              { modId: 'host', versionRange: 'NOT-COMPATIBLE', mandatory: false },
            ]),
          ],
        },
        {
          versionId: 'ext-2.0',
          versionNumber: '2.0.0',
          infos: [
            forgeInfo('ext-2.0.jar', 'ext', '2.0.0', [
              { modId: 'host', versionRange: '[2.0.0,3.0.0)', mandatory: true },
            ]),
          ],
        },
      ],
    },
  ];

  const solved = solveModUpdates({ baseInfos, items });
  assert.equal(solved.deferred.length, 0);
  assert.deepEqual(
    solved.selected.map((s) => ({ id: s.id, versionId: s.versionId })).sort((a, b) => a.id.localeCompare(b.id)),
    [
      { id: 'ext', versionId: 'ext-2.0' },
      { id: 'host', versionId: 'host-2.0' },
    ],
  );
});

test('solves lockstep mutual upgrade (e.g., main mod + addon) that fails individually', () => {
  const baseInfos = [
    forgeInfo('tacz-1.0.0.jar', 'tacz', '1.0.0'),
    forgeInfo('arcana-1.1.4.jar', 'arcana', '1.1.4', [
      { modId: 'tacz', versionRange: '[1.0.0,1.1.0)', mandatory: true },
    ]),
  ];
  const items = [
    {
      id: 'tacz',
      title: 'TACZ',
      currentVersionId: 'tacz-1.0.0',
      currentFileNames: ['tacz-1.0.0.jar'],
      candidates: [
        {
          versionId: 'tacz-1.1.4',
          versionNumber: '1.1.4',
          infos: [forgeInfo('tacz-1.1.4.jar', 'tacz', '1.1.4')],
        },
      ],
    },
    {
      id: 'arcana',
      title: 'Arcana',
      currentVersionId: 'arcana-1.1.4',
      currentFileNames: ['arcana-1.1.4.jar'],
      candidates: [
        {
          versionId: 'arcana-1.4.2',
          versionNumber: '1.4.2',
          infos: [
            forgeInfo('arcana-1.4.2.jar', 'arcana', '1.4.2', [
              { modId: 'tacz', versionRange: '[1.1.0,2.0.0)', mandatory: true },
            ]),
          ],
        },
      ],
    },
  ];

  const solved = solveModUpdates({ baseInfos, items });
  assert.equal(solved.deferred.length, 0);
  assert.deepEqual(
    solved.selected.map((s) => ({ id: s.id, versionId: s.versionId })).sort((a, b) => a.id.localeCompare(b.id)),
    [
      { id: 'arcana', versionId: 'arcana-1.4.2' },
      { id: 'tacz', versionId: 'tacz-1.1.4' },
    ],
  );
});

test('filters out candidates identical to currentVersionId and prefers fresher candidate when counts tie', () => {
  const baseInfos = [
    forgeInfo('solo-1.0.jar', 'solo', '1.0.0'),
    forgeInfo('unchanged-1.0.jar', 'unchanged', '1.0.0'),
  ];
  const items = [
    {
      id: 'solo',
      title: 'Solo',
      currentVersionId: 'solo-1.0',
      currentFileNames: ['solo-1.0.jar'],
      candidates: [
        { versionId: 'solo-1.0', versionNumber: '1.0.0', infos: [forgeInfo('solo-1.0.jar', 'solo', '1.0.0')] },
        { versionId: 'solo-2.0', versionNumber: '2.0.0', infos: [forgeInfo('solo-2.0.jar', 'solo', '2.0.0')] },
        { versionId: 'solo-1.5', versionNumber: '1.5.0', infos: [forgeInfo('solo-1.5.jar', 'solo', '1.5.0')] },
      ],
    },
    {
      id: 'unchanged',
      title: 'Unchanged',
      currentVersionId: 'unchanged-1.0',
      currentFileNames: ['unchanged-1.0.jar'],
      candidates: [
        { versionId: 'unchanged-1.0', versionNumber: '1.0.0', infos: [forgeInfo('unchanged-1.0.jar', 'unchanged', '1.0.0')] },
      ],
    },
  ];

  const solved = solveModUpdates({ baseInfos, items });
  assert.deepEqual(
    solved.selected.map((s) => ({ id: s.id, versionId: s.versionId })),
    [{ id: 'solo', versionId: 'solo-2.0' }],
  );
  assert.equal(solved.deferred.length, 1);
  assert.equal(solved.deferred[0].id, 'unchanged');
  assert.equal(solved.deferred[0].reason, 'no-distinct-candidate');
});

test('enforces candidate, depth, state, and time limits without hanging on dense conflict graphs', () => {
  const count = 16;
  const baseInfos = [];
  const items = [];
  for (let i = 0; i < count; i += 1) {
    baseInfos.push(forgeInfo(`m${i}-1.0.jar`, `m${i}`, '1.0.0'));
    const candidates = [];
    for (let c = 0; c < 8; c += 1) {
      // Every candidate conflicts with the next mod's updated versions to force backtracking.
      const next = (i + 1) % count;
      candidates.push({
        versionId: `m${i}-v${10 - c}`,
        versionNumber: `${10 - c}.0.0`,
        infos: [
          forgeInfo(`m${i}-${10 - c}.0.jar`, `m${i}`, `${10 - c}.0.0`, [
            { modId: `m${next}`, versionRange: '[1.0.0,2.0.0)', mandatory: false },
          ]),
        ],
      });
    }
    items.push({
      id: `m${i}`,
      title: `Mod ${i}`,
      currentVersionId: `m${i}-1.0`,
      currentFileNames: [`m${i}-1.0.jar`],
      candidates,
    });
  }

  const solved = solveModUpdates({
    baseInfos,
    items,
    limits: {
      maxCandidatesPerItem: 3,
      maxDepth: 10,
      maxStates: 200,
      timeBudgetMs: 500,
    },
  });

  assert.equal(solved.stats.limitReached, true);
  assert.ok(solved.stats.visitedStates <= 220);
  assert.ok(solved.stats.durationMs < 500);
  // The returned set must still be strictly conflict-free!
  const replaced = new Set(solved.selected.map((s) => `${s.id}-1.0.jar`));
  const afterInfos = [
    ...baseInfos.filter((info) => !replaced.has(info.fileName)),
    ...solved.selected.flatMap((s) => s.candidate.infos),
  ];
  assert.equal(newModCompatibilityIssues(baseInfos, afterInfos).length, 0);
  assert.ok(solved.selected.length > 0);
});

test('connected-component partitioning isolates unrelated mods from conflict clusters', () => {
  const baseInfos = [];
  const items = [];
  // 20 completely independent mods.
  for (let i = 0; i < 20; i += 1) {
    baseInfos.push(forgeInfo(`indep${i}-1.0.jar`, `indep${i}`, '1.0.0'));
    items.push({
      id: `indep${i}`,
      title: `Independent ${i}`,
      currentVersionId: `indep${i}-1.0`,
      currentFileNames: [`indep${i}-1.0.jar`],
      candidates: [
        { versionId: `indep${i}-2.0`, versionNumber: '2.0.0', infos: [forgeInfo(`indep${i}-2.0.jar`, `indep${i}`, '2.0.0')] },
      ],
    });
  }
  // Plus 2 interacting mods where latest conflicts and fallback succeeds.
  baseInfos.push(
    forgeInfo('lib-1.0.jar', 'lib', '1.0.0'),
    forgeInfo('app-1.0.jar', 'app', '1.0.0', [{ modId: 'lib', versionRange: '[1.0.0,2.0.0)', mandatory: true }]),
  );
  items.push(
    {
      id: 'lib',
      title: 'Lib',
      currentVersionId: 'lib-1.0',
      currentFileNames: ['lib-1.0.jar'],
      candidates: [
        { versionId: 'lib-2.0', versionNumber: '2.0.0', infos: [forgeInfo('lib-2.0.jar', 'lib', '2.0.0')] },
        { versionId: 'lib-1.5', versionNumber: '1.5.0', infos: [forgeInfo('lib-1.5.jar', 'lib', '1.5.0')] },
      ],
    },
    {
      id: 'app',
      title: 'App',
      currentVersionId: 'app-1.0',
      currentFileNames: ['app-1.0.jar'],
      candidates: [
        {
          versionId: 'app-1.2',
          versionNumber: '1.2.0',
          infos: [forgeInfo('app-1.2.jar', 'app', '1.2.0', [{ modId: 'lib', versionRange: '[1.5.0,2.0.0)', mandatory: true }])],
        },
      ],
    },
  );

  const solved = solveModUpdates({ baseInfos, items });
  assert.equal(solved.selected.length, 22);
  assert.equal(solved.deferred.length, 0);
  assert.equal(solved.stats.componentsSolved, 21);
  assert.ok(solved.stats.visitedStates < 40, `expected small visitedStates, got ${solved.stats.visitedStates}`);
  const pickedLib = solved.selected.find((s) => s.id === 'lib');
  assert.equal(pickedLib?.versionId, 'lib-1.5');
});
