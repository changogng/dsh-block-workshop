# 更新日志（Changelog）

本项目按语义化版本记录每次发布的主要变更。

## v2.1.2（AI 附属模组智能搜索）

- **发现/安装界面的 AI 附属搜索**：模组发现页新增「AI 附属模组搜索」面板，可用自然语言描述想找的附属，或直接点击一个已安装模组；当前 DSH 模型负责把需求转换为面向 Modrinth / CurseForge 的英文附属查询词。
- **真实候选 + 内容解读**：AI 读取候选项目的真实描述与正文，为每个候选输出中文「它是什么」、2–5 条「新增 / 改动内容」要点与版本/前置兼容提示；不凭模型记忆编造模组，并逐项判定是否为目标基础模组的附属（如把 Cursed Fate 的附属从 Jujutsu Craft 结果中排除）。
- **过滤与安装**：会过滤已安装/已禁用项、不兼容当前 MC 版本或加载器的候选、以及只作为其他候选必需前置的库；勾选后确认安装，自动解析必需前置，安装前创建快照，可在更新页回退。
- **新入口**：`POST /api/pclbox/addons/search`、`POST /api/pclbox/addons/install` 与 Agent 工具动作 `search_addons` / `install_addons`；搜索会返回 Token 预估。
- **测试**：147/147 通过（新增 2 项 AI 附属发现、内容解读与安装端到端回归）。

## v2.1.1（JarJar 假冲突与 PCL 禁用态识别修复）

- **修复 JarJar 嵌套库被误报为重复 modId**：`MixinExtras`、`TRansition` 等嵌套在多个模组 JAR 内的库不再参与顶层模组的重复 ID 审计；`zshz` 实例的假冲突从 4 条降为 0，健康度由 60 恢复到 100。
- **完整识别 PCL 禁用态**：支持 PCL 使用的 `.jar.disabled` 与 `.jar.old` 两种后缀；两种文件都会进入禁用模组列表，并能由智能改造、AI 修复恢复为 `.jar`。
- **规划结果**：修复重复冲突误报与禁用模组识别后，同一句「Jujutsu Craft (Sorcery Fight)的附属提升模组」不再给出 0 新增 + 误禁用正常优化模组，而能利用已禁用的咒术附属并补充兼容的新增推荐。
- **测试**：145/145 通过（新增 JarJar 嵌套库去重与 PCL `.old` 禁用文件两条回归）。

## v2.1.0（AI 深度修复与可靠汉化）

- **AI 深度修复（模型实际参与）**：智能工坊新增「让 AI 分析并修复」。模型读取真实 `crash-reports` / `logs/latest.log` 片段、已启用/禁用模组、缺失依赖、冲突、options 与快照，输出根因诊断、置信度、策略和可执行修复动作。
- **可执行 AI 方案**：支持安装缺失前置/兼容模组（解析并校验当前版本与加载器）、启用/禁用模组、调整 options、对 config/defaultconfigs 文本配置做精确替换，以及回滚到指定快照。不能自动解决的 Java/驱动等问题列入手动步骤。预览先经路径、符号链接、参数范围、精确文本匹配校验；确认执行前自动快照，失败回滚。
- **入口**：新增「AI 深度修复」面板、`POST /api/pclbox/studio/repair/preview`、`POST /api/pclbox/studio/repair/apply`，以及 Agent 工具动作 `preview_ai_repair` / `apply_ai_repair`（方案 `plan_id` 缓存）。
- **汉化可靠性**：AI 批次从 50 条缩小为 24 条并使用动态输出预算；`max-tokens` 截断或漏译自动拆批重试；仍无法补全会明确报告“部分完成”和剩余数量，不再误报为完整成功。
- **重新扫描与增量**：读取已有资源包中的 `dsh-hardcoded-dictionary.json` 并从待翻译计数中扣除；保留旧字典，仅新增缺失词条；KubeJS 词条也计入资源包已覆盖范围；修复“已生成仍显示大量待翻译”的误计。
- **测试**：143/143 通过（新增 6 项回归：AI 修复规划/执行、无模型与失效方案校验、宿主模型 max-tokens 重试、汉化拆批重试、硬编码字典覆盖与增量保留、AI 保留英文专名的重复扫描覆盖）。

## v2.0.1（AI 保活适配与汉化引擎增强）

- **AI 保活适配（不禁用模组）**：智能工坊新增「AI 保活适配（不禁用模组）」快捷指令，解析“不想禁用模组 / 通过适配解决兼容问题”等意图；优先补齐或恢复缺失前置，AI 结合实例已装模组给出兼容性建议与逐项理由；明确表达保活偏好时，冲突禁用项默认不勾选。
- **许愿式改造指令**：改造规划向模型提供更完整的实例上下文（已装模组、禁用模组、冲突、缺失依赖与光影数量），输出主题定位、`compatAdvice` 兼容建议与带理由的推荐项；修复“我想要改进当前整合包”等愿望句被误当成搜索词的问题。
- **隐式渲染依赖识别**：实例体检与崩溃诊断可识别 Oculus / Iris 缺少渲染引擎（Embeddium / Sodium）的隐式依赖与 `MemoryIntrinsics` 类缺失线索，并给出对应修复建议。
- **汉化 v2 增强**：重新扫描会读取已有 `DSH-AutoZhCN-*.zip` 的覆盖情况，显示覆盖率并对新增词条增量合并；大批量翻译先提炼统一术语表，为词条附加上下文分类并对漏译或占位符校验失败的词条自动重试；AI 批处理并发提升至 3。
- **测试**：137/137 通过（新增 3 项 v2 回归：汉化增量 / 术语表与占位符自纠正、Oculus 缺 Embeddium、AI 保活适配）。

## v2.0.0（实例深度体检、全场景崩溃诊断、NeoForge 原生依赖与汉化引擎 v2）

- **NeoForge 1.20.5+ / 1.21+ 原生清单与冲突引擎**：`lib/mod-compat.js` 新增 `META-INF/neoforge.mods.toml` 解析及 `type = "required" | "optional" | "incompatible" | "discouraged"` 语义支持；`lib/minecraft.js` 新增 NeoForge 依赖库版本推断（如 `21.1.x → 1.21.1`）。
- **修复 JAR 元数据缓存失效静默 Bug**：`lib/minecraft.js` 的 `listRegularFiles` 补齐真实 `size` 与 `mtimeMs`，彻底修复 `instance-profile.js` 中同文件名替换 JAR 后缓存不失效、64 MiB 体积保护被绕过及重复 modId 排序失效的问题。
- **全场景只读崩溃诊断引擎**：`lib/crash-diagnose.js` 升级支持 7 类崩溃识别（Mixin 冲突、ABI 变更、Java 版本不匹配并自动解码 class 主版本、OutOfMemoryError、缺失必需前置、重复 modId、GPU/OpenGL 驱动崩溃），每条诊断均附中英文修复建议与一键跳转意图。
- **0 Token 实例深度体检仪表盘与 SVG 升级**：新增 `POST /api/pclbox/studio/audit` 与 AI 工具动作 `audit_instance`，智能工坊新增「0. 实例深度体检」子页签（含多色渐变 SVG 环形健康度仪表盘、缺失前置/冲突/禁用模组与近期崩溃诊断卡片，支持一键跳转智能修复或调优）。
- **汉化引擎 v2 与 170+ 中文别名库**：`lib/localizer.js` 将 AI 批处理升级为有界并发池（concurrency=2），内置 0-Token 术语库扩充至 160+ 条，新增 Patchouli 引导书探测；`lib/chinese-aliases.js` 扩充至 170+ 模组与光影中文别名；前端支持按模组复选框精准勾选汉化范围。
- **安全、AI 鲁棒性与跨平台加固**：`lib/fs-utils.js` 新增 `moveFileAcrossVolumes` 与 `atomicWriteTextSafe`；`snapshots.js`、`zip.js`、`pack-builder.js` 与 `localizer.js` 全面补齐符号链接防护；`lib/ai.js` 增强平衡大括号 JSON 提取；`lib/downloader.js` 增加轮询重入保护与 `unref()`；补全 `lib/tool.js` 的 `apply_localization_pack` 分支并透传层开关。

## v1.8.5（智能工坊审计与改造增强）

- **只读实例健康分析**：新增 `lib/instance-profile.js`，读取真实 JAR 元数据（缓存）、`.jar.disabled`、光影/资源包与 `options.txt`，审计重复 modId、依赖、已禁用的优化模组和性能档位；供性能调优与整合包改造共用。
- **性能调优**：优化模组栈按加载器与 Minecraft 版本选择，支持 NeoForge 1.21+ 的 Sodium/Iris 路线与备用 slug；更准确的 GPU 分级、64 位显存读取，近年的显卡型号识别；补充 `graphicsMode`、实体阴影与群系融合等参数，并支持 AI 建议。
- **智能改造**：支持“把 OptiFine 换成钠”“恢复已禁用模组”“视距改为 10”等替换、启用与性能指令；统一使用 `{ system, prompt }` AI 接口；隔离整合包创建会递归补齐必需依赖；已安装候选不再误报“暂无适配版本”。
- **界面与视觉**：更新应用图标、仓库示意图和智能工坊资源卡片/选择控件/响应式样式。
- **测试**：127/127 通过（1.8.5 新增 1 项综合审计与 Smart Modify 回归）。

## v1.8.2（修复整合包改造指令解析）

- **中英文改造指令**：支持“去掉 / 移除 / 禁用 / 删除 / 不要 / 关闭 / remove / disable”等子句，支持中文顿号、和、与等并列分隔，并从新增文本中剔除移除子句，避免一边移除一边重新加入。
- **中文别名与在线回退**：改造指令通过内置中文别名表扩展为英文查询词；直接 slug 查询失败后，回退到 Modrinth / CurseForge 在线搜索，取前 5 个候选并选择当前实例兼容的最新版本。
- **已安装识别**：改造模式按项目 ID、slug 与文件名 token 识别已安装模组，并只返回未安装的候选项；解析结果按 projectId 去重。
- **冲突清理与空指令处理**：识别“禁用冲突的优化模组”时建议禁用与现代优化模组冲突的 OptiFine，以及重复的 Embeddium/Rubidium 组合；没有任何具体新增/移除指令时，会给出当前主题下未安装的推荐。
- **界面**：计划中显示无法解析或已安装的候选说明（`skippedNotes`），并保留全选/取消项目选择。
- **测试**：126/126 通过（新增 1 项改造模式端到端回归）。

## v1.8.1（Smart Studio v2 打磨）

- **智能工坊界面 v2**：资源计划改为带头像缩略图、简介、下载量与文件大小的卡片；增加骨架加载、全选/取消全选、分段按钮、吸底执行栏与更清晰的分区层次，保持先预览再应用。
- **性能调优**：预览项带上项目图标、说明、下载量和文件大小；应用失败时在快照回滚前先恢复已改名的 `.jar.disabled`，避免留下半改名状态。
- **整合包搭建/改造**：预览资源补充图标、简介与下载量信息。
- **汉化与 ZIP 防护**：扫描时校验 ZIP 条目限制；处理 FTB Quests 前检查路径边界和符号链接，拒绝覆盖符号链接资源包；`buildZip()` 增加标准 ZIP32 条目数/大小上限校验。
- **测试**：125/125 通过（沿用 1.8.0 的 8 项智能工坊测试并强化图标、文件大小与安全断言）。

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
