# Port rules

- Recorded behaviour is the contract; do not edit `cases.jsonl` or lower comparison strictness to pass.
- An `undefined` argument and a `null` argument are different JavaScript inputs. Use `serde_json::Value` parameters where the original distinguishes them (`{"$undefined":true}` vs `null`), never `Option<Value>` in that position.
- Keep clocks, callbacks, network clients, filesystem orchestration and URL objects in JavaScript. `solveModUpdates` measures wall time and accepts a callback; `solveModUpdatesCore` is the deterministic Rust boundary.
- Do not return large byte arrays through the JSON marker bridge. Byte-heavy ZIP operations (`crc32`, `listZipEntries`, `readZipEntry`, `buildZip`) stay JS; `validateZipLimits` and `findWorldRoot` only receive small metadata arrays.
- Rust errors cross N-API as text. Restore `PclBoxError` class and machine code in a thin JS wrapper where callers rely on them (`zip.js`); keep validators whose `.code` is asserted on the JS path (`validateGitHubBinding`).
- When enabling a unit, select only exports whose return values and errors survive the bridge; `rust-anything enable --only ...` records the chosen subset in the audit log.
- Rebuild native addons with the MSVC toolchain (`rust-anything build <crate>`), then rerun the full `node --test tests/*.test.mjs` suite with Rust active.
