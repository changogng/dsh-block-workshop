# Rust port report

All numbers come from the last `rust-anything gate <crate>` run recorded in each crate before enabling the exports. Enablement happens after gating, so a later `gate` on an enabled unit is expected to report that the original JavaScript file now contains the enable block.

| Crate | Original | Recorded cases matched | Held-out inputs matched | Gate |
| --- | --- | --- | --- | --- |
| `ai-rs` | `lib/ai.js` | 1101/1101 | 98 fresh + 0 perturbed | passed |
| `crash-diagnose-rs` | `lib/crash-diagnose.js` | 326/326 | 48 fresh + 50 perturbed | passed |
| `github-releases-rs` | `lib/github-releases.js` | 1028/1028 | 35 fresh + 0 perturbed | passed |
| `instance-profile-rs` | `lib/instance-profile.js` | 1266/1266 | 20 fresh + 50 perturbed | passed |
| `mod-compat-rs` | `lib/mod-compat.js` | 770/770 | 43 fresh + 0 perturbed | passed |
| `modrinth-rs` | `lib/modrinth.js` | 1642/1642 | 133 fresh + 0 perturbed | passed |
| `update-solver-rs` | `lib/update-solver.js` | 34/34 | 0 fresh + 0 perturbed | passed |
| `zip-rs` | `lib/zip.js` | 1546/1546 | 34 fresh + 0 perturbed | passed |

Shared checks passed for every crate: `cargo fmt`, `clippy -D warnings`, `cargo test`, unsafe-comment audit, no `unimplemented!`/`todo!`, no hard-coded recorded results, no program/file execution, build, recording integrity, API presence and behaviour. `comparison: exact`; no float tolerance, accepted differences or dropped cases were enabled.

## Runtime verification

- `node --test tests/*.test.mjs` with all enabled Rust exports: **155/155 passed** in 11.3 s.
- Re-running the JarJar nested decompression stress case with only the two small-input ZIP exports enabled: **3.4 s** (it took 209 s while the byte-heavy ZIP exports were also bridged as JSON markers).
- First GitHub-only Rust activation: targeted tests **39/39 passed**. Instance-profile activation: **24/24 passed**.

## Known limits and follow-ups

- Platform evidence is Windows x64 MSVC; other platforms use the JavaScript fallback until the same crates are built for them.
- `validateGitHubUrl` returns a `URL` object and stays JS; `validateGitHubBinding` stays JS because callers inspect `PclBoxError.code` / `status` / `details`.
- Zip byte-heavy operations stay JS to avoid JSON Buffer arrays; moving to native `Buffer` bridge signatures is the next step.
- Message text was compared for ZIP recording (`--messages`); other crates compare error class by default and their messages were copied from the original by hand.
- `modrinth-rs` date parsing covers the recorded ISO forms and does not implement every non-ISO string `Date.parse` accepts.
- `update-solver-rs` approximates `localeCompare` for non-ASCII version titles and measures its time budget with `Instant`; timeout outcomes can vary with machine speed as they do in JavaScript.
