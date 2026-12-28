# Block Workshop

**English** | [中文](README.md)

> An independent Minecraft resource manager for **DeepSeek Harness (DSH)**. Manage mods, shaders, resource packs, modpacks, world saves and local GitHub Releases mods per instance from the Web UI or an agent conversation.

![Block Workshop preview](docs/preview.svg)

- **Runtime**: DeepSeek Harness `^0.4.0-rc.1` (Web UI + `minecraft_manager` agent tool)
- **Stack**: Node.js ESM + React, with zero runtime npm dependencies and a prebuilt `client.js`
- **License**: [MIT](LICENSE)
- **Changelog**: [CHANGELOG.md](CHANGELOG.md)

Block Workshop is independently developed. It is not affiliated with, sponsored by, or endorsed by Mojang, Microsoft, Modrinth, CurseForge, PCL2 or HMCL, and contains no restricted third-party source code, word lists or art assets.


## Screenshots

> Captured from the running DSH 0.4.0-rc.1 + Block Workshop 2.2.1 with a Minecraft 1.20.1 · Forge instance.

| Discover | Search desk and AI search assistant |
| --- | --- |
| ![Discover](docs/screenshots/01-discover.png) | ![Search desk](docs/screenshots/02-search-desk.png) |
| Installed resources (AI match all sources) | Smart Studio |
| ![Installed resources](docs/screenshots/03-installed.png) | ![Smart Studio](docs/screenshots/04-smart-studio.png) |
| One-click localization | Version picker (recommended / installed / filters) |
| ![One-click localization](docs/screenshots/05-localization.png) | ![Version picker](docs/screenshots/06-version-picker.png) |
| Version search filter | |
| ![Version search filter](docs/screenshots/07-version-search.png) | |

## Highlights

- **Updates that are safe by construction**: candidates are downloaded to a temporary area and verified; real JAR metadata participates in compatibility checks; a snapshot is created before writes, and failures during verification, file writes or ledger saves can trigger automatic rollback.
- **Per-instance isolation inside one `.minecraft`**: version-isolated instances only see their own mods, shaders and resource packs in inventory, updates, snapshots and rollback; shared worlds and modpack entries remain owned by the game directory.
- **Try to update, not just block**: batch updates use bounded constraint solving and can fall back to newer-but-not-latest compatible versions when a conflict is detected. Items that cannot be solved are reported as deferred with a reason.
- **A path for local files too**: local mods can be explicitly bound to GitHub Releases sources, with candidate previews, integrity checks and a manual AI source-matching button.
- **AI is an optional assistant, not the default decision maker**: AI features such as search translation, recommendation research and source matching have explicit entry points or fallbacks; downloads, replacements and rollbacks still require user confirmation.
- **Bilingual interface and documentation**: the Web UI, job messages and this documentation are available in Chinese and English.
- **Smart Studio**: opt-in local hardware detection for performance tuning, theme-based modpack creation or modification, and localization scanning that builds Chinese resource packs, quest localization and a hardcoded-text dictionary.
- **Reversible mod disabling and higher-quality localization**: installed mods can be disabled by renaming them to `.jar.disabled` (or re-enabled later) alongside the existing remove-to-backup action; localization recognizes mod/IP context and canonical names, scans low-quality/OOC translations, and regenerates them with source-faithful wording.

## Installation

Install Block Workshop from **Plugin Manager** in DeepSeek Harness (DSH `0.4.0-rc.1` or a compatible version):

1. **Install from GitHub**: enter `https://github.com/changogng/dsh-block-workshop`
2. **Install a prebuilt archive**: open the [Releases page](https://github.com/changogng/dsh-block-workshop/releases), download `dsh-block-workshop-<version>.tgz`, and select it as a local package in Plugin Manager.

Once enabled, **Block Workshop** appears in the left sidebar and the `minecraft_manager` tool is registered for conversations with the agent.

## Core capabilities

### Multi-source discovery and optional AI

- **Modrinth + CurseForge search**: Modrinth works out of the box. CurseForge can use an official API key from the `CURSEFORGE_API_KEY` environment variable, or the explicitly enabled keyless MCIM mirror (`config.curseForgeMode`). Results from multiple sources are deduplicated and labelled with their source.
- **Zero-token Chinese aliases and AI translation**: common Chinese mod names and aliases are resolved locally to English search terms. More complex Chinese requests can use the configured DSH model, and project descriptions can be translated on demand and cached while the original text is preserved.
- **Source credits and wiki links**: the mod detail view adds a Source & references section with the original page (by real source), source code / repository, issue tracker, official mod wiki when available, plus search links for MCMod Wiki, Minecraft Wiki and the Chinese Minecraft Wiki. Descriptions can be expanded in full, and up to 6 official screenshots are shown with click-through to the original image.
- **AI memory that gets cheaper over time**: good AI search interpretations are distilled into `learned-aliases.json`, so the same request costs zero tokens on later runs (even after restart). Identical AI search interpretations, pack plans, tuning advice, recommendations and GitHub source matches reuse `ai-cache.json` (30-day TTL, 300-entry LRU). Translation texts, localization entries and related add-on lists already have their own persistent caches; AI crash diagnosis always reads fresh logs and never uses the cache.
- **Related add-ons tab on the mod detail page**: open any mod card and switch between **Overview / Related add-ons** at the top of the detail dialog. Related add-ons are AI-curated from real catalog searches rather than a live search box; the first time a mod is opened, the configured DSH model produces Chinese use-case summaries, added/changed content highlights and compatibility notes, cached in `$DSH_HOME/pclbox/addon-links.json`. Reopening the same project/version/loader shows the cached result instantly with no extra tokens, and can be refreshed manually. Installed/disabled, incompatible and wrong-base-mod candidates (for example Cursed Fate add-ons for Jujutsu Craft) are excluded; select and batch-install with automatic dependency resolution and a snapshot. The current version aims to list all matching add-ons: each gets a pick score from normalized downloads (50%) and maintenance recency (50%); the strongest few (up to 4) are pinned as Top picks, and every remaining add-on is listed below with Recommended / Recently updated / Most downloaded sorting. The Discover page now presents plain and AI search in one unified Search & discover desk. Backed by `POST /api/pclbox/addons/related`, `addons/install` and `search_addons(project_id)` / `install_addons`.
- **Recursive dependencies and optional add-ons**: installs resolve required dependencies; optional integrations marked by the author and AI-recommended additions can be included from the project page when requested. Every node is visible in the plan before confirmation.

### Instance discovery and atomic installation

- **Instance detection**: reads `.minecraft/versions/*/*.json` to identify the Minecraft version, Fabric, Forge, NeoForge, Quilt or vanilla, and Iris/OptiFine shader loaders. It supports automatic, version-isolated and shared directory strategies, bounded disk discovery and the native Windows folder picker.
- **Bounded parallel downloads and backups**: files download to a temporary area with a bounded pool (default 4), are verified by hash, then written in order. Replaced or removed files are never deleted directly; they are moved with their relative directory structure into `$DSH_HOME/pclbox/backups/`.

### Smart batch updates, snapshots and rollback

- **Two-round bounded backtracking**: a batch update is not blocked by one conflicting mod. Candidate JARs are read first (Forge `mods.toml`, Fabric `fabric.mod.json`, including loader-hybrid and JarJar metadata) and checked for dependencies/conflicts. Only conflict components expand alternate versions and automatic dependency nodes, with a bounded search and a second round for newly affected components when needed.
- **Pre-update snapshots and automatic rollback**: before a batch update, the plugin snapshots `mods`, `resourcepacks`, `shaderpacks`, `config`, `defaultconfigs`, `options.txt` and relevant ledger entries (the latest 5 snapshots per instance). If writing, verification or saving the ledger fails, a `pre-rollback` safety snapshot is saved first, then files are restored. The Updates page also offers a manual rollback at any time.
- **24-hour update-check cache**: results are cached per instance fingerprint, reused by the update command, and invalidated after installs, updates, removals or configuration changes.

### Local mods and GitHub Releases sources

- **Local adoption**: existing untracked files can be matched by SHA-1; mods not present on Modrinth are still added as `source: local` with metadata read from the JAR for dependency checks.
- **Explicit GitHub Releases binding**: a local mod can be bound to an `owner/repo`, a bounded filename glob (`assetGlob`), an optional tag prefix and a prerelease option. The manual **AI Match Source** button can fill the fields and candidate preview for review, but it never binds or installs by itself. On the Installed page, local mods of unknown origin also get a one-click **AI match source** button that directly uses the LLM to match a GitHub repository and release asset rule, still requiring user confirmation. The Installed page header also offers **AI match all sources (N)**: it detects every local mod with unknown origin, first searches Modrinth / CurseForge by title and modId and verifies a compatible version, then asks the model to infer a Modrinth slug / CurseForge ID / GitHub repository when the catalog misses and verifies the guess against real catalogs or GitHub release assets. Results are applied in a batch (Modrinth / CurseForge become trackable projects, GitHub gets a validated release rule); up to 24 entries per run, click again to continue. GitHub update downloads validate every redirect, verify a release digest or `.sha256`/`.sha1` sidecar (or mark the hash as unverified), check the top-level JAR `modId`, run compatibility preflight and participate in snapshots and automatic rollback.

### Read-only post-update crash diagnosis

On the Updates page, **Diagnose Recent Crash** scans only `crash-reports/` and the tail of `logs/latest.log` that are newer than the latest `update` snapshot (symlinks are rejected). It recognizes seven categories: Mixin conflicts, ABI changes, Java version mismatch (including class major-version decoding), out-of-memory errors, missing required dependencies, duplicate mod IDs and GPU/OpenGL driver crashes. Every result includes confidence, file and 1-based line number, verbatim excerpts, related recent updates, bilingual fix suggestions and a manual-rollback snapshot hint.

### Modpacks and world saves

- **Modrinth `.mrpack` modpacks**: manifests and file sizes are checked during preview; installation clones the selected compatible instance into a separate `versions/<pack-id>/` directory and applies `overrides/` and `client-overrides/` in the documented order. When a pack targets another Minecraft version or loader, the installer automatically reuses a matching installed instance in the same game directory as the profile base (Forge / NeoForge / Fabric / Quilt) without switching the current instance, and reports `PACK_ADAPTED` in the plan; it only fails with an explicit mismatch error when no matching instance exists. Recognized mods inside a pack can also be checked and updated individually.
- **World ZIPs**: HTTP(S) links and local ZIP files are supported. The plugin locates `level.dat`, validates path safety and extracts into `saves/`; online worlds with `ETag`/`Last-Modified` support update checks.

## Quick start

1. Open **Block Workshop** from the DSH sidebar, click **Configure Instance**, and connect your `.minecraft` folder (scan, browse or paste a path). Select the target version and release channel (stable only, or prefer prereleases).
2. Use **Discover** to search, open a project and confirm the install plan after reviewing the compatible version. The version list supports searching by version, game version or loader, a compatible-only filter, recommended and installed badges, and marks pack versions that can adapt to another installed instance.
3. Use **Installed** to review tracked resources, adopt existing files, or configure a **GitHub Source** for a local mod. Mod rows offer two choices: **Disable/Enable** (rename to `.jar.disabled`, reversible, nothing deleted) and **Remove** (moves the file into backups).
4. Use **Updates** to check and apply updates in a batch. If the game fails to start afterwards, use **Diagnose Recent Crash** for clues or roll back to a pre-update snapshot.
5. Use **Downloads** to watch live progress, byte counts, fallback-version notes and backup paths.

## Agent tool (`minecraft_manager`)

The same Host service and safety checks power the Web UI and the agent tool:

```text
Check Block Workshop status, set the game folder to D:\Games\.minecraft, choose 1.21.1-fabric, then preview the plan to install Sodium.
```

| Action | Description |
|---|---|
| `status` | Current instance, isolation path, tracked resources, snapshots and latest update check |
| `inspect` | Inspect a candidate `.minecraft` directory and list versions |
| `configure` | Save `game_dir`, `version_id_for_instance`, `isolation_mode`, `auto_dependencies`, `allow_beta`, `curse_forge_mode` |
| `search` / `project` | Search with instance filters, or read project details and compatible versions |
| `plan` | Read-only install plan preview (optionally `with_recommendations`) |
| `install` | Run an install (`wait: false` returns a job ID immediately) |
| `check_updates` / `update` | Check updates or apply them in a batch (`all: true` or `entry_ids`) |
| `restore_snapshot` | Restore a previous snapshot by `snapshot_id`; a safety snapshot is saved first |
| `uninstall` | Remove tracked resources and move their files to backups |
| `disable_mod` / `enable_mod` | Disable or re-enable tracked mods by `entry_ids`: rename to `.jar.disabled` or restore `.jar` in place, reversible and without moving files to backups |
| `adopt_existing` | Adopt untracked resources by SHA-1 and JAR metadata |
| `import_map` | Import a world ZIP from `url` or `local_path` into `saves/` |
| `preview_github_binding` | Preview GitHub Releases candidates and hash status without writing |
| `bind_github_source` / `clear_github_source` | Persist or clear a local mod's GitHub Releases source (never deletes the JAR) |
| `diagnose_crash` | Read-only diagnosis of recent post-update crash logs |
| `audit_instance` | Zero-token read-only instance audit: missing dependencies, conflicts, duplicate mod IDs, disabled mods and recent crash clues |
| `preview_ai_repair` / `apply_ai_repair` | Let the configured DSH model read real logs and instance evidence, build a repair plan, and apply it with an automatic snapshot |
| `preview_smart_tuning` / `apply_smart_tuning` | Preview or apply tuning mods and settings for a performance tier; hardware is probed locally only with `detect_hardware: true` |
| `preview_pack_builder` / `apply_pack_builder` | Preview theme- or prompt-based plans, then create an isolated pack or modify the current instance |
| `estimate_localization_tokens` / `apply_localization_pack` | Estimate localization gaps, suspect low-quality/OOC translations and token cost, or generate a Chinese resource pack and quest localization; supports `quality_audit` (default true) and `include_layer3` |
| `search_addons` / `install_addons` | `search_addons(project_id, refresh?)` reads or regenerates the cached related add-ons for a mod; `install_addons` installs selected project IDs from a `search_id` (dependencies and snapshot handled automatically) |
| `job` | Read background job progress and results |

## Smart Studio (2.1)

Every Smart Studio step is previewed and estimated first, and writes happen only after confirmation; operations that change the game directory create a snapshot first. Hardware information is read locally only after the user clicks **Detect Hardware**; it is never collected in the background or uploaded.

### Deep instance audit

The **0. Instance Audit** tab has a health-score ring gauge and a zero-token, read-only check of missing required dependencies, incompatible dependencies, duplicate mod IDs, disabled mods and recent crash clues. Findings offer one-click hand-off to Smart Tuning or Pack Modifier. JarJar nested libraries are not mistaken for duplicate top-level mods; both PCL disabled forms (`.jar.disabled` and `.jar.old`) are recognized and can be re-enabled. Backed by `POST /api/pclbox/studio/audit` and `audit_instance`.

### AI deep repair (model-driven)

**Ask AI to diagnose & repair** sends real snippets from recent `crash-reports` and `logs/latest.log`, active/disabled mods, missing dependencies, conflicts, `options.txt` and available snapshots to the configured DSH model. The model independently returns a root-cause diagnosis, confidence, strategy and executable actions. Actions are not limited to fixed rules: install missing or compatible mods (with version/loader validation), enable or disable mods, adjust `options.txt`, make exact text replacements in `config/` or `defaultconfigs/` files, or roll back to a named snapshot when the evidence points to a recent update. Issues requiring Java or GPU-driver changes become manual steps rather than invented actions. Proposed actions pass path-boundary, symlink, value-range and exact-text validation; after confirmation they run inside a snapshot-backed job with rollback on failure. Backed by `POST /api/pclbox/studio/repair/preview`, `POST /api/pclbox/studio/repair/apply` and `preview_ai_repair` / `apply_ai_repair`.

### Smart performance tuning

Recommends an `eco`, `balanced`, `high` or `ultra` tier from CPU core count, RAM and GPU information, with manual override. A read-only instance health pass checks duplicate mod IDs, dependencies and disabled mods first, then lists optimization mods for the current loader and Minecraft version, safe-disable suggestions (renamed to `.jar.disabled`), and `options.txt` values; the selected plan is applied together after confirmation.

### Pack builder and modifier

Uses themes such as building and shaders, Create technology, farming and cooking, or RPG adventure, or extra natural-language requirements, to resolve available mods, shaders and resource packs for the selected Minecraft version and loader. It can create an isolated `versions/<name>/` modpack (resolving required dependencies automatically), or produce a reviewable add/disable/re-enable/settings plan for the current instance; instructions such as “swap OptiFine for Sodium” and “re-enable disabled mods” are supported. It also supports non-destructive compatibility-adaptation prompts such as “do not disable my mods”: it prefers adding or re-enabling missing prerequisites, shows AI compatibility advice, and leaves conflict-disable suggestions unchecked by default.

### One-click localization

Scans `mods/` JARs for `en_us.json` / `zh_cn.json` gaps and estimates translation tokens, using a built-in Minecraft glossary, cross-mod deduplication and local cache to reduce repeated work. You can select the mods to localize; AI batches run with bounded concurrency. After confirmation it generates an independent Chinese resource pack, can localize FTB Quests / KubeJS / Patchouli guide text, and read-only scans `.class` files for hardcoded English to export a dictionary. It never modifies or repacks mod JARs. Auto-enabling the pack and switching `lang:zh_cn` are optional steps. AI batches use smaller safe chunks and a dynamic output budget; truncated (`max-tokens`) or missing replies, placeholder/newline/color-code validation failures are retried in progressively smaller batches. Any remaining gap is explicitly reported as **partial** with a remaining count instead of a false success. Rescans read the existing resource pack language files and `dsh-hardcoded-dictionary.json` and count only genuine gaps; incremental runs preserve the old dictionary. Patchouli books get adjacent `zh_cn` copies (existing translations are never overwritten); the modpack glossary is persisted in `localize-glossary.json` for zero-extra-token reuse on later incremental runs; JAR scan results are cached in process by fingerprint so unchanged JARs are not decompressed again.

Localization quality (v2.3):

- **Mod / IP context**: reads the mod name, description and authors from JAR metadata to identify the game, mod and source IP, then feeds that context into glossary extraction, translation and quality review; the same English word uses different canonical Chinese names depending on the work, with no cross-IP leakage.
- **Canonical term references**: built-in references for popular mods (Create, AE2, Mekanism, Thermal, Botania, Twilight Forest, Farmer's Delight, Ars Nouveau, Tinkers' Construct and more) and source IPs (Jujutsu Kaisen, Naruto, One Piece, Dragon Ball, Bleach, Fate, Touhou Project and more) are injected only when the instance context matches and the term occurs; the AI glossary continues to cover everything else.
- **Low-quality / OOC audit and regeneration**: every scan runs zero-token heuristics over existing `zh_cn` and old resource-pack translations (broken placeholders/newlines/color codes, garbled text, repetitive MT wording, untranslated residue, TODO placeholders) and reports `qualityAudit.heuristicIssues` with samples. Applying runs a model-based OOC / mistranslation / terminology-consistency review over existing translations (up to 180 entries per run, cached in `localize-quality-review.json`); flagged entries bypass stale translation memory, are regenerated with the high-quality prompt and replace the old problem entries in the pack. Disable with `qualityAudit` / `quality_audit` (default on).
- **Enhanced Layer 3 hardcoded scan**: walks every `.class` file ordered by GUI/tooltip/keybind/config/inner-class priority (up to 120 classes per JAR, 200 phrases per mod), accepts single-word button labels, leading format placeholders, positional placeholders, multi-line tooltips and broader punctuation while filtering Java descriptors, exception names, resource paths and log headers; the `dsh-hardcoded-dictionary.json` dictionary is merged incrementally and the scan reports covered/uncovered counts and samples.

Agent tool actions: `audit_instance`, `preview_ai_repair` / `apply_ai_repair`, `preview_smart_tuning` / `apply_smart_tuning`, `preview_pack_builder` / `apply_pack_builder`, and `estimate_localization_tokens` / `apply_localization_pack`.

## Security and data boundaries

- **Hop-by-hop redirects and credential isolation**: Modrinth, CurseForge, GitHub Releases and the image proxy validate every redirect manually (up to 5 hops) and reject untrusted hosts, non-443 ports, credentialed URLs and protocols such as `file:`. Cross-origin redirects strip `Authorization`, `Cookie` and the CurseForge `x-api-key`.
- **Integrity and path boundaries**: managed downloads go to temporary files and are verified by SHA-1 / SHA-512 / SHA-256. ZIP extraction rejects absolute paths, drive letters, `..`, symlinks, encrypted entries, unsupported compression methods and ZIP64, with limits on entry count (20,000) and extracted size (1 GiB by default). Snapshot restoration and crash-log scanning use `lstat()` and reject symlinks.
- **Downloaded content is never executed**: no scripts or executables inside modpacks, world ZIPs or mod JARs are run, and the game is not started automatically.
- **Same-origin API protection**: `/api/pclbox/*` is served by DSH's authenticated Web service, and every `POST` write checks same-origin `Origin`/`Host` and `Sec-Fetch-Site`.
- **Data directory**: plugin state lives under `$DSH_HOME/pclbox/` (`settings.json`, `state.json`, `update-check.json`, `backups/`, `snapshots/`, `tmp/`); files outside the game directory are never modified without permission.

## Known boundaries

- A modpack install does not download Minecraft itself or install a new loader version. The selected compatible instance must already have the required game version and loader.
- Static metadata checks cannot predict runtime Mixin conflicts that are not declared in `mods.toml` or `fabric.mod.json`. Use **Diagnose Recent Crash** and **Pre-update snapshots** for those.
- Automatic directory isolation uses directory heuristics. For unusual custom launcher run directories, select the isolation mode or target directory manually in the configuration page.
- Online worlds without `ETag` / `Last-Modified`, and local worlds, cannot be checked for updates automatically.
- `dsh-hardcoded-dictionary.json` is a read-only exported dictionary of hardcoded English strings; it requires a companion runtime bridge or external tool to consume it. The plugin never modifies or repacks mod JARs and never injects classes into the game on its own.

## Architecture

```text
dsh-block-workshop/
  index.js                  DSH plugin entry: /api/pclbox routes and minecraft_manager tool
  lib/
    service.js              PclBoxService state, lifecycle and domain orchestration
    planner.js              install plans, dependency/recommendation resolution, .mrpack preview
    updater.js              update checks, two-round solving orchestration, GitHub updates and crash diagnosis wiring
    update-solver.js        bounded backtracking and branch-and-bound batch solver
    mod-compat.js           mods.toml / fabric.mod.json / JarJar / @Mod compatibility checks
    github-releases.js      GitHub allowlist, bounded globs and integrity metadata
    crash-diagnose.js       read-only crash attribution (Mixin / ABI / Java / OOM / missing deps / duplicate IDs / GPU)
    hardware-tuner.js       local hardware probing and performance tuning plans
    pack-builder.js         themed modpack plans and current-instance modification
    localizer.js            localization gap scanning, translation cache and Chinese resource-pack generation
    ai-repair.js            model-driven crash repair: real log evidence, repair plans, config edits and snapshot-backed apply
    addon-discovery.js      AI addon discovery: query planning, candidate filtering, content summaries and related-links cache
    instance-profile.js     read-only instance health audit (real JAR metadata, disabled mods, duplicate IDs and options)
    downloader.js           bounded download pool, hop-by-hop URL checks and proxy support
    snapshots.js            pre-update snapshots, prevalidation and restoration
    catalog.js / modrinth.js  source catalog and Modrinth / CurseForge clients
    minecraft.js            instance discovery, version JSON and loader detection
    ai.js / chinese-aliases.js  DSH model bridge and zero-token Chinese alias table
    zip.js / fs-utils.js    safe ZIP parsing and atomic filesystem helpers
    routes.js / tool.js     HTTP routes and the agent tool definition
    folder-picker.js / proxy.js / constants.js / errors.js
  src/                      React source (client.jsx / studio.jsx / panels.jsx / dialogs.jsx / i18n.js / client.css)
  client.js                 prebuilt client bundle
  tests/                    built-in Node test suite (currently 165 passing tests)
  docs/                     preview and historical incident notes
```

## Development and tests

> For a local `link:` install, `package.json.name` must match the Loader entry name. `scripts/build-client.mjs` stamps the package name into the client module id, so local aliases and the public package name can build separately.

```bash
npm run build:client   # rebuild client.js with local esbuild (ESBUILD_PATH can override the binary)
npm test               # run all 165 unit, integration and security regression tests
node --check client.js # check the built client syntax
```

### Rust native modules

Data-only host logic (compatibility checks, the mod update solver, version normalizers, crash analysis, AI helpers, instance settings parsing) lives in `rust/*-rs` and is exported to the existing JavaScript modules through napi-rs. `rust-anything enable` writes the activation blocks; when the native addon cannot load, the plugin automatically falls back to JavaScript, and `RUST_ANYTHING_MODE=old` forces the fallback. `rust/PORT_REPORT.md` records recorded cases and gate results, and `rust/DECISIONS.md` explains what stays in JavaScript (network, callbacks, clocks, URL objects, large Buffers and validators whose `PclBoxError.code` is observed).

Prebuilt Windows x64 `.node` files ship in the repository. Rebuilding needs the Rust toolchain and MSVC Build Tools:

```powershell
cargo install rust-anything
rust-anything build rust\mod-compat-rs  # repeat for each crate
node --test tests/*.test.mjs
```

`zip-rs` only enables the small-input `validateZipLimits`; `findWorldRoot` stays in JavaScript because its localeCompare ordering is only approximated, and `crc32`, `listZipEntries`, `readZipEntry` and `buildZip` stay in JavaScript because JSON marker arrays make large byte inputs slow. The `update-solver-rs` implementation is kept for follow-up work; `solveModUpdates` currently runs in JavaScript, including timing and custom callbacks. See `rust/PORT_REPORT.md` for the complete post-audit enable list and reasons.

## History and references

- Chinese documentation: [README.md](README.md)
- 1.3 batch-update incident and fix matrix: [docs/INCIDENT-1.3-UPDATE.md](docs/INCIDENT-1.3-UPDATE.md)
- Full release history: [CHANGELOG.md](CHANGELOG.md)

## Disclaimer

Minecraft and related trademarks belong to Mojang Studios / Microsoft. Mods, shaders, resource packs, modpacks and worlds remain under their authors' distribution terms. Block Workshop uses public APIs only and does not bypass licenses or paid restrictions.
