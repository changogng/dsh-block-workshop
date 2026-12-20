# Rust port map

Goal: move data-only host logic of Block Workshop into Rust crates, keep the DSH plugin shell and React UI in JavaScript, prove each unit against recorded JavaScript behaviour, and keep JavaScript fallbacks for platforms without a built addon. The v2.2.0 release enables 26 of the 50 bridged exports; see `PORT_REPORT.md` and ADR-006 for audit exclusions.

## Units

| Original | Rust crate | Bridged exports | Enabled in v2.2.0 | State |
| --- | --- | --- | --- | --- |
| `lib/ai.js` | `rust/ai-rs` | 6 helpers | 5: CJK check, search-plan helpers, token/usage estimates; `extractJsonObject` stays JS | gate passed; partial enable |
| `lib/crash-diagnose.js` | `rust/crash-diagnose-rs` | `analyzeCrashText` | `analyzeCrashText` | gate passed; enabled |
| `lib/github-releases.js` | `rust/github-releases-rs` | 9 helpers | 4: `isAllowedGitHubHost`, `isEligibleModJarAsset`, `extractVersionFromRelease`, `parseGitHubRepoUrl`; five others stay JS | gate passed; partial enable |
| `lib/instance-profile.js` | `rust/instance-profile-rs` | 10 sync helpers | 9; `resolveDependencySlug` stays JS | gate passed; partial enable |
| `lib/mod-compat.js` | `rust/mod-compat-rs` | 7 pure compatibility functions | none; all seven stay JS after audit | gate passed; disabled |
| `lib/modrinth.js` | `rust/modrinth-rs` | 10 normalizers/filters | 6: search hit, primary file, version normalization/filter/facets/builders; four stay JS | gate passed; partial enable |
| `lib/update-solver.js` | `rust/update-solver-rs` | `solveModUpdatesCore` | none; JS wrapper path remains | gate passed; disabled |
| `lib/zip.js` | `rust/zip-rs` | 6 pure ZIP functions | 1: `validateZipLimits`; `findWorldRoot` and byte-heavy functions stay JS | gate passed; partial enable |

Out of scope: browser UI (`src/*.jsx`, `client.js`), DSH registration (`index.js`), route handler, tool facade, network clients, filesystem orchestration and anything that needs a callback across N-API. Releases on this platform only enable Windows x64 addons; other platforms keep the JS implementations.

## Evidence

See [PORT_REPORT.md](PORT_REPORT.md) for per-crate record counts, held-out totals, check results and the reason each excluded export stays JS. `rust/audit.jsonl` is the append-only enable/disable/gate history. Each crate keeps `rust-anything.json`, `recorded-from.json` and `cases.jsonl` next to `src/port.rs`.

## Rules

- Read `DECISIONS.md` before changing a unit boundary.
- Keep `cases.jsonl` and recorded JS untouched; fix `port.rs` or exclude the export from the native path.
- Run `rust-anything diff <crate>` and `rust-anything gate <crate>` before enabling a unit; see PORT_REPORT for the clean-original gate procedure after source enable blocks exist.
- Do not enable an export because its recorded gate passes if the audit found an unrecorded behaviour difference. Record the exclusion in ADR-006 and `PORT_REPORT.md`.
- No `unsafe` in handwritten port code; generated bridge glue carries `// SAFETY:` comments.
- Keep the original JS behavior reachable whenever the native addon is absent, a callback/clock wrapper stays outside the port, or a data-lossy value (URL object, code-bearing error, large Buffer, host function/prototype) would cross N-API.
- After enabling new exports, run `node --test tests/*.test.mjs` with native modules and with `RUST_ANYTHING_MODE=old`.
