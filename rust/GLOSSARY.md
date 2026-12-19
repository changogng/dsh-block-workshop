# Glossary

| Term | Meaning | Rust name |
| --- | --- | --- |
| mod | A Minecraft mod JAR tracked by an instance. | `mods` / mod id |
| shader / resource pack | ZIP resources in `shaderpacks` / `resourcepacks`. | kind |
| modpack | A `.mrpack` pack installed under `versions/<id>`. | `modpack` |
| world | A ZIP save installed under `saves/`. | `world` |
| instance | A `.minecraft` game directory plus its version-isolated or shared resources. | target |
| loader | Fabric, Forge, NeoForge, Quilt, Iris, OptiFine or vanilla. | loader |
| candidate | One selectable version of a tracked resource together with its parsed mod metadata. | candidate |
| base infos | Metadata of the currently installed files before an update. | `baseInfos` |
| interaction component | Connected mods whose files, provided ids or referenced ids can affect each other. | component |
| issue | Duplicate, missing dependency, version mismatch, conflict or annotation mismatch. | issue |
| selected | Update assignments chosen by the solver. | `selected` |
| deferred | Items the solver leaves at the current version, with the reason and issues. | `deferred` |
| budget | Solver bounds: candidate cap, depth, visited states or wall-clock time. | `budget` |
| snapshot | Backup of instance files/ledger before writes. | snapshot |
