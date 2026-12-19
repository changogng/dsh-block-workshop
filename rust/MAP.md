# Rust port map

Goal: move data-only host logic of Block Workshop into Rust crates, keep the DSH plugin shell and React UI in JavaScript, prove each unit against recorded JavaScript behaviour, and keep JavaScript fallbacks for platforms without a built addon.

## Units

| Original | Rust crate | Bridged exports | Enabled in JS | State |
| --- | --- | --- | --- | --- |
| `lib/ai.js` | `rust/ai-rs` | 6 helpers | all 6 | gate passed; enabled |
| `lib/crash-diagnose.js` | `rust/crash-diagnose-rs` | `analyzeCrashText` | `analyzeCrashText` | gate passed; enabled |
| `lib/github-releases.js` | `rust/github-releases-rs` | 9 validators/helpers | 7 helpers; `validateGitHubUrl`, `validateGitHubBinding` stay JS | gate passed; partial enable |
| `lib/instance-profile.js` | `rust/instance-profile-rs` | 10 sync helpers | all 10 | gate passed; enabled |
| `lib/mod-compat.js` | `rust/mod-compat-rs` | 7 pure compatibility functions | all 7 | gate passed; enabled |
| `lib/modrinth.js` | `rust/modrinth-rs` | 10 normalizers/filters | all 10 | gate passed; enabled |
| `lib/update-solver.js` | `rust/update-solver-rs` | `solveModUpdatesCore` | `solveModUpdatesCore`; timing wrapper stays JS | gate passed; enabled |
| `lib/zip.js` | `rust/zip-rs` | 6 pure ZIP functions | `validateZipLimits`, `findWorldRoot`; byte-heavy functions stay JS | gate passed; partial enable |

Out of scope: browser UI (`src/*.jsx`, `client.js`), DSH registration (`index.js`), route handler, tool facade, network clients, filesystem orchestration and anything that needs a callback across N-API.

## Evidence

See [PORT_REPORT.md](PORT_REPORT.md) for per-crate record counts, gate results and held-out totals, and `rust/audit.jsonl` for `rust-anything enable` history. Each crate keeps `rust-anything.json`, `recorded-from.json` and `cases.jsonl` next to `src/port.rs`.

## Rules

- Read `DECISIONS.md` before changing a unit boundary.
- Keep `cases.jsonl` and recorded JS untouched; fix `port.rs`, never the recording.
- Run `rust-anything diff <crate>` and `rust-anything gate <crate>` before enabling a unit.
- No `unsafe` in handwritten port code; generated bridge glue carries `// SAFETY:` comments.
- Keep the original JS behavior reachable whenever the native addon is absent, a callback/clock wrapper stays outside the port, or a data-lossy value (URL object, code-bearing error, large Buffer) would cross N-API.
- After enabling new exports, run `node --test tests/*.test.mjs`; the Rust path is used when the `.node` file loads.
