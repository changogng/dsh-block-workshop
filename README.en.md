# Block Workshop

**English** | [中文](README.md)

> An independent Minecraft resource manager for **DeepSeek Harness (DSH)**. Manage mods, shaders, resource packs, modpacks, world saves and local GitHub Releases mods per instance from the Web UI or an agent conversation.

![Block Workshop preview](docs/preview.svg)

- **Runtime**: DeepSeek Harness `^0.3.0-rc.4` (Web UI + `minecraft_manager` agent tool)
- **Stack**: Node.js ESM + React, with zero runtime npm dependencies and a prebuilt `client.js`
- **License**: [MIT](LICENSE)
- **Changelog**: [CHANGELOG.md](CHANGELOG.md)

Block Workshop is independently developed. It is not affiliated with, sponsored by, or endorsed by Mojang, Microsoft, Modrinth, CurseForge, PCL2 or HMCL, and contains no restricted third-party source code, word lists or art assets.

## Highlights

- **Updates that are safe by construction**: candidates are downloaded to a temporary area and verified; real JAR metadata participates in compatibility checks; a snapshot is created before writes, and failures during verification, file writes or ledger saves can trigger automatic rollback.
- **Per-instance isolation inside one `.minecraft`**: version-isolated instances only see their own mods, shaders and resource packs in inventory, updates, snapshots and rollback; shared worlds and modpack entries remain owned by the game directory.
- **Try to update, not just block**: batch updates use bounded constraint solving and can fall back to newer-but-not-latest compatible versions when a conflict is detected. Items that cannot be solved are reported as deferred with a reason.
- **A path for local files too**: local mods can be explicitly bound to GitHub Releases sources, with candidate previews, integrity checks and a manual AI source-matching button.
- **AI is an optional assistant, not the default decision maker**: AI features such as search translation, recommendation research and source matching have explicit entry points or fallbacks; downloads, replacements and rollbacks still require user confirmation.
- **Bilingual interface and documentation**: the Web UI, job messages and this documentation are available in Chinese and English.

## Installation

Install Block Workshop from **Plugin Manager** in DeepSeek Harness (DSH `0.3.0-rc.4` or a compatible version):

1. **Install from GitHub**: enter `https://github.com/changogng/dsh-block-workshop`
2. **Install a prebuilt archive**: open the [Releases page](https://github.com/changogng/dsh-block-workshop/releases), download `dsh-block-workshop-<version>.tgz`, and select it as a local package in Plugin Manager.

Once enabled, **Block Workshop** appears in the left sidebar and the `minecraft_manager` tool is registered for conversations with the agent.

## Core capabilities

### Multi-source discovery and optional AI

- **Modrinth + CurseForge search**: Modrinth works out of the box. CurseForge can use an official API key from the `CURSEFORGE_API_KEY` environment variable, or the explicitly enabled keyless MCIM mirror (`config.curseForgeMode`). Results from multiple sources are deduplicated and labelled with their source.
- **Zero-token Chinese aliases and AI translation**: common Chinese mod names and aliases are resolved locally to English search terms. More complex Chinese requests can use the configured DSH model, and project descriptions can be translated on demand and cached while the original text is preserved.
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
- **Explicit GitHub Releases binding**: a local mod can be bound to an `owner/repo`, a bounded filename glob (`assetGlob`), an optional tag prefix and a prerelease option. The manual **AI Match Source** button can fill the fields and candidate preview for review, but it never binds or installs by itself. GitHub update downloads validate every redirect, verify a release digest or `.sha256`/`.sha1` sidecar (or mark the hash as unverified), check the top-level JAR `modId`, run compatibility preflight and participate in snapshots and automatic rollback.

### Read-only post-update crash diagnosis

On the Updates page, **Diagnose Recent Crash** scans only `crash-reports/` and the tail of `logs/latest.log` that are newer than the latest `update` snapshot (symlinks are rejected). It reports Mixin injection failures, missing-class/ABI mismatches and related recent updates with confidence, file and 1-based line number, and verbatim excerpts. It only suggests a snapshot ID for manual rollback; it never modifies files or rolls back automatically.

### Modpacks and world saves

- **Modrinth `.mrpack` modpacks**: manifests and file sizes are checked during preview; installation clones the selected compatible instance into a separate `versions/<pack-id>/` directory and applies `overrides/` and `client-overrides/` in the documented order. Recognized mods inside a pack can also be checked and updated individually.
- **World ZIPs**: HTTP(S) links and local ZIP files are supported. The plugin locates `level.dat`, validates path safety and extracts into `saves/`; online worlds with `ETag`/`Last-Modified` support update checks.

## Quick start

1. Open **Block Workshop** from the DSH sidebar, click **Configure Instance**, and connect your `.minecraft` folder (scan, browse or paste a path). Select the target version and release channel (stable only, or prefer prereleases).
2. Use **Discover** to search, open a project and confirm the install plan after reviewing the compatible version.
3. Use **Installed** to review tracked resources, adopt existing files, or configure a **GitHub Source** for a local mod.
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
| `adopt_existing` | Adopt untracked resources by SHA-1 and JAR metadata |
| `import_map` | Import a world ZIP from `url` or `local_path` into `saves/` |
| `preview_github_binding` | Preview GitHub Releases candidates and hash status without writing |
| `bind_github_source` / `clear_github_source` | Persist or clear a local mod's GitHub Releases source (never deletes the JAR) |
| `diagnose_crash` | Read-only diagnosis of recent post-update crash logs |
| `job` | Read background job progress and results |

## Future plans

> These are planned directions. They are **not implemented yet** and have no delivery date; the current version does not include them.

### One-click beautiful modpack generation

We want to turn choosing a theme, selecting mods, configuring shaders and resource packs, and arranging settings into one reviewable flow. Based on a chosen play style, Minecraft version and loader, it would resolve a mutually compatible set, present a clear installation plan and trade-offs, and after confirmation create a separate modpack version directory. It would reuse the existing compatibility preflight, source validation and snapshot system rather than bypass them. Aesthetics and play style remain adjustable by the user; the recommendation would not be the only answer.

### Automatic hardware-aware mod tuning

The plan is to read user-authorized local hardware information (CPU, GPU, VRAM, RAM and so on), then suggest a more suitable mod set, shader/resource-pack tier and related settings with a reason for each adjustment. Performance profiles, manual overrides and whether local information may be read must stay under user control. Hardware details would not be uploaded in the background, and existing mods would not be deleted or replaced without confirmation. Exact support and detection methods will be evaluated before implementation.

Both directions will keep the project's safety rules: preview first, confirm before changes, snapshot before modifying, and allow rollback after a failure.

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
    crash-diagnose.js       read-only post-update crash attribution
    downloader.js           bounded download pool, hop-by-hop URL checks and proxy support
    snapshots.js            pre-update snapshots, prevalidation and restoration
    catalog.js / modrinth.js  source catalog and Modrinth / CurseForge clients
    minecraft.js            instance discovery, version JSON and loader detection
    ai.js / chinese-aliases.js  DSH model bridge and zero-token Chinese alias table
    zip.js / fs-utils.js    safe ZIP parsing and atomic filesystem helpers
    routes.js / tool.js     HTTP routes and the agent tool definition
    folder-picker.js / proxy.js / constants.js / errors.js
  src/                      React source (client.jsx / panels.jsx / dialogs.jsx / i18n.js / client.css)
  client.js                 prebuilt client bundle
  tests/                    built-in Node test suite (currently 117 passing tests)
  docs/                     preview and historical incident notes
```

## Development and tests

> For a local `link:` install, `package.json.name` must match the Loader entry name. `scripts/build-client.mjs` stamps the package name into the client module id, so local aliases and the public package name can build separately.

```bash
npm run build:client   # rebuild client.js with local esbuild (ESBUILD_PATH can override the binary)
npm test               # run all 117 unit, integration and security regression tests
node --check client.js # check the built client syntax
```

## History and references

- Chinese documentation: [README.md](README.md)
- 1.3 batch-update incident and fix matrix: [docs/INCIDENT-1.3-UPDATE.md](docs/INCIDENT-1.3-UPDATE.md)
- Full release history: [CHANGELOG.md](CHANGELOG.md)

## Disclaimer

Minecraft and related trademarks belong to Mojang Studios / Microsoft. Mods, shaders, resource packs, modpacks and worlds remain under their authors' distribution terms. Block Workshop uses public APIs only and does not bypass licenses or paid restrictions.
