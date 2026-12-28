# 方块工坊 · Block Workshop

**中文** | [English](README.en.md)

> 面向 **DeepSeek Harness (DSH)** 的独立 Minecraft 资源管理插件——在 Web 界面与 Agent 对话中按实例安全地管理模组、光影、材质包、整合包、地图与本地 GitHub Releases 模组。

![方块工坊示意图](docs/preview.svg)

- **运行环境**：DeepSeek Harness `^0.4.0-rc.1`（Web UI + Agent 工具 `minecraft_manager`）
- **技术栈**：Node.js ESM + React（零运行时 npm 依赖，预构建 `client.js` 开箱即用）
- **许可证**：[MIT](LICENSE)
- **更新记录**：[CHANGELOG.md](CHANGELOG.md)

本项目为独立开发的 DSH 插件，与 Mojang、Microsoft、Modrinth、CurseForge、PCL2 或 HMCL 均无隶属、赞助或品牌关联，不包含任何受限制的第三方源码、词库或美术资源。


## 界面预览

> 截图来自正在运行的 DSH 0.4.0-rc.1 + Block Workshop 2.2.1（当前实例 Minecraft 1.20.1 · Forge）。

| 发现资源 | 搜索与 AI 搜索助手 |
| --- | --- |
| ![发现资源](docs/screenshots/01-discover.png) | ![搜索与 AI 搜索助手](docs/screenshots/02-search-desk.png) |
| 已安装管理（AI 匹配全部来源） | 智能工坊 |
| ![已安装管理](docs/screenshots/03-installed.png) | ![智能工坊](docs/screenshots/04-smart-studio.png) |
| 一键全量汉化 | 版本选择（推荐 / 已安装 / 筛选） |
| ![一键全量汉化](docs/screenshots/05-localization.png) | ![版本选择](docs/screenshots/06-version-picker.png) |
| 版本搜索过滤 | |
| ![版本搜索过滤](docs/screenshots/07-version-search.png) | |

## 项目亮点

- **把安全更新做完整**：候选版本先下载到临时区并校验，真实 JAR 元数据参与兼容性预检；写入前自动快照，校验、落盘或台账保存失败可自动回滚。
- **同一 `.minecraft` 下按实例隔离**：版本隔离实例的模组、光影与材质包台账、更新、快照和回滚只读取当前实例目录；共享的世界存档与整合包条目仍按游戏目录归属。
- **尽量更新，而不是一味阻止**：批量更新使用带预算的约束求解，能在冲突时尝试同项目的次新兼容版本；无法解决的项目会明确列为暂缓并说明原因。
- **本地资源同样有路径**：本地纳管模组可显式绑定 GitHub Releases 来源，支持候选预览、完整性校验和手动触发的 AI 来源匹配。
- **AI 是可选助手，不是默认决策者**：搜索翻译、整合包推荐、来源匹配等 AI 功能都有明确入口或回退；下载、替换与回滚仍由用户确认。
- **中英双语界面与文档**：Web 界面、任务提示和介绍文档都提供中文与 English 版本。
- **智能工坊**：按需本地检测硬件并给出性能调优方案，按主题创建或改造整合包，并扫描与生成实例汉化资源包、任务本地化与硬编码文本字典。
- **模组可逆禁用与高质量汉化**：已安装模组可一键禁用（重命名为 `.jar.disabled`）或重新启用，与「移除到备份」并列；汉化支持按模组/IP 上下文识别原著与社区惯用译名，扫描低质量/OOC 译文并在生成时重译为高质量版本。

## 安装

在 DeepSeek Harness 的 **插件管理** 中任选以下方式安装（需 DSH `0.4.0-rc.1` 或兼容版本）：

1. **通过 GitHub 仓库安装**：填写 `https://github.com/changogng/dsh-block-workshop`
2. **通过预构建压缩包安装**：前往 [Releases 页面](https://github.com/changogng/dsh-block-workshop/releases) 下载对应版本的 `dsh-block-workshop-<version>.tgz` 并在插件管理中选择本地包。

安装并启用后，左侧栏会出现 **方块工坊** 入口，同时向对话 Agent 注册 `minecraft_manager` 工具。

## 核心能力

### 多源发现与 AI 辅助
- **Modrinth + CurseForge 双源检索**：默认接入 Modrinth 官方 API；CurseForge 支持通过环境变量 `CURSEFORGE_API_KEY` 使用官方 API，或在配置页显式切换至免 Key 的 MCIM 镜像（`config.curseForgeMode`），跨源结果自动按项目去重并标注来源徽标。
- **零 Token 中文别名 + AI 检索翻译**：内置常见模组中文别名表（如「钠」「机械动力」「高清修复」），命中时零 Token 直接转英文查询；复杂中文需求自动调用 DSH 默认模型转译，并在详情页按需生成并缓存中文简介（保留原文）。
- **出处与百科链接**：模组详情新增「出处与百科」：原页面（按真实来源显示）、源代码 / 仓库、问题反馈、模组官方 Wiki（有则显示），以及 MC百科、Minecraft Wiki、中文 Minecraft Wiki 的搜索入口；详情简介可展开全文并最多显示 6 张官方截图，点击可查看原图。
- **越用越省 Token 的 AI 记忆**：AI 搜索解读会提炼好的中英文替换并写入 `learned-aliases.json`，同一需求再次搜索 0 Token（重启后仍有效）；AI 搜索解读、整合包方案、调优建议、推荐与 GitHub 来源匹配的相同请求复用 `ai-cache.json`（TTL 30 天、LRU 300 条）。翻译文稿、本地化词条与关联附属也各自持久缓存；AI 崩溃诊断始终读取最新日志，不走缓存。
- **模组详情页「关联附属」标签**：点开任意模组卡片，详情页顶部可在「模组详情 / 关联附属」之间切换。关联附属是已由 AI 基于真实目录检索整理好的候选，不是实时搜索框；首次打开某个模组时由当前 DSH 模型生成中文用途说明、新增 / 改动内容与兼容提示，并缓存到 `$DSH_HOME/pclbox/addon-links.json`，再次打开同项目/版本/加载器直接秒开且不再消耗 Token；可手动「刷新关联」。会过滤已安装 / 已禁用、不兼容当前实例以及不属于该基础模组的候选（例如 Cursed Fate 的附属不会混入 Jujutsu Craft），勾选后可批量安装（自动解析必需前置、创建快照）。当前版本会尽量收录全部匹配的附属：用下载量对数得分（50%）与最近维护时间得分（50%）计算每个附属的精品指数，把最强的一批作为「精品精选」置顶（最多 4 个），其余全部列在下方并可按综合推荐 / 最近维护 / 下载最多排序。发现页的普通搜索与 AI 搜索也已统一为「搜索与发现」工作台。对应 `POST /api/pclbox/addons/related`、`addons/install` 与 `search_addons(project_id)` / `install_addons`。
- **依赖递归与可选扩展推荐**：安装模组时自动递归解析 `required` 必需前置并跳过已装项；可在详情页勾选解析作者标注的 `optional` 联动与 AI 推荐扩展（结合公开网络兼容性线索与发布时间过滤），所有节点在确认计划前完全透明。

### 实例识别与原子安装
- **自动发现与隔离识别**：读取 `.minecraft/versions/*/*.json`，识别 Minecraft 版本、Fabric / Forge / NeoForge / Quilt / 原版以及 Iris / OptiFine 光影加载器，支持 **自动判断 / 版本隔离 / 共享目录** 三种写入策略，并支持有界磁盘扫描与 Windows 原生文件夹选择器。
- **有界并发下载与安全备份**：多文件先以有界并发（默认 4）下载至临时区并校验哈希，验证通过后再顺序落盘；所有替换或移除操作不直接删除原文件，而是完整保留目录结构移入 `$DSH_HOME/pclbox/backups/`。

### 智能批量更新、快照与自动回滚
- **两轮有界回溯求解**：批量更新不再因为单个模组冲突阻断整批——先下载候选 JAR 读取 `mods.toml` / `fabric.mod.json`（含 loader-hybrid 与 JarJar 嵌套元数据）并执行依赖/冲突预检；遇到冲突时仅对冲突连通分量懒展开同项目次新版本与依赖多节点（支持次新候选哈希预校验与第二轮波及分量展开），在预算内求出最大兼容更新集合。
- **更新前快照与故障自动回滚**：批量更新前自动快照 `mods`、`resourcepacks`、`shaderpacks`、`config`、`defaultconfigs`、`options.txt` 与台账条目（每实例保留最近 5 份）。写入、校验或台账保存任一步失败时，自动先留存 `pre-rollback` 安全快照再完整回滚；更新页也支持随时手动一键回退。
- **24 小时检查缓存**：更新检查结果按实例指纹持久化缓存，应用更新直接复用，发生安装/更新/卸载/改配后精确失效。

### 本地模组与 GitHub Releases 来源
- **本地纳管**：通过 SHA-1 批量反查把未纳管文件纳入管理；Modrinth 未收录的本地模组也会以 `source: local` 写入台账，读取 JAR 真实名称与版本参与依赖检查。
- **显式 GitHub Releases 绑定**：可为本地模组绑定固定 `owner/repo`、有界通配符（`assetGlob`）、版本前缀与预发布通道，支持在弹窗中手动点击 **AI 匹配来源** 辅助回填候选规则（严格只读、绝不自动绑定）。在「已安装」页，来历不明的本地模组还有一键「AI 匹配来源」按钮：直接由大语言模型匹配 GitHub 仓库与 Release 资产规则，仍由用户核对确认。此外，已安装页顶部提供「AI 匹配全部来源（N）」：自动检测所有未识别来源的本地模组，先用 JAR 元数据在 Modrinth / CurseForge 目录按标题与 modId 匹配并校验兼容版本，未命中时由模型推断 Modrinth slug / CurseForge ID / GitHub 仓库，再经真实目录或 GitHub Release 验证；结果可批量勾选应用（Modrinth / CurseForge 转为可跟踪项目，GitHub 写入已验证 Release 规则），每次最多处理 24 个并可再次点击继续。更新前逐跳校验 GitHub 重定向、验证 Release Digest / `.sha256` / `.sha1` 完整性与 JAR 顶层 `modId`、执行兼容性预检，并纳入快照与自动回滚保护。

### 只读更新后崩溃诊断
- 在更新页点击 **诊断最近崩溃**，按最近一次 `update` 快照时间戳只读扫描之后的 `crash-reports/` 与 `logs/latest.log`（严格拒绝符号链接），识别 Mixin 冲突、ABI 变更、Java 版本不匹配（解码 class 主版本）、内存溢出、缺失必需前置、重复 modId 与 GPU/OpenGL 驱动崩溃 7 类线索。每条结果附文件行号、置信度、原文片段、近期更新关联、中英文修复建议与手动回退快照提示。

### 整合包与地图管理
- **Modrinth `.mrpack` 整合包**：预览阶段即校验清单与文件体积；安装时基于当前兼容实例克隆配置到独立 `versions/<pack-id>/` 目录，按标准顺序应用 `overrides/` 与 `client-overrides/`；当整合包面向其他 Minecraft 版本或加载器时，会自动在同一游戏目录里寻找匹配的已安装实例作为克隆基底（Forge / NeoForge / Fabric / Quilt），无需切换当前实例，计划中明确给出 `PACK_ADAPTED` 提示；确实没有匹配实例时才明确报错。支持识别并单独更新整合包内已收录的模组。
- **地图存档 ZIP**：支持 HTTP(S) 链接或本地 ZIP 导入，自动定位 `level.dat` 并校验路径安全后解压至 `saves/`；带 `ETag` / `Last-Modified` 的在线地图支持检查更新。

## 快速上手

1. 在 DSH 左侧栏打开 **方块工坊**，点击 **配置实例** 连接 `.minecraft` 目录（可自动扫描、浏览选择或粘贴路径），选择目标版本与版本通道（`仅稳定版` / `优先测试版`）。
2. 在 **发现资源** 搜索并打开项目详情，核对兼容版本与安装计划后确认安装。版本列表支持按版本号 / 游戏版本 / 加载器搜索、仅看适配、查看推荐与已安装标记；可适配其他已安装实例的整合包版本会带「可适配」标记。
3. 在 **已安装** 查看全部纳管资源，点击 **识别已有资源** 纳管既有文件，或为本地模组配置 **GitHub 来源**；模组行提供 **禁用/启用** 与 **移除** 两个选项：禁用只重命名为 `.jar.disabled`（可逆），移除才会把文件移入备份目录。
4. 在 **更新** 检查并批量应用更新；如更新后启动异常，可使用 **诊断最近崩溃** 定位线索或一键回退至更新前快照。
5. 在 **下载管理** 查看任务实时进度、字节统计、次新版本回退提示与备份路径。

## Agent 工具（`minecraft_manager`）

在 DSH 对话中可直接驱动方块工坊（与 Web UI 共享同一 Host 服务与安全校验）：

```text
先查看方块工坊状态，把游戏目录设为 D:\Games\.minecraft 并选择 1.21.1-fabric，然后预览安装 Sodium 的计划。
```

| Action | 说明 |
|---|---|
| `status` | 查看当前实例、隔离路径、已纳管资源、快照列表与最近更新检查 |
| `inspect` | 检查候选 `.minecraft` 目录及可用版本列表 |
| `configure` | 保存 `game_dir`、`version_id_for_instance`、`isolation_mode`、`auto_dependencies`、`allow_beta`、`curse_forge_mode` |
| `search` / `project` | 按当前实例过滤搜索项目，或查看项目详情与兼容版本 |
| `plan` | 只读预览安装计划（可选 `with_recommendations`），不写入磁盘 |
| `install` | 执行安装（`wait: false` 时立即返回任务 ID） |
| `check_updates` / `update` | 检查更新或批量应用更新（`all: true` 或指定 `entry_ids`） |
| `restore_snapshot` | 回退到指定 `snapshot_id` 的更新前快照（回退前自动保存安全快照） |
| `uninstall` | 移除已纳管资源并将原文件移入备份目录 |
| `disable_mod` / `enable_mod` | 按 `entry_ids` 禁用或重新启用已纳管模组：重命名为 `.jar.disabled` 或恢复 `.jar`，不移动备份、可逆 |
| `adopt_existing` | 按 SHA-1 与 JAR 元数据纳管实例内未跟踪的资源 |
| `import_map` | 从 `url` 或 `local_path` 导入地图 ZIP 到 `saves/` |
| `preview_github_binding` | 只读预览本地模组的 GitHub Releases 绑定候选与哈希状态 |
| `bind_github_source` / `clear_github_source` | 持久化或解除本地模组的 GitHub Releases 来源绑定（不删 JAR） |
| `diagnose_crash` | 只读诊断最近一次更新后的崩溃日志与关联更新 |
| `audit_instance` | 0 Token 的只读实例深度体检：缺失前置、冲突、重复 modId、禁用模组与近期崩溃 |
| `preview_ai_repair` / `apply_ai_repair` | 让当前 DSH 模型读取真实日志与实例证据，生成并执行修复方案；执行前自动快照 |
| `preview_smart_tuning` / `apply_smart_tuning` | 按性能档位预览或应用优化模组与配置；`detect_hardware: true` 时才在本地探测硬件 |
| `preview_pack_builder` / `apply_pack_builder` | 按主题或文字需求预览，并创建独立整合包或改造当前实例 |
| `estimate_localization_tokens` / `apply_localization_pack` | 估算汉化缺口、低质量/OOC 译文与 Token，或生成中文资源包和任务本地化；可传 `quality_audit`（默认 true）与 `include_layer3` |
| `search_addons` / `install_addons` | `search_addons(project_id, refresh?)` 读取或重新生成某模组的关联附属缓存；`install_addons` 按 `search_id` + 所选项目 ID 安装（自动解析前置、创建快照） |
| `job` | 查询后台任务进度与结果 |

## 智能工坊（2.1）

智能工坊中的每一步都先给出预览与估算，确认后才写入；会修改游戏目录的操作会先创建快照。硬件信息只在用户点击“检测本机硬件”后于本地读取，不会在后台采集或上传。

### 实例深度体检

新增「0. 实例深度体检」子页签与健康度环形仪表盘，0 Token 只读检查当前实例的缺失必需前置、冲突/不兼容依赖、重复 modId、被禁用的模组以及最近一次崩溃诊断线索，并给出一键跳转到智能调优或改造修复的入口。JarJar 嵌套库不会被误判为重复顶层模组；PCL 的 `.jar.disabled` 与 `.jar.old` 两种禁用态都会被识别并可恢复。对应 `POST /api/pclbox/studio/audit` 与 `audit_instance`。

### AI 深度修复（模型实际参与）

「让 AI 分析并修复」会把最近 `crash-reports` 和 `logs/latest.log` 的真实日志片段、已启用/禁用模组、缺失依赖、冲突、`options.txt` 与可用快照交给当前 DSH 模型，由模型独立给出根因诊断、置信度、修复策略和可执行动作。动作不仅限于固定规则：可以安装缺失前置或兼容模组（自动校验版本/加载器）、启用或禁用模组、调整 `options.txt`、对 `config/` 与 `defaultconfigs/` 的文本配置做精确替换，或在证据指向最近更新时回滚到指定快照。不能自动解决的 Java、显卡驱动等问题会列入手动步骤；不会编造动作。方案先接受路径边界、符号链接、参数范围与精确文本匹配校验，用户确认后才执行，执行前自动创建快照，失败回滚。对应 `POST /api/pclbox/studio/repair/preview`、`POST /api/pclbox/studio/repair/apply` 与 `preview_ai_repair` / `apply_ai_repair`。

### 智能性能调优

按 CPU 核心数、内存和显卡信息推荐 `eco` / `balanced` / `high` / `ultra` 性能档位，也可以手动选择。先只读分析当前实例的模组健康度（重复 modId、依赖、已禁用模组等），再列出按加载器与 Minecraft 版本匹配的优化模组、安全禁用建议（改名为 `.jar.disabled`）和 `options.txt` 参数，确认后统一应用。

### 整合包搭建与改造

按建筑光影、机械动力、农业烹饪、冒险等主题，或按自然语言补充需求，解析当前 Minecraft 版本与加载器可用的模组、光影和资源包。可以创建独立的 `versions/<name>/` 整合包（自动解析必需依赖），也可以先对当前实例生成“新增/禁用/重新启用/参数调整”的改造方案；支持“把 OptiFine 换成钠”“恢复已禁用的模组”等替换和性能指令。也可按“不要禁用模组、通过保活适配解决兼容问题”的偏好规划：优先补齐或恢复缺失前置并给出 AI 兼容性建议，冲突禁用项默认不勾选。

### 一键全量汉化

扫描 `mods/` 中 JAR 的 `en_us.json` / `zh_cn.json` 差异并估算翻译 Token，利用内置 Minecraft 术语库、跨模组去重和本地缓存减少重复翻译。可按模组勾选汉化范围，AI 批处理采用有界并发；确认后生成独立中文资源包，也可处理 FTB Quests / KubeJS / Patchouli 引导书文本，并只读扫描 `.class` 中的硬编码英文导出字典；不会修改或重新打包任何模组 JAR。自动启用资源包和切换 `lang:zh_cn` 是可选步骤。AI 批次采用较小的安全批量、动态输出预算，并在截断（`max-tokens`）、漏译或占位符/换行/颜色代码校验失败时自动拆小重试；若仍有缺口会明确报告“部分完成”和剩余数量，不再误报成功。重新扫描会读取已有资源包的语言文件与 `dsh-hardcoded-dictionary.json`，只统计真实缺口；增量生成会保留旧字典。Patchouli 引导书会生成相邻的 `zh_cn` 副本（不覆盖已有翻译）；整合包术语表持久保存在 `localize-glossary.json` 供后续增量运行零额外 Token 复用；模组 JAR 扫描结果按指纹缓存在进程内，未变更的 JAR 不会重复解压。

汉化质量（v2.3 增强）：

- **模组/IP 上下文识别**：读取 JAR 元数据中的模组名称、简介与作者，判断所属游戏、模组与源作品/IP，并注入术语提炼、翻译与质检提示词；不同 IP 的同一英文词按语境采用各自的既定译名，禁止跨作品套用。
- **惯用译名参考**：内置常见模组（Create、AE2、Mekanism、Thermal、Botania、暮色森林、农夫乐事、新生魔艺、匠魂等）与作品 IP（咒术回战、火影忍者、海贼王、龙珠、死神、Fate、东方 Project 等）的官方/社区通行译名参考，仅在实例上下文命中且词条出现时注入；AI 术语表继续覆盖表外内容。
- **低质量/OOC 扫描与重译**：每次扫描以零 Token 启发式检查既有 `zh_cn` 与旧资源包译文（占位符/换行/颜色代码损坏、乱码、机翻重复、未翻译英文、TODO 占位等），在报告中给出 `qualityAudit.heuristicIssues` 与样例；应用时再由当前 DSH 模型对既有译文做 OOC/误译/术语不一致复审（每轮最多 180 条，结果缓存到 `localize-quality-review.json`），被标记的条目绕过旧翻译缓存重新生成高质量译文并覆盖旧资源包中的问题条目。可用 `qualityAudit` / `quality_audit` 关闭（默认开启）。
- **Layer 3 硬编码扫描增强**：遍历全部 `.class` 并按 GUI/提示/按键/配置/实例内部类优先级排序（每 JAR 最多 120 个类、每模组最多 200 条），支持单单词按钮标签、行首格式占位符、带位置参数的占位符、多行提示语与更宽标点，同时过滤 Java 描述符、异常名、资源路径与日志标题；`dsh-hardcoded-dictionary.json` 字典保留增量合并，扫描结果给出已覆盖/未覆盖条数与样例。

对应 Agent 工具动作：`audit_instance`、`preview_ai_repair` / `apply_ai_repair`、`preview_smart_tuning` / `apply_smart_tuning`、`preview_pack_builder` / `apply_pack_builder`、`estimate_localization_tokens` / `apply_localization_pack`。

## 安全与数据边界

- **逐跳重定向与凭据隔离**：Modrinth、CurseForge、GitHub Releases 与图片代理全部采用手动逐跳重定向校验（最多 5 跳），拒绝非受信任域名、非 443 端口、带凭据 URL 与 `file:` 等协议；跨源重定向自动剥离 `Authorization`、`Cookie` 与 CurseForge `x-api-key`。
- **内容完整性与路径边界**：所有受管下载先写临时文件并校验 SHA-1 / SHA-512 / SHA-256；ZIP 解压拒绝绝对路径、盘符、`..`、符号链接、加密条目、未知压缩算法与 Zip64，并限制条目数（20,000）和解压总大小（默认 1 GiB）；快照恢复与崩溃日志扫描均使用 `lstat()` 拒绝符号链接。
- **不执行任何下载内容**：绝不执行整合包、地图 ZIP 或模组 JAR 内的任何脚本或可执行程序，也不会自动启动游戏。
- **同源接口保护**：`/api/pclbox/*` 挂载于 DSH Web 服务并受其认证保护，所有 `POST` 写请求强制校验同源 `Origin`/`Host` 与 `Sec-Fetch-Site`。
- **数据目录**：插件状态保存在 `$DSH_HOME/pclbox/`（包含 `settings.json`、`state.json`、`update-check.json`、`backups/`、`snapshots/`、`tmp/`），绝不越权修改游戏目录之外的文件。

## 项目架构

```text
dsh-block-workshop/
  index.js                  DSH 插件入口（注册 /api/pclbox 路由与 minecraft_manager 工具）
  lib/
    service.js              PclBoxService 状态管理、生命周期与领域编排层
    planner.js              安装计划、依赖/推荐解析与 .mrpack 清单预览
    updater.js              更新检查、两轮回溯求解编排、GitHub 更新与崩溃诊断接线
    update-solver.js        有界回溯与分支定界批量更新求解器
    mod-compat.js           mods.toml / fabric.mod.json / JarJar / @Mod 兼容性预检
    github-releases.js      GitHub Releases 白名单校验、有界 glob 与完整性解析
    crash-diagnose.js       全场景只读崩溃日志归因引擎（Mixin / ABI / Java / OOM / 缺前置 / 重复 ID / GPU）
    hardware-tuner.js       本机硬件探测与性能调优计划
    pack-builder.js         主题整合包方案与当前实例改造
    localizer.js            汉化缺口扫描、翻译缓存与中文资源包生成
    ai-repair.js             模型驱动的崩溃修复：真实日志证据、修复计划、配置编辑与快照执行
    addon-discovery.js       AI 附属模组发现：查询规划、候选过滤、内容解读与关联缓存
    instance-profile.js     只读实例健康分析（真实 JAR 元数据、禁用模组、重复 ID 与选项）
    downloader.js           有界并发下载池、逐跳 URL 校验与代理支持
    snapshots.js            实例更新前快照创建、预校验与原子恢复
    catalog.js / modrinth.js多源目录与 Modrinth / CurseForge 客户端
    minecraft.js            游戏目录发现、版本 JSON 与加载器识别
    ai.js / chinese-aliases.js  DSH 模型桥接与零 Token 中文别名表
    zip.js / fs-utils.js    安全 ZIP 解析与原子文件系统工具
    routes.js / tool.js     HTTP API 路由与 Agent 工具定义
    folder-picker.js / proxy.js / constants.js / errors.js
  src/                      React 前端源码（client.jsx / studio.jsx / panels.jsx / dialogs.jsx / i18n.js / client.css 等）
  client.js                 esbuild 预构建前端产物
  tests/                    Node 内置测试套件（当前 165 项全量通过）
  docs/                     插件示意图与历史事故复盘（INCIDENT-1.3-UPDATE.md）
```

## 已知边界

- 整合包安装不会下载 Minecraft 本体或安装新的加载器版本，需要所选兼容实例已具备对应游戏版本与加载器。
- 静态元数据预检无法预测未在 `mods.toml` / `fabric.mod.json` 中声明的纯运行时 Mixin 冲突；如遇此类崩溃，可直接使用 **诊断最近崩溃** 与 **更新前快照一键回退**。
- 自动目录隔离采用目录启发式识别，若使用第三方启动器的特殊自定义运行目录，可在配置页手动指定隔离模式或目标目录。
- 未提供 `ETag` / `Last-Modified` 的在线地图与本地地图无法自动检测更新。
- `dsh-hardcoded-dictionary.json` 是只读导出的硬编码文本翻译字典，需配套运行时桥接或外部工具读取；插件不会修改或重打包模组 JAR，也不会自动向游戏注入类。

## 开发与测试

> 本地以 `link:` 方式安装时，`package.json.name` 必须与 Loader 条目名一致；`scripts/build-client.mjs` 会用包名写入客户端模块 id，因此本地别名与公共包名可以分别构建。

```bash
npm run build:client   # 使用本机 esbuild 重新构建 client.js（可通过 ESBUILD_PATH 指定路径）
npm test               # 运行全部 165 项单元测试与集成/安全回归测试
node --check client.js # 校验前端构建产物语法
```

### Rust 原生模块

纯数据的主机逻辑（兼容性判断、模组求解、版本规范化、崩溃分析、AI 辅助函数、实例配置解析等）位于 `rust/*-rs`，通过 napi-rs 导出给现有 JavaScript 模块使用。启用标记由 `rust-anything enable` 生成；原生模块无法加载时自动回退到 JavaScript 实现，`RUST_ANYTHING_MODE=old` 可强制回退。`rust/PORT_REPORT.md` 记录录制用例、gate 结果和当前启用的导出范围，`rust/DECISIONS.md` 说明保留在 JavaScript 的边界（网络、回调、时钟、URL 对象、大 Buffer、需要 `PclBoxError.code` 的校验器）。

仓库随附 Windows x64 预编译 `.node`；重新构建需要 Rust 工具链与 MSVC Build Tools：

```powershell
cargo install rust-anything
rust-anything build rust\mod-compat-rs  # 其余 crate 同理，在对应目录执行
node --test tests/*.test.mjs
```

`zip-rs` 只启用输入很小的 `validateZipLimits`；`findWorldRoot` 因 localeCompare 排序近似、`crc32` / `listZipEntries` / `readZipEntry` / `buildZip` 因大字节数组经 JSON 标记桥接过慢而保留在 JavaScript。`update-solver-rs` 的核心与 Rust 实现都保留供后续修复，当前 `solveModUpdates` 由 JavaScript 执行（含计时与自定义回调）。发布审计后的完整启用清单与原因见 `rust/PORT_REPORT.md`。

## 历史与参考

- English documentation: [README.en.md](README.en.md)
- 1.3 批量更新事故复盘与修复矩阵：[docs/INCIDENT-1.3-UPDATE.md](docs/INCIDENT-1.3-UPDATE.md)
- 完整版本变更记录：[CHANGELOG.md](CHANGELOG.md)

## 免责声明

Minecraft 及相关商标归 Mojang Studios / Microsoft 所有。所有模组、光影、材质包、整合包和地图均遵循原作者设定的分发许可；本插件仅通过公开 API 按用户指令获取资源，不绕过任何许可或付费限制。
