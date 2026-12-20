# Rust port report

## v2.2.0 enabled surface

v2.2.0 ships eight gated Rust crates and enables **26 of their 50 bridged exports** across six addons. The other 24 bridged exports, and the host code that was never bridged (network clients, file/process orchestration, callbacks, clocks and large Buffers), run the original JavaScript implementation. `rust/audit.jsonl` is the enable/disable history.

| Crate | Original | Clean re-audit recorded cases | Held-out inputs | Gate | Enabled / bridged | Audit decision |
| --- | --- | --- | --- | --- | --- | --- |
| `ai-rs` | `lib/ai.js` | 1101/1101 | 98 fresh + 0 perturbed | passed | 5/6 | `extractJsonObject` stays JS: deeply nested valid JSON can overflow the Rust stack. |
| `crash-diagnose-rs` | `lib/crash-diagnose.js` | 326/326 | 48 fresh + 50 perturbed | passed | 1/1 | enabled |
| `github-releases-rs` | `lib/github-releases.js` | 1028/1028 | 39 fresh + 0 perturbed | passed | 4/9 | `validateGitHubUrl`, `validateGitHubBinding`, `matchAssetGlob`, `resolveAssetIntegrity`, `matchCandidatesFromReleases` stay JS (data-lossy URL/errors, sidecar selection and Unicode case folding). |
| `instance-profile-rs` | `lib/instance-profile.js` | 1266/1266 | 27 fresh + 50 perturbed | passed | 9/10 | `resolveDependencySlug` stays JS: `constructor` / `__proto__` lookup returns host functions/prototypes that the JSON bridge cannot reproduce. |
| `mod-compat-rs` | `lib/mod-compat.js` | 770/770 | 48 fresh + 0 perturbed | passed | 0/7 | no exports enabled; the implementation is kept and gated for follow-up work (see below). |
| `modrinth-rs` | `lib/modrinth.js` | 1642/1642 | 133 fresh + 0 perturbed | passed | 6/10 | `markdownToPlain` and its caller `normalizeProject`, plus timezone-sensitive `listCompatibleVersions` / `pickLatestCompatible`, stay JS. |
| `update-solver-rs` | `lib/update-solver.js` | 34/34 | 0 new | passed | 0/1 | `solveModUpdatesCore` stays JS: `localeCompare` approximation can choose a different tied/deferred update in large searches. |
| `zip-rs` | `lib/zip.js` | 1546/1546 | 34 fresh + 0 perturbed | passed | 1/6 | only small-input `validateZipLimits`; `findWorldRoot` and four byte-heavy functions stay JS. |

All 50 bridged exports were recorded and behavior-matched: **7,713 / 7,713 cases**, plus **427 fresh and 100 perturbed held-out inputs** in the clean re-audit. A recorded gate covers its recording and generated domain; it does not prove unrecorded edge types, time zones or malformed Unicode. The exclusions above came from the independent v2.2.0 pre-release audit.

## Gate evidence and checks

On 2026-12-20 all eight crates were re-gated with `rust-anything gate <crate>` in a detached worktree at `2f1ca0f`, with `lib/zip.js` restored to its recorded pre-port original. This avoids the live enabled tree's expected recording fingerprint check after `lib/zip.js` gained its generated header/wrapper imports. The eight passing gate entries are appended to `rust/audit.jsonl`.

Shared checks passed for every crate: `cargo fmt`, `clippy -D warnings`, `cargo test`, unsafe-comment audit, no `unimplemented!`/`todo!`, no hard-coded recorded results, no program/file execution, build, recording integrity, API presence and behaviour. `comparison: exact`; no float tolerance, accepted differences or dropped cases were enabled.

## Runtime verification

- Final v2.2.0 tree, 26 Rust-enabled exports: `node --test tests/*.test.mjs` → **156/156 passed** in 10.9 s.
- Forced JavaScript fallback (`RUST_ANYTHING_MODE=old`): **156/156 passed** in 9.6 s.
- The new audit regression covers `PclBoxError.code`/class restoration and `TypeError` for malformed ZIP arguments in both native and fallback paths.
- During port validation, limiting ZIP native bridging to small inputs brought the JarJar nested decompression stress case back to **3.4 s** from **209 s** with byte-heavy ZIP exports bridged as JSON markers.

## Pre-release audit exclusions (ADR-006)

- **AI:** `extractJsonObject` recursed on attacker/model-supplied deep JSON and could terminate the Node process with stack overflow; the original JS `JSON.parse` handles it. It is bridged and recorded but not enabled.
- **GitHub:** `matchCandidatesFromReleases` lost `PclBoxError.code` when its internal binding validation failed; `resolveAssetIntegrity` scanned sidecar groups out of JS `.find` order; `matchAssetGlob` misses Unicode final-sigma case folding. They stay JS together with URL-returning and code-bearing validators.
- **Instance profile:** `resolveDependencySlug("constructor")` and `"__proto__"` returned plain JSON objects instead of the original host function/prototype. It stays JS.
- **Modrinth:** Rust multiline regex anchors did not treat `\r`, U+2028 and U+2029 as line endings, affecting both `markdownToPlain` and `normalizeProject` (which calls its internal Markdown helper); naive date parsing treated timezone-less strings as UTC while JS uses local time, changing which compatible version is latest. Those four exports stay JS.
- **ZIP:** `findWorldRoot` used an approximate locale sort as its third key and could pick a different world root for names differing only by case; it stays JS. `validateZipLimits` remains enabled behind a JS boundary that maps only fixed error-message prefixes (never words inside a raw entry name) back to `PclBoxError.code` and preserves malformed-entry `TypeError`s.
- **Mod compatibility:** `$utf16` inputs for lone-surrogate strings were read as ordinary objects, turning version comparisons into `unknown` and dropping parsed mods; `mandatory` truthiness and some missing-field/`undefined` shapes also differed. All seven exports stay JS; the Rust implementation remains for a future fix.
- **Update solver:** the Rust `localeCompare` approximation changes ordering at equal ranks and tie-breaks in large components at the default search-depth boundary, selecting a different update set than JS. `solveModUpdatesCore` stays JS and the Rust implementation remains for a future locale-aware fix.

## Known limits and follow-ups

- Platform evidence is Windows x64 MSVC; other platforms use the JavaScript fallback until the same crates are built for them.
- The N-API JSON marker bridge preserves normal JSON values. Malformed UTF-16 (lone surrogates) can become U+FFFD in remaining string normalizers; custom prototypes, functions, getters and `Symbol.toPrimitive` are not general JS values on this boundary.
- ZIP recording compares messages; most other crates compare error classes by default, and their Rust error messages were copied from the original by hand.
- The single enabled ZIP function assumes ordinary entry arrays produced by `listZipEntries` (numeric fields). Generic iterables, accessor-backed exotic arrays and string/non-number size coercion are outside its native typed domain; internal callers always pass parser output. The JS wrapper restores `PclBoxError.code` and `TypeError` for malformed inputs.
- `cargo` dependency locks are committed for all eight crates (97 unique crates.io packages). An OSV `querybatch` on 2026-12-20 returned no known vulnerabilities for those exact versions; this is a point-in-time advisory check, not a full supply-chain audit.
- Follow-up work is to fix the excluded Rust edge cases, then add them to the enable lists one at a time with new recordings and full regressions. No excluded implementation is called at runtime.
