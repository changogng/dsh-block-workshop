# 更新日志（Changelog）

本项目按语义化版本记录每次发布的主要变更。

## v1.8.0（智能工坊 / Smart Studio）

- **智能性能调优**：用户手动点击“检测本机硬件”后，在本地读取 CPU 核心数、内存与显卡信息，推荐 `eco` / `balanced` / `high` / `ultra` 性能档位；生成包含优化模组、安全禁用（`.jar.disabled`）和 `options.txt` 参数的可审查方案，确认后应用。
- **整合包搭建与改造**：新增建筑光影、机械动力、农业烹饪、冒险等主题与自然语言补充需求，按当前 Minecraft 版本与加载器解析模组/光影/资源包；支持新建独立 `versions/<name>/` 整合包，或对当前实例生成新增/禁用改造 Diff。
- **一键全量汉化**：扫描模组 `en_us.json` / `zh_cn.json` 差异并估算 Token，使用术语库、去重、持久缓存与格式占位符校验生成独立中文资源包；可处理 FTB Quests / KubeJS 任务文本，并只读扫描 `.class` 硬编码英文导出字典，不修改或重打包任何模组 JAR。
- **入口与工具**：新增「智能工坊」主标签页；新增 `/api/pclbox/studio/*` 路由与 `preview_smart_tuning`、`apply_smart_tuning`、`preview_pack_builder`、`apply_pack_builder`、`estimate_localization_tokens`、`apply_localization_pack` 等 Agent 工具动作。
- **文档**：README 中英双语同步，将原先“未来企划”的硬件调优和一键整合包升级为已上线能力并补充汉化说明。
- **测试**：125/125 通过（新增 8 项智能工坊端到端与单元测试）。

## v1.7.7.5（更新检查性能与界面打磨）

- **Modrinth 批量更新检查**：对稳定版通道使用 `/v2/version_files/update` 按一组筛选条件批量查询最新版本；测试通道或批量接口不可用时并发回退到逐项目版本查询。项目版本查询增加进行中去重，重复项目只请求一次。
- **并发度提升**：文件存在性检查、本地模组收编哈希与 Modrinth 哈希反查、整合包内模组扫描/哈希/批量查询以及 CurseForge 项目读取改为有界并发；更新结果仍按原始条目顺序输出。
- **界面打磨**：主导航标签增加滑动指示器和前后切换过渡；更新列表、资源卡片、下载卡片加入克制的阶梯入场，更新检查时显示骨架占位；更新日志卡片前清理 Markdown 语法，适配 `prefers-reduced-motion`。
- **带入状态**：本地收编时记录版本的 `publishedAt`，供后续更新新鲜度判断使用。
- **测试**：117/117 通过（新增 2 项更新检查性能与并发回归）。

## v1.7.7（修正多版本隔离实例串台）

- `state.json` 仍沿用按 `.minecraft` 目录分桶的格式，无需迁移；新增 `entryBelongsToTarget()` 后，版本隔离实例只把属于 `installRoot` 下自身 `mods` / `shaderpacks` / `resourcepacks` 目录的条目纳入台账，避免共享桶里其它版本的模组出现在当前实例。
- 引导数据、采用本地模组、安装、卸载、快照创建/恢复、自动回滚、安装规划、更新检查与批量更新、GitHub 本地来源绑定和崩溃诊断都经过实例归属过滤；共享型的世界存档与整合包条目仍按 `gameDir` 归属。
- 磁盘库存在统计时按允许的扩展名过滤，不再把 `.jar.disabled` 等禁用文件当作可纳管模组。
- 新增同一 `.minecraft` 下双隔离版本端到端回归测试；测试 115/115 通过。

## v1.7.6（修复侧栏入口缺失）

- 修复新版 DSH 客户端模块扫描在“Loader 条目名与包名不一致”时跳过插件的问题：本地开发链接使用 `@local/dsh-pclbox` 作为条目名，但包名此前是 `dsh-block-workshop`，导致服务端插件仍 active、浏览器却收不到客户端入口、侧栏没有「方块工坊」。
- `scripts/build-client.mjs` 不再写死 `@local/dsh-pclbox`，改为读取 `package.json.name` 作为 `__ModuleLoader__.load` 的模块 id；公共仓库安装时注册为 `dsh-block-workshop`，本地链接安装时注册为 `@local/dsh-pclbox`。
- 本地开发包的 `package.json.name` 与本地链接别名对齐；公共包名保持 `dsh-block-workshop`。新增回归测试，校验客户端 bundle 的模块 id 与包名一致，防止侧栏入口再次丢失。

## v1.7.5（英文首页与未来企划）

- 新增完整英文介绍文档 `README.en.md`，中文与英文首页顶部可互相切换。
- 首页补充“项目亮点”，强调安全更新闭环、兼容约束求解、本地来源路径以及“AI 是可选助手而非默认决策者”的边界。
- 中英文首页新增“未来企划 / Future plans”，明确列出“一键生成优美整合包”和“根据电脑性能自动调整模组”两个尚未实现、没有时间表的方向，并说明它们将继续遵守预览、确认、快照与回滚原则。
- 同步更新测试数量到 113 项；本版本为文档更新，不改变功能或数据格式。

## v1.7.4（压力审计修复）

- **并发写互斥**：服务增加显式独占操作令牌；安装、卸载、更新、配置、导入地图、采用本地模组、GitHub 绑定/解绑与快照恢复在启动或作业验证阶段互斥，并发请求返回稳定的 `409 BUSY`。初始化失败后可重试；状态保存失败时回滚内存台账。
- **模组兼容性**：支持 Fabric `^`、`~`、`||` 或条件、数组谓词合并与 `+build` 元数据处理；优先采用满足条件的嵌套 JarJar 副本；修复 JVM class 属性偏移读取，并为嵌套 JAR 总解压量增加 128 MiB 上限。
- **更新求解**：先求解较小连通分量，避免大冲突簇耗尽预算时饿死无关模组；预算耗尽且无其他冲突的 deferred 明确标记 `budget-exhausted`。
- **ZIP 与下载**：ZIP 目录记录识别注释内伪 EOCD，拒绝加密、符号链接、存储大小不一致和重叠目录；累计解压大小受控。下载检测提前断流；流式超限时取消响应体；重试等待可被取消。
- **路由加固**：请求体使用 Buffer 累计并在 413 时关闭连接；图片代理校验重定向并释放失败/超限响应体。
- **测试**：113/113 通过（新增 19 项压力与边界回归）。

## v1.7.3（下载链路与来源解析加固）

- **下载器逐跳校验**：`downloadOnce()` 改为手动跟随重定向（最多 5 跳），每跳重新验证协议、主机与端口；只向 `.forgecdn.net` 发送 CurseForge API Key，跨域后立即剥离，并释放 3xx/非 2xx/超大响应的 body。
- **GitHub 来源解析**：拒绝 `.` / `..` 仓库名、非 HTTP(S) 链接，以及 `topics`、`sponsors`、`orgs`、`search` 等 GitHub 保留顶层路径；抽出纯内存候选人匹配函数，AI 来源匹配只请求一次 Release 列表。
- **本地 JAR 与快照防护**：AI 来源匹配拒绝符号链接、非普通文件及超过 128 MiB 的本地 JAR；快照恢复预检使用 `lstat` 拒绝符号链接；CurseForge 重试退避可被取消并释放响应体。
- **前端与 i18n**：GitHub 绑定弹窗补上 `aiMatching` 确认守卫、解绑 busy 守卫和卸载后状态保护；补齐剩余错误码的中英文翻译（中英文键完全一致）。
- **文档整理**：README 重构为公开项目首页，版本历史迁移至本文件，移除本机路径和过期说明；新增示意图引用并补充开发与测试说明。
- **测试**：94/94 通过（新增 6 项回归与错误码 i18n 全覆盖守卫）。

## v1.7.2（审计加固版）

- **本地模组收编修复**：补回 `lib/service.js` 领域拆分时遗漏的 `readModJarInfo` 导入，修复 `adoptExisting()` 静默丢失版本号与标题退化问题；清理无用导入与死函数。
- **下载与重定向安全**：
  - `downloadOnce()` 改为手动逐跳重定向校验（最多 5 跳），每跳重新验证信任主机与 HTTPS，离开 `.forgecdn.net` 时剥离 `x-api-key`，并拒绝非 443 端口。
  - `fetchGitHubValidated()` 跨源重定向时剥离 `Authorization` / `Cookie`，拒绝非 443 端口并释放 3xx 响应体；`GitHubReleaseClient` 增加默认超时并将 ETag 缓存按 `owner/repo:perPage` 隔离（上限 100 条）。
  - `validateGitHubBinding()` 与 `parseGitHubRepoUrl()` 拒绝 `.` / `..` 路径穿越、非 HTTP(S) 协议及 GitHub 保留顶层路径（`topics/`、`sponsors/`、`orgs/`、`search/` 等）。
  - 图片代理拒绝包含凭据或非 443 端口的 URL 并释放 3xx 响应体；世界更新检查改为手动逐跳校验。
- **更新、快照与崩溃诊断加固**：
  - `updateGitHubMod()` 在写入文件前执行模组兼容性预检（不兼容时返回 `UPDATE_BLOCKED` 且不修改原 JAR），对 Sidecar 哈希文件采用有界流式读取，并在台账保存失败时回滚内存条目。
  - `suggestGitHubBinding()` 的回退通配符收窄改为在内存中基于已拉取的 Release 列表计算，单次 AI 匹配仅请求 1 次 GitHub API；拒绝读取符号链接或超限体积的本地 JAR。
  - `restoreSnapshotFiles()` 与 `diagnosePostUpdateCrash()` 统一改用 `lstat()` 拒绝符号链接；修复 `abi-mismatch` 完整类名提取与近期更新关联。
  - `CurseForgeSource._request()` 重试退避支持取消信号并释放非 2xx 响应体。
- **前端与双语补全**：
  - 更新/回滚/安装/卸载完成后自动清理过期崩溃诊断结果，并以请求代次拦截切换实例产生的陈旧响应。
  - `GitHubBindingDialog` 补齐 `aiMatching` 并发守卫与组件卸载保护。
  - 补齐全部 93 个 `PclBoxError` 错误码的中英文翻译（中英文键完全一致）。

## v1.7.1

- **手动 AI 匹配本地模组 GitHub 来源**：在 GitHub 来源绑定弹窗新增「AI 匹配来源」按钮（仅手动点击触发，绝不自动运行或自动绑定）。
- 结合本地 JAR 元数据、modId/版本与 DSH 网络搜索结果，仅从已验证候选中选择官方仓库并给出资产 glob、版本前缀与预发布建议，自动回填弹窗与预览供人工核对。
- 新增 `POST /api/pclbox/github/ai-match` 与 `suggestGitHubBinding()`（严格只读）。

## v1.7.0

- **领域模块拆分收尾**：`lib/service.js` 从 3,925 行精简至 ~2,095 行，拆出 `lib/planner.js`（安装规划、路径/节点、整合包清单、依赖递归）与 `lib/updater.js`（更新检查、批量求解编排、GitHub 来源更新、崩溃诊断）。
- **GitHub Releases 本地模组来源**：支持为本地托管模组显式绑定 `owner/repo`、有界 glob、版本前缀和预发布通道；更新时逐跳校验 GitHub 重定向、验证 digest/sidecar 哈希与 JAR 顶层 `modId`，写入前建快照、失败自动回滚。新增 `/github/preview`、`/github/bind`、`/github/unbind` 及对应 Agent 工具动作。
- **只读更新后崩溃诊断**：新增 `GET /api/pclbox/crash-diagnose` 与 `diagnose_crash`，按最近一次 `update` 快照时间只读扫描之后的 `crash-reports/` 与 `logs/latest.log`，识别 Mixin/ABI 冲突线索并提示可手动回退的快照 ID。
- **主标签微过渡与 i18n 补全**：为主标签切换加入约 185ms 的克制淡入上移过渡（遵守 `prefers-reduced-motion`），新增 70 组双语文案并清理硬编码文本。

## v1.6.9

- **次新候选哈希预校验**：次新候选下载后在进入求解器前即校验哈希，损坏候选直接剔除并尝试下一个。
- **第二轮关联展开**：当首轮次新候选引入与原“干净分量”的新冲突时，自动对波及分量执行第二轮候选展开并重新求解。
- **UI 反馈与首轮拆分**：任务横幅与完成提示展示降级采用的次新兼容版本及 `limitReached` 提示；拆出 `lib/downloader.js` 与 `lib/snapshots.js`。

## v1.6.8

- **批量更新接入有界回溯求解器**：`update()` 主流程接入 `solveModUpdates()`，支持同项目次新版本与自动依赖多节点候选。
- **两步预算化懒展开**：仅对冲突连通分量展开最多 5 个候选版本，受 `maxFallbackDownloads`（默认 24）及四重搜索预算保护。

## v1.6.7

- **更新中途失败自动回滚**：快照创建后，校验、文件移动或台账保存任一步失败均自动恢复资源目录与台账，并在恢复前另存 `pre-rollback` 安全快照。
- **独立有界回溯求解模块**：新增 `lib/update-solver.js`，支持连通分量拆图、分支定界与四重预算限制。

## v1.6.6

- **安全与健壮性加固**：图片代理手动逐跳校验、禁止 SVG、流式大小上限与沙盒 CSP；跨站写请求增加 `Sec-Fetch-Site` 检查；快照恢复前先完整校验源文件再写入；修复大写 `LEVEL.DAT` 与非法日期排序等回归。

## v1.6.5

- **智能批量更新与更新前快照**：支持在部分模组冲突时仅暂缓冲突项而非阻断整批；完善 Forge/Fabric 版本区间判定；新增更新前自动快照与一键回退（`restore_snapshot`）。事故复盘见 [docs/INCIDENT-1.3-UPDATE.md](docs/INCIDENT-1.3-UPDATE.md)。

## v1.6.0 – v1.6.1

- **更新前兼容性预检**：先下载校验全部候选 JAR，检查 `mods.toml` / `fabric.mod.json` 依赖与 `NOT-COMPATIBLE` 冲突及 `@Mod` ID 一致性。
- **本地模组纳管与嵌套元数据**：未匹配 Modrinth 的本地模组以 `source: local` 纳入台账；支持 loader-hybrid 与 JarJar 嵌套元数据解析。

## v1.5.0 – v1.5.1

- **更新检查持久缓存**：检查结果按实例指纹缓存 24 小时，应用更新直接复用，变更操作后精确失效。
- **稳定版通道防降级**：稳定版通道不再把较旧的正式版推荐为已装测试版的更新。

## v1.1 – v1.3

- **多源与 AI 能力**：接入 CurseForge（官方 API Key / 可选 MCIM 镜像）、本地中文模组别名零 Token 搜索、AI 中文检索与简介翻译、可选联动与 AI 附属推荐、网络兼容性线索。
- **整合包内模组更新与下载管理**：支持基于 SHA-1 识别并更新 Modrinth 整合包内模组；新增下载管理页、有界并发下载池与稳定版/优先测试版通道切换。
