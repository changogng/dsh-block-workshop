# 方块工坊 · 独立的 Minecraft 资源管理插件

在 DeepSeek Harness 的 Web 界面里，按 Minecraft 实例管理模组、光影、材质包、整合包和地图。本项目是独立开发的 DSH 插件，与 PCL、HMCL 或其他启动器没有隶属、赞助或品牌关联；设计时仅研究了它们的公开实现，并采用不同的命名、界面与实现代码，没有复制受限制的源码或美术资源。

- 侧栏入口：**方块工坊**
- Agent 工具：`minecraft_manager`
- 当前支持：DSH `0.3.0-rc.4`，`desktop` profile 已安装并启用
- 源码仓库：`dsh-block-workshop`（GitHub 公开发布）
- 许可证：MIT

## 安装

在 DeepSeek Harness 的插件管理器中通过 GitHub 来源填写 `https://github.com/changogng/dsh-block-workshop`；或从 [v1.7.2 发布页](https://github.com/changogng/dsh-block-workshop/releases/tag/v1.7.2) 下载预构建包 `dsh-block-workshop-1.7.2.tgz` 并在插件管理中指定本地包。需要 DSH `0.3.0-rc.4` 或兼容版本。首次使用请在「方块工坊 → 配置实例」连接自己的游戏目录。

## 1.7.2 1.7.0 深度审计修复

- **本地模组收编修复**：补回 `service.js` 拆分时遗漏的 `readModJarInfo` 导入，修复 `adoptExisting()` 静默丢失版本号与标题退化的问题；清理无用导入与死函数。
- **GitHub 安全**：跨源重定向剥离 `Authorization`/`Cookie`、拒绝非 443 端口、校验重定向并释放 3xx 响应体；Release 请求加超时，ETag 缓存按 `owner/repo:perPage` 隔离并设容量上限。
- **更新与诊断加固**：GitHub 更新写入前兼容预检，不兼容 `UPDATE_BLOCKED` 不改原 JAR；状态保存失败回滚内存台账；Sidecar 有界流式读取；世界检查逐跳 URL 校验；取消信号不吞掉；崩溃日志扫描拒绝符号链接，修复 `abi-mismatch` 归因及关联更新为空。
- **前端与其他**：图片代理拒绝凭据/非 443 端口；清理过期诊断状态；GitHub 预览增加并发重入与请求指纹保护；补齐 8 个错误码 i18n（当前中英文各 532 键）。
- **测试**：当前 88 项通过（新增 7 项审计回归）。

## 1.7.1 手动 AI 匹配本地模组 GitHub 来源

- **手动触发**：GitHub 来源绑定弹窗新增「AI 匹配来源」按钮；打开弹窗不自动运行，点击后才搜索。
- **点击后自动回填**：AI 结合本地 JAR 元数据、modId/版本与 DSH 网络搜索结果，仅从已验证候选中选官方 GitHub 仓库，再从 Release 资产中选择资产 glob、版本前缀和预发布选项；弹窗字段与候选预览立即填好。
- **不会自动绑定**：`suggestGitHubBinding()` 与 `POST /github/ai-match` 严格只读；AI 不能选择候选列表外的仓库。用户核对后仍要点击「确认绑定」，不会自动下载或安装。
- **安全边界**：元数据与搜索摘要仅作不可信证据；不按模组名直接猜仓库。无模型时返回 `AI_UNAVAILABLE`。
- **测试**：当时 81 项通过（新增 AI 匹配、歧义收窄与只读验证）。

## 1.7.0 领域拆分收尾、GitHub 来源、崩溃诊断与页面过渡

- **服务拆分收尾**：`lib/service.js` 从 3,925 行降到 2,095 行，新增 `lib/planner.js`（安装规划、路径/节点、整合包清单与依赖递归）与 `lib/updater.js`（更新检查、批量求解编排、GitHub 更新、只读崩溃诊断）；公开行为保持兼容。
- **GitHub Releases 本地来源**：本地模组可在已安装列表打开绑定弹窗，显式设置 owner/repo、资产 glob、版本前缀和预发布选项，预览候选/哈希/歧义后确认。检查更新只提供严格升级；更新下载逐跳校验 GitHub 重定向，验证 digest/sidecar/未验证标记与 jar modId，写入前快照、失败自动回滚。新增 `/github/preview`、`/github/bind`、`/github/unbind` 与对应工具动作。
- **只读崩溃诊断**：更新页新增「诊断最近崩溃」，按最近 `update` 快照时间只读扫描之后的 crash-reports 与 latest.log，显示归因、置信度、文件行号、原文与关联近期更新，只提示可手动回退的快照 ID。新增 `GET /crash-diagnose` 与 `diagnose_crash`。
- **页面切换微过渡**：仅主标签切换播放一次约 185ms 的淡入上移；数据刷新不重播，遵守 `prefers-reduced-motion`，不改布局、焦点或滚动。
- **i18n**：新增 70 个中英文 key（各 514），清理 1.6.9 遗留的硬编码文案。
- **测试**：当时 79 项通过（新增 GitHub/崩溃诊断集成与单元测试）。

## 1.6.9 求解器加固、UI 反馈与下载/快照模块拆分

- **次新候选哈希预校验**：次新候选下载后先校验哈希，损坏候选立即删除并跳过；`solverStats.rejectedCorruptCandidates` 记录数量。
- **第二轮关联展开**：首轮求解仍有 deferred 且预算未耗尽时，识别被次新候选波及的干净分量，补充候选并再次求解；`solverStats.expansionRounds` 记录轮数。
- **UI 反馈**：任务横幅、完成 Toast、下载卡片显示次新兼容版本名称/版本号；`limitReached` 明确提示“安全兼容子集、未必全局最优”。加入用户要求的克制过渡、进度光带与 `prefers-reduced-motion`。
- **第一批拆分**：新增 `lib/downloader.js` 与 `lib/snapshots.js`；`service.js` 保留委托；恢复 `publicSnapshot` 的 `gameDir`/`appVersion` 字段避免 API 回退。
- **待接线模块**：`lib/github-releases.js`（有界 glob、GitHub 重定向白名单/ETag/限流/完整性提示/JAR 来源提示）与 `lib/crash-diagnose.js`（只读、按时间过滤的 Mixin/ABI 崩溃归因）已加入并有测试，但尚未接入路由、服务或前端。
- **测试**：当时 72 项测试通过。

## 1.6.8 批量更新接入有界回溯求解器

- **主流程接入**：`update()` 不再走 1.6.5 的贪心循环，而用 `solveModUpdates()` 求解；尝试同项目次新版本和自动依赖节点，选中候选直接进入最终安装计划、台账与更新前快照。
- **两步预算化懒展开**：先检查已下载的最新版组合，无冲突则直接更新、不额外探测；只有冲突连通分量才枚举最多 5 个候选版本，并受 `maxFallbackDownloads`（默认 24）与候选数/深度/状态数/时间预算限制。干净模组不展开、不额外下载。
- **候选与反馈**：新增 `listCompatibleVersions()`，遵循实例兼容过滤与稳定版/测试版通道；`updated[]` 带 `selectedVersionId`、`selectedVersionNumber`、`usedFallback`，`deferred[]` 带 `reason`、`issues`、`message`、`triedCandidates`，任务带 `solverStats` 和 `SOLVER_LIMIT_REACHED` 告警。
- **当前边界**：候选展开只针对首轮检测出的冲突分量；若次新候选又引入与首轮干净分量的新冲突，该干净分量的候选本次不会自动展开；预算化搜索不保证全局最优。
- **测试**：当时 65 项测试通过，新增 4 项端到端测试（次新版本、自动依赖多节点、测试版通道、预算耗尽反馈）。

## 1.6.7 自动回滚与有界回溯求解模块

- **更新中途失败自动回滚**：更新快照创建后，校验、文件移动或台账保存任意一步失败都会自动恢复更新前的资源目录与资源台账；动当前文件前先创建 `pre-rollback` 安全快照并保留原更新快照。错误带 `rolledBack`、`snapshotId`、`safetySnapshotId`、`rollbackError`。
- **故障注入测试**：覆盖中途写入失败、台账保存失败、后一个文件哈希失败和恢复中途失败；前三者验证 mods、config 与 state 完全恢复，第四种返回 `rolledBack: false` 且保留两份快照。
- **独立有界回溯求解器**：新增 `lib/update-solver.js` 与 `solveModUpdates()`，支持多候选版本回退、连通分量拆图、带剪枝的分支定界搜索，并有候选数、深度、状态数、时间预算四重上限；目标为更新数量优先、版本新鲜度次之，结果与输入顺序无关。
- **状态**：该版本中求解器是独立模块，尚未接入 `update()`；1.6.8 起接入主流程。
- **测试**：当时 61 项测试通过（新增 4 项自动回滚测试与 7 项求解器测试）。

## 1.6.6 安全与健壮性审查修复

- **图片代理加固**：手动跟踪重定向（最多 5 跳，每一跳重新校验 Modrinth/CurseForge 白名单），阻止跳转到内网的 SSRF；仅允许安全位图 MIME，拒绝 `image/svg+xml`；响应体流式读取并在字节上限处中止，不再整块读入内存；图片响应加上 `Content-Security-Policy: default-src 'none'; sandbox`。
- **跨站写请求与外部链接**：拒绝 `Sec-Fetch-Site: cross-site` 写请求并忽略 Host/Origin 大小写差异；`/jobs/clear` 先初始化服务；详情页与 AI 证据链接只渲染 `http:`/`https:`。
- **数据安全**：下载使用已校验的规范化 URL 并传递 `--max-filesize`；快照恢复先完整校验所有快照源文件存在和类型正确，再删除当前文件恢复，损坏快照不会清空实例；哈希校验报错显示可读文件名；下载信号合并带清理且兼容旧运行时。
- **前端小 bug**：修复大写 `LEVEL.DAT` 地图前缀、缺失/非法发布日期排序、任务标题/复制按钮样式冲突、搜索底部版本号未插值、CurseForge 来源标签、任务轮询瞬时错误、详情请求取消、更新选中项过期和剪贴板降级复制。
- **视觉细节（不改布局）**：降低背景浓度，补充中文衬线字体回退与数字 `tabular-nums`，统一 hover/focus 反馈，完善细滚动条样式。
- **测试**：当时 50 项测试通过，新增图片代理安全回归、跨站写拒绝、地图大写 `LEVEL.DAT`、非法日期排序、哈希错误文案与损坏快照不破坏现有文件等用例。

## 1.6.5 智能批量更新、版本求解与更新前快照

- **不再因一项冲突卡住整批**：一次更新多个选中项时，先下载候选 jar 并读取真实元数据，再求解整批可共存的版本。先尝试全部最新版；若版本约束冲突，就保留已兼容的项目并继续尝试其余项目，直到没有更多项目能通过；只有确实无法共存的条目会暂缓，其余最新版继续安装。暂缓的条目标题和原因在任务的 `deferred` 中返回。
- **版本范围判定补全**：Forge 版本比较改为数字、单词分段比较，支持 Minecraft 前缀版本（如 `1.20.1-1.4.12`）、`hotfix`/`post` 后缀、多段区间并集、空端点和普通 exact 版本。本机更新前 109 条 Forge 依赖约束原本有 25 条被判为 `unknown` 后跳过，现在全部能判定。Fabric `depends`/`breaks` 在模组 ID 对得上时参与检查，缺失的 Fabric 环境依赖不会误报。
- **缺失必需前置**：`mandatory=true` 的依赖即使不在实例中也会报 `missing-dependency`，不再因为找不到模组就跳过检查。
- **更新前快照**：资源更新前自动保存 `mods`、`resourcepacks`、`shaderpacks`、`config`、`defaultconfigs`、`options.txt` 和资源台账相关条目到 `$DSH_HOME/pclbox/snapshots/`，保留最近 5 个。更新页可一键回退；回退前会另存安全快照。不改存档与整合包版本目录。Agent 工具新增 `restore_snapshot`。
- **边界**：未在 `mods.toml`/`fabric.mod.json` 声明的 Mixin 或业务代码冲突，静态求解无法预知；插件不会把“无法判断”当成“不兼容”来阻止更新，这类故障可用更新前快照一键恢复。
- **调查记录**：[1.3 批量更新事故复盘与修复矩阵](docs/INCIDENT-1.3-UPDATE.md)。
- **测试**：当时 45 项测试通过，新增整批兼容求解（只暂缓冲突项）、补上依赖后的多轮重试、自动快照与回退（模组/配置/台账）、缺失必需依赖、复杂版本范围与 Fabric `depends`/`breaks` 用例。

## 1.6.1 本地模组纳管与嵌套元数据

- **不让模组留在台账外**：识别已有资源后，未纳管的模组/光影/材质包都会加入台账。匹配 Modrinth 的照常获得远程来源；匹配不到的项目（GitHub 发布包、CurseForge 独有文件、loader-hybrid 扩展）也会以 `source: local` 写入台账，显示在已安装页，可卸载、备份和计入库存；它们没有远程版本链接，不进入更新列表，也不显示为“缺少项目链接”的跳过项。
- **读取真实模组元数据**：本地纳管读取 Forge `mods.toml` 或 Fabric `fabric.mod.json` 的显示名和版本（如 Arcana 显示为 TACZExpands 1.4.2）；读取不到时退回文件名。
- **loader-hybrid 与 JarJar**：兼容性预检拆开 `META-INF/mod.jar` 外层，并递归读取 `META-INF/jarjar/*.jar`、`META-INF/jars/*.jar` 中的嵌套元数据；嵌套库参与依赖版本匹配，同 ID 的 JarJar 副本不会与独立安装副本误报重复。
- **版本范围**：支持数字版本后接常见限定词（如 `1.2.0-hotfix2`）；预发布版按低于同号正式版处理，可判断新版 Arcana 的 `tacz >= 1.2.0` 约束。
- **测试**：该版本新增本地未匹配文件纳管、重复识别不重复入账、loader-hybrid 内层依赖与嵌套 JarJar、带后缀版本区间等用例。

## 1.6 更新前兼容性预检

- **先验证，后落盘**：模组安装或更新会先下载并校验所有候选 jar，再检查应用这批更新后的最终模组集合；预检失败时整个批次中止，不修改任何文件或安装记录，并清理临时文件。
- **依赖与冲突检查**：读取 Forge/NeoForge `META-INF/mods.toml` 的必需/可选依赖版本范围，以及 `NOT-COMPATIBLE` 冲突；Fabric `fabric.mod.json` 的模组 ID 和版本也参与匹配（例如 ChunksFadeIn 与 Chloride 的冲突）。
- **发布包 ID 检查**：扫描候选 jar 的 `@Mod` 注解，与 `mods.toml` 的模组 ID 不一致时阻止更新（例如 Lost Cities Filter 1.2.1 的 `logfilter` 与 `lclogfilter`）。
- **只拦新问题**：更新前集合与模拟更新后集合对比，只阻断新出现的依赖或重复 ID 问题；错误提示列出具体需求、范围和实际版本。此类失败不会清除更新检查缓存。
- **边界**：读取 jar 元数据及常见 Forge 数字版本区间；缺失依赖仍由原依赖解析器处理，不逐项判断 Fabric 语义化版本范围，也不能发现没有元数据声明的纯运行时 bug。
- **测试**：当前 39 项测试通过；新增预检成功/阻断、依赖区间、`NOT-COMPATIBLE`、重复 ID、`@Mod` 不一致及兼容依赖补齐后批次通过等用例。

## 1.5.1 修复

- **修复“稳定版通道把已装 Beta 降级”**：更新检查现在会比较已安装版本与候选版本的发布时间；较旧的稳定版不会再被当作更新推荐，真正更新的稳定版仍正常出现。
- 新增“稳定版通道不推荐降级”的测试；当前 33 项测试通过。

## 1.5 效率更新

- **更新检查结果持久缓存**：检查结果写入 `pclbox/update-check.json`，按实例指纹隔离并缓存 24 小时；重新打开插件或重启 DSH 后直接显示上次结果，无需再检查。点击「检查更新」仍会立即强制刷新。
- **应用更新不重复检查**：点击「应用更新」后直接使用刚缓存的结果进入并行计划与下载，不再重新执行完整的检查更新阶段。
- **精确失效**：安装、卸载、导入地图、识别已有资源、修改配置、成功更新资源后缓存失效；更新失败且没有完成任何更新时缓存保留，可直接重试。
- **测试**：新增持久缓存跨服务实例恢复、过期、更新复用缓存和成功更新后失效的测试；33 项通过。

## 1.1 新增

- **多源目录**：Modrinth 官方 API + CurseForge。CurseForge 可以用你自己申请的官方 API key（DSH 环境变量 `CURSEFORGE_API_KEY`），也可以在配置里明确启用 **MCIM 镜像**（无需 CF key，但它是第三方公益缓存，需遵守其接入规则；当前配置可在 `config.curseForgeMode` 查看）。`auto` 模式只有官方 key 时不启用镜像。来源徽标会标明 `CurseForge · MCIM`。
- **中文搜索与简介**：普通搜索遇到中文会自动用当前 DSH 默认模型转成英文检索词；另有 AI 搜索栏，用一句话描述需求即可得到关键词与中文解读。详情页的中文简介由当前 DSH 默认模型即时翻译并缓存，明确标注为 AI 机器翻译，原文保留。模型不可用时，中文查询回退到本地 Minecraft 词表。
- **必需前置、可选联动与附属推荐**：模组安装默认自动递归必需前置；在详情页勾选“同时解析可选联动与附属推荐”后，计划还会包含作者在当前版本标注的 `optional` 模组，并由 AI 从兼容候选中挑选最多 3 个扩展。计划会显示每一层关系、选择理由与排序；推荐内容必须确认计划后才会下载。没有 AI 时不会自动加入未经证实的附属模组（作者标注的可选联动仍会列入计划）。同一模组经不同源出现时会按 slug 去重，避免装两个构建。
- **网络兼容性线索**：当 DSH 的 web 搜索服务与默认模型可用时，推荐步骤会先执行两条公开搜索（根模组不兼容信息、候选组合兼容性），把标题/链接/摘要作为线索交给模型辅助排除与排序；计划里展示被排除候选、理由与参考链接。模型也会结合依赖元数据中的 `incompatible`、版本发布时间（早于根版本 18 个月以上的候选会被标为陈旧排除）做保守判断。这些是线索而非兼容性保证。
- **游戏目录**：配置页新增“自动搜索磁盘”（有界扫描常见启动器目录、用户目录一层到三层以及常见游戏文件夹，按版本数排序）和“浏览选择目录…”（调用 Windows 原生文件夹选择器）。同时保留直接粘贴路径与常用目录列表。扫描设有时间与目录数量上限，不会遍历整个磁盘。
- **独立品牌**：对外名称统一为 **方块工坊 / Block Workshop**，已移除界面、插件标题、说明中的“PCL 风格”等品牌表述。内部目录、包名和 API/CSS 前缀沿用早期标识以保持已安装状态兼容；与 PCL、HMCL 没有任何隶属或合作关系。

## 1.3 新增

- **下载管理页**：顶部标签新增「下载管理」，展示任务总数、进行中、已完成、失败数量，以及每个任务的类型、状态、进度条、当前文件、字节数、错误信息、处理数量和备份目录。支持手动刷新与「清除已结束」；页面打开时每 1.8 秒刷新，运行任务时每 0.7 秒刷新。任务历史保存在 Host 进程内存中（最多 16 条），DSH 重启后会清空，但已安装台账和备份文件不受影响。
- **下载提速**：安装模组/前置时先以有界并发（默认 4）把所有文件下载并校验到临时区，再顺序落盘；整合包清单文件也以同样并发下载，而不是逐个等待。单文件流式写入增加 1 MiB 合并缓冲，减少小块写入；下载失败会清理已下载的临时文件并且不会开始落盘。并发数可通过 `PclBoxService` 的 `concurrency` 构造参数调整（1–8 实际可用；默认 4）。
- **稳定版 / 优先测试版**：配置页把原来的「自动包含测试版」开关改为二选一的「版本通道」：`仅稳定版` 只自动选择 release；`优先测试版` 只要存在兼容的 beta/alpha 就选择其中最新者，否则回退到最新稳定版。手动版本选择不受此设置限制；设置字段仍为 `allowBetaVersions`，旧的 `/api/pclbox/config` / Agent 工具参数 `allow_beta` 保持兼容。依赖解析、更新检查、整包安装、包内模组检查和推荐排序都使用同一通道策略。

## 1.2 新增

- **整合包内模组的更新检查**：对每个已安装的 Modrinth 整合包，递归扫描 `mods/` 下的 `.jar`，计算 SHA-1 后批量映射到 Modrinth 项目，再按包自身的 `.dsh-pclbox/pack.json` 记录的 Minecraft 版本与加载器挑选最新兼容稳定版（是否接受测试版遵循全局设置）。更新页新增「整合包内模组检查」汇总（已识别/总数/可更新数），可更新项会标注所属整合包。
- **整合包内模组的更新应用**：确认后下载并校验新文件，旧 jar 移到备份目录，在原路径替换；成功更新时同步 `modrinth.index.json` 中该文件的哈希、大小和下载地址。若新版本需要整合包内未识别的新增前置，则不会列为可单独更新，并提示更新整个整合包。更新检测基于 Modrinth 的 SHA-1 识别，外部文件、CurseForge 指纹识别和二进制修改过的 jar 不计入包内可更新项。
- **零 Token 的本地中文名索引**：新增自有的小型常见模组中文名/别名表（如「钠」→ sodium、「钠扩展」→ sodium extra、「机械动力」→ create、「高清修复」→ optifine）。命中时搜索直接把中文名变为英文检索词，不调用 DSH 模型；单字别名只接受精确查询，避免「玉」等常见字误匹配。AI 搜索按钮遇到本地命中也会走零 Token 路线。其余中文需求才使用 DSH 模型或本地通用词表。
- **完整 Forge 实例版本识别**：有些整合包/启动器写出的 Forge 版本 JSON 没有 `inheritsFrom` 或 `clientVersion`，而把完整库表直接放在版本目录。现在会从 `net.minecraftforge:fmlloader:<MC版本>-...` 或 `net.minecraft:client:<MC版本>` 库名推断 Minecraft 版本，避免把自定义整合包实例的 MC 版本误当成实例名，导致搜索 facet 返回 HTTP 400。

中文名搜索参考：[HMCL `LocalizedRemoteAddonRepository`](https://github.com/HMCL-dev/HMCL/blob/main/HMCL/src/main/java/org/jackhuang/hmcl/game/LocalizedRemoteAddonRepository.java) 用内置 `assets/addon/mod.csv` 的 CurseForge/Modrinth slug、中文主名、英文名与缩写做本地最长公共子序列匹配，最多取前三个中文命中再查询上游；[`AddonProjectInfoRegistry`](https://github.com/HMCL-dev/HMCL/blob/main/HMCL/src/main/java/org/jackhuang/hmcl/addon/AddonProjectInfoRegistry.java) 负责加载这些映射并排序。[PCL 主线](https://github.com/Meloong-Git/PCL/blob/805cbc97a5a9ea0965ead89f94155e5d3b69acf8/PCLCS/Resource/WikiEntry.cs#L31-L70) 使用内置 `WikiEntries.txt` 映射；[PCL-CE](https://github.com/PCL-Community/PCL-CE/blob/fe32b1347074ecb046ae45f8457d081b57e05312/PCL.Launcher.Core/Comp/ProjectQuery.cs#L219-L223) 则从内置 `mcmod.buf` 生成 SQLite `ModTranslation` 快照。HMCL 的 CSV 署名为 HMCL Authors / mcmod.cn，PCL 的数据同样有许可约束，所以这里没有复制其数据，只使用我们自行整理的小词表。

## 功能

- **发现资源**：通过 Modrinth 官方 API 搜索模组、光影、材质包和整合包，支持按当前实例的 Minecraft 版本与加载器过滤，以及相关度、下载量、关注数、最新发布、最近更新排序。
- **版本选择**：项目页读取真实版本列表；默认自动选最新稳定版，测试版默认不自动选择但可手动选择；已选版本再次核对兼容性和主文件。
- **依赖处理**：安装模组时读取所选版本的 `required` 依赖，递归解析并安装；已安装的前置跳过；必需依赖无法适配时拒绝不完整安装。默认不下载可选或内嵌文件；当用户在详情页启用推荐解析时，`optional` 与 AI 推荐扩展才会加入确认计划，`embedded` 从不解包下载。
- **文件校验**：只信任 Modrinth CDN、CurseForge 官方 CDN（或明确启用的 MCIM 镜像）提供的文件地址与重定向，使用产品级 User-Agent；下载时同时计算 SHA-1/SHA-512，与源提供的哈希比对，失败不落盘。官方 CurseForge 模式下只对 forgecdn 域名附加用户的 `x-api-key`。
- **实例目录**：读取 `.minecraft/versions/*/*.json`，识别 Minecraft 版本、Fabric/Forge/NeoForge/Quilt/原版，以及安装 Iris/OptiFine 的实例。支持自动、版本隔离、共享目录三种写入方式。
- **整合包**：解析 Modrinth `.mrpack`，校验文件哈希，按 `files[].path` 下载文件，解压 `overrides/` 后再解压 `client-overrides/`（与 Modrinth 文档一致），`env.client=unsupported` 的文件跳过。安装计划阶段会先下载并读取 `.mrpack` 清单，显示实际需要下载的清单文件数量与体积。整合包安装到新的 `versions/<pack-id>/` 目录，并复制当前所选实例的版本配置（加载器、libraries、启动参数等），不会修改原实例，也不会执行整合包内的脚本。
- **地图**：Modrinth 没有世界存档分类；地图页支持 HTTP(S) ZIP 链接或本地 ZIP 导入。会检查 `level.dat`、拒绝路径穿越和符号链接、限制条目数与解压大小、限制压缩算法，再解压到 `.minecraft/saves/<名称>/`。带 ETag/Last-Modified 的在线地图可在「更新」中检查并重新导入。
- **更新**：按当前实例的 Minecraft 版本与加载器检查已纳管资源，默认只升级到新的稳定版；更新前先下载校验到临时位置，再把旧文件移入备份；失败记录在任务结果中，不回滚已成功的其他项。单资源升级前显示影响提示。
- **备份与移除**：替换、移除资源时不会直接删除文件，而是移动到 `$DSH_HOME/pclbox/backups/<时间>-<任务>/`，保留相对目录结构；任务完成后进度卡会显示备份目录并可一键复制路径。
- **已有资源识别**：按文件 SHA-1 调用 Modrinth 批量哈希反查，把未纳管的模组、光影、材质包纳入管理；不移动或改写文件。未识别的文件保持原样，也不会被自动更新或删除。
- **风格化 Web 界面**：主面板与侧栏图标注册在 DSH 的 Web 插槽中，受 DSH 主题变量和明暗主题影响；包含发现、详情、安装计划确认、实例配置、已安装、更新、任务进度、地图导入、错误与空状态。中英文界面文本通过 Client Locale 服务注册和切换。
- **Agent 工具**：`minecraft_manager` 与 Web UI 调用同一个 Host 服务，可以用对话完成搜索、预览、安装、更新、移除、地图导入与识别已有资源。

## 使用

1. 在 DSH 左侧栏点击 **方块工坊**。
2. 点击 **配置实例**：可以点击 **自动搜索磁盘** 查找现有实例，或点击 **浏览选择目录…** 用文件资源管理器选择 `.minecraft`，也可以直接粘贴路径；点击 **检查目录**，选择一个版本并保存。
   - **自动判断**：版本目录下已有 `mods`、`resourcepacks`、`shaderpacks`、`saves`、`config`、`modpack.cfg` 或 `.dsh-pclbox-isolated` 时写入版本目录，否则写入 `.minecraft` 根目录。
   - **版本隔离 / 共享目录**：可以手动覆盖自动判断。其他启动器若使用了特殊的自定义运行目录，请以该目录为准手动选择或把对应目录作为游戏目录连接。
3. 在 **发现资源** 选类型、搜索并打开项目；选择版本后点击 **安装所选版本**，检查安装计划，再确认。
4. 在 **已安装** 查看纳管资源、识别已有资源或移除资源；在 **更新** 检查并应用更新。
5. 地图类型页用 ZIP 链接或本地 ZIP 导入；光影正常生效仍需要实例里已有 Iris 或 OptiFine，计划页会给出提示。

任务会显示在右下角进度条中。DSH 不允许同一时间运行多个写入任务；搜索和浏览不受影响。

### Agent 工具

对 DSH 直接说：

```text
先查看方块工坊状态。把 Minecraft 游戏目录设为 <目录>，版本 <版本 ID>，然后给这个实例安装 Sodium。
```

常用 `minecraft_manager` 动作：

| action | 作用 |
|---|---|
| `status` | 当前实例、版本、隔离目录、已纳管资源、库存统计、最近更新检查 |
| `inspect` | 检查候选 `.minecraft` 目录和版本 |
| `configure` | 保存 `game_dir`、`version_id_for_instance`、`isolation_mode`、`auto_dependencies`、`allow_beta` |
| `search` / `project` | 搜索项目、读取项目与兼容版本 |
| `plan` | 只预览安装计划，不写入文件 |
| `install` | 安装指定项目；`wait:false` 时立即返回 `job id` |
| `check_updates` / `update` | 检查并更新；`all:true` 或传 `entry_ids` |
| `uninstall` | 移除已纳管资源并移到备份 |
| `adopt_existing` | 按 SHA-1 识别实例里未纳管的模组、光影和材质包 |
| `import_map` | 以 `url` 或 `local_path` 导入地图 ZIP |
| `job` | 查询任务 |

写操作默认等待完成。工具定义和输出约束在 `lib/tool.js`。

## 调研结论与取舍

核查日期 2026-12-18，源码基于当时公开的 `main` 分支。

| 来源 | 核实到的事实 | 本插件的采用方式 |
|---|---|---|
| [PCL 主线源码](https://github.com/Meloong-Git/PCL) | 下载搜索由 Modrinth + CurseForge 组成，地图没有独立浏览分类，地图仅可能作为整合包内 `saves/*.zip` 安装；主线 2.99.0.0 删除 MC 下载功能，无开发者 key 时不提供整合包一键安装；PCL 许可证是自定义有限许可，不是可照搬代码的宽松许可证。 | 不复制源码或 PCL 美术。采用“搜索项目 → 选版本 → 主文件 → 哈希校验 → 前置提示”的流程，并在此基础上增加按实例直接安装、依赖递归、地图 ZIP、自动备份。 |
| PCL `ModModpack.vb` / `ResourceVersion.vb` | `.mrpack` 校验路径与 `/overrides`、`/client-overrides` 顺序；普通资源默认取 `files[0]`，主要看 SHA-1。 | 优先选择 `primary:true` 文件，同时验证 SHA-1/SHA-512；整合包按文档层次覆盖；1.1 起以用户自带的 CurseForge 官方 key 或用户明确启用的 MCIM 镜像接入 CurseForge。 |
| PCL `LocalResourceLoaders.vb` / HMCL `LocalAddonFile.java` | 更新识别基于内容哈希或指纹（Modrinth SHA-1、CurseForge MurmurHash2），更新还需匹配加载器、游戏版本与发布时间。 | 自己安装的资源保存项目/版本/哈希台账；已有资源可用 SHA-1 批量反查纳管。更新时重新取当前实例兼容版本，比较版本 ID 与发布时间。 |
| [HMCL 当前源码](https://github.com/HMCL-dev/HMCL) | 当前仓库是 `HMCL-dev/HMCL`（旧 `HMCL/HMCL` 404）；2026 年重构后核心是 `addon` 与 `modpack` 包，下载统一落到 `FileDownloadTask`；CurseForge API/CDN 需要自己的 key；地图只有 CurseForge 标签且不会自动解压到 `saves`；当前 Modrinth 下载路径有未传 checksum 的情况；overrides 处理顺序与 Modrinth 文档相反。 | 使用 `RemoteAddon`/HMCL 的实例运行目录概念设计隔离选择，但显式展示并在配置里可覆盖；安全校验全部在下载/解压前完成；采用与 PCL/Modrinth 文档一致的覆盖顺序。 |
| [Modrinth API 文档](https://docs.modrinth.com/api/) 与生产接口 | `/search` 的 `index` 是排序枚举，分页用 `offset`；搜索 `project_type` facet 可能混入其他主类型；loader 过滤用 `categories:`；版本过滤用 `loaders`/`game_versions` JSON 数组；支持按哈希批量查版本。 | 搜索后按主类型过滤；版本列表使用服务端过滤并再次校验；API 请求带 `dsh-pclbox/1.0.0 (DeepSeek Harness local plugin)` User-Agent；对 429/5xx 退避重试。 |
| [Modrinth `.mrpack` 格式](https://support.modrinth.com/en/articles/8802351-modrinth-modpack-format-mrpack) | `modrinth.index.json.files[]` 是相对实例路径，overrides 最后应用；文件由清单显式列出，不需要依赖求解器。 | 新增独立版本目录，克隆当前实例加载器配置；按清单逐个校验下载；不自动安装新加载器/游戏本体。 |

### 已知限制

- 只接入 **Modrinth**，没有接入 CurseForge（需要单独申请 API key，且 CDN 下载也要求 key）、MCIM 或 MC百科。地图因此不能搜索，只支持 ZIP 导入。
- **整合包不会安装新的加载器版本**。它在所选兼容实例的基础上新建 `versions/<pack-id>/`，复制该实例的版本配置（加载器、libraries、启动参数、资源索引等）并写入独立资源。它不会下载游戏本体；所选实例的加载器类型和 Minecraft 版本必须与整合包匹配。需要另一个加载器版本时，请先在 PCL2/HMCL/官方启动器中准备好该实例，再来安装。
- 自动隔离判断是目录启发式，不会解析 HMCL 的 `.hmcl/config/instance-game-settings.json` 或 PCL2 的所有自定义配置。遇到特殊运行目录时，请手动选择隔离方式或连接实际运行目录。
- 整合包更新是安装新版本目录并保留旧目录到备份，不合并用户修改，也不保留旧实例里的自定义设置。这样不会误删用户文件，但会占用更多空间。
- Modrinth 不带 ETag/Last-Modified 的在线地图无法自动检测更新；本地地图不检查更新。已有本地地图不会自动纳管。
- 不会自动启用游戏内的资源包或光影选项；不会启动游戏；不会检查游戏是否正在运行（计划页会提示先关闭游戏）。
- 适配对象是桌面版 DSH 当前提供的 Web GUI（`desktop` profile）和 `webServer` 服务；其他 profile 若没有 `tools` / `webServer` 服务，这个 bundle 会被跳过。
- 写入只作用于当前选择的 `.minecraft` 目录及其子目录。未纳管文件不会被删除或更新，除非用「识别已有资源」成功识别后纳入台账。

## 数据与配置位置

- 插件自己的数据：`$DSH_HOME/pclbox/`（当前 `C:\Users\12798\.dsh\pclbox`）
  - `settings.json`：所选游戏目录、版本、隔离方式和安装选项
  - `state.json`：每个游戏目录的已纳管资源台账
  - `backups/`：替换或移除前移动过来的原文件
  - `tmp/`：下载临时文件（任务结束后清理）
- 插件不会写 profile 的 `package.json` 或 `cordis.patch.yml`；安装由 `plugin_manager` 完成。
- 备份路径会显示在任务完成后的进度卡中，可一键复制并用文件资源管理器打开；目前没有自动回滚按钮。

## 安全规则

- **下载 URL**：Modrinth 文件必须是 `https://*.modrinth.com`，并检查重定向后的主机；整合包 `files[].downloads` 和地图链接只允许 HTTPS/HTTP（整合包只允许 HTTPS），拒绝 `file:`、带用户名密码的 URL 和非预期协议。图片代理只接受 `*.modrinth.com` 图片。
- **路径**：资源文件名使用跨平台安全文件名；zip 条目拒绝绝对路径、盘符、`..`、符号链接、加密条目、未知压缩算法和 Zip64；解压前限制条目数（20,000）和解压后总大小（默认 1 GiB）；写文件时再次确认目标在预期的游戏目录内。
- **下载**：单文件上限 320 MiB，整套压缩包解压上限 1 GiB；哈希不符会删除临时文件并重试下载（最多 3 次网络尝试），不会进入目标目录。
- **事务**：先写同目录临时文件或隔离 staging 目录，验证通过后再移动到位；覆盖前移入备份。任务失败时清理临时文件；整合包下载中途失败不会留下半成品版本。
- **不执行**：不执行整合包、地图 ZIP 或模组 JAR 中的任何脚本/可执行文件；不自动启动游戏。
- **HTTP 接口**：`/api/pclbox` 与 DSH Web 同源并受 DSH 认证保护；所有写操作还会检查 `Origin` 与 `Host` 一致，拒绝跨站页面调用。

## 开发与验证

```powershell
cd C:\DSH\plugins\dsh-pclbox
node scripts/build-client.mjs       # 重新构建 client.js（使用本机已有 esbuild）
node --test tests/*.test.mjs        # 后端、ZIP、HTTP 路由与 Agent 工具测试
node --check client.js
```

构建脚本默认查找 `C:/DSH/node_modules/.pnpm/esbuild@0.28.1/...` 或相邻版本，也可用 `ESBUILD_PATH` 指定 `esbuild/lib/main.js`。发布到其他机器时，只需要 `client.js`，无需用户安装构建依赖。

本次交付中执行过的验证：

- `node --test tests/*.test.mjs`：88 项通过，覆盖 ZIP 安全与解压、版本/加载器识别、搜索过滤、安装计划、依赖解析、哈希校验、冲突备份、更新、卸载、已有资源识别、地图导入、整合包安装/更新、HTTP 路由、跨站写入拒绝、Agent 工具，以及 CurseForge 映射/指纹、多源合并、AI 搜索与缓存翻译、可选/推荐计划、文件夹选择桥、整合包内模组哈希更新与备份、本地中文别名零 Token 搜索、自定义 Forge 实例版本推断、版本通道与任务历史清理、更新检查结果持久缓存、更新前模组兼容性预检、本地模组纳管与嵌套元数据、整批兼容求解、复杂版本范围、缺失必需依赖、Fabric depends/breaks、快照与回退、图片代理安全、快照完整性、大小写回归、自动回滚故障注入、有界回溯求解器、端到端接入、候选哈希预校验、第二轮展开、GitHub Releases 绑定/更新/哈希与只读崩溃诊断接入、AI 手动来源匹配与 1.7.0 深度审计回归。
- 真实 Modrinth 生产接口冒烟：搜索模组/光影/材质包/整合包、获取 Sodium 详情、安装 Sodium、在没有新版本时检查更新。
- 真实 Modrinth 生产接口整合包冒烟：安装 Fabulously Optimized 6.5.0（52 个下载步骤、48 个模组），成功创建独立版本目录并复制 Fabric 配置。
- 在现有 DSH 窗口内通过 Web UI：连接测试实例、搜索 Sodium、查看项目详情、查看安装计划、通过工具完成安装、检查更新、导入地图 ZIP、移除地图、识别已有资源，并在「插件」页核对中文标题、图标与详情预览图。测试使用的假实例、安装的资源与插件状态已在交付前清理，插件保持连接为空、等待用户选择真实 `.minecraft` 目录。
- 依据独立 UI/UX 评审修正了：整合包计划的实际下载数量、配置页的隔离/写入位置提示、详情计划错误固定在弹窗底部提示、更新页的未确认/跳过/部分失败状态、备份路径展示、卡片/详情的已安装标记、整合包库存统计、超过 200 个文件的识别截断提示、提交中阻止关闭弹窗、Tab 键盘导航、几类英文错误文案以及过小的元数据字号。
- 1.1 通过 Host 工具实测：AI 搜索 `优化帧数的轻量模组` 给出中文解读并跨 Modrinth/CurseForge 返回结果；Sodium 详情生成并缓存中文简介；带推荐的 Sodium 计划获得 AI 排序的附属模组，跨源重复的 Sodium 依赖被跳过；公开搜索线索成功返回。扫描、文件选择器与最终界面在交付前由构建和测试覆盖，未逐项做启动器式人工点击；参考 PCL-CE 的公开路径研究只用于设计对照。

## 目录

```text
dsh-pclbox/
  index.js                  Host 入口：注册工具与 /api/pclbox 路由
  lib/
    service.js              共享业务服务（搜索、计划、安装、更新、备份、世界导入、纳管）
    modrinth.js             Modrinth 客户端、版本兼容、搜索过滤与纯文本描述
    minecraft.js            版本 JSON、加载器、隔离目录与实例扫描
    zip.js                  ZIP 解析、CRC 校验与安全解压
    routes.js               Web API
    tool.js                 minecraft_manager 定义
    fs-utils.js / errors.js / constants.js
  src/client.jsx            React 面板与交互
  src/panels.jsx            发现、地图、已安装、更新视图
  src/dialogs.jsx           实例配置、详情、安装计划、确认对话框
  src/client.css            主题 token 驱动的样式
  src/i18n.js / api.js / icons.jsx / components.jsx
  client.js                 构建产物（DSH Client 模块）
  tests/                    Node 测试套件
  docs/                     插件详情图
```

## 免责声明

本插件与 Mojang、Microsoft、PCL2、HMCL 或 Modrinth 官方没有关联。Minecraft 及相关名称归其权利人所有。所有模组、光影、材质包、整合包和地图文件的许可由其作者决定，插件只按公开 API 提供的方式下载，不解除任何作品许可或付费限制。
