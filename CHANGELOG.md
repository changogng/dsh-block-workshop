# 更新日志（Changelog）

本项目按语义化版本记录每次发布的主要变更。

## v2.3.0（模组禁用/移除双选项、Layer 3 硬编码汉化增强、低质量/OOC 译文复审）

- **模组管理支持「禁用」与「移除」两个选项**：已安装页的模组行新增「禁用 / 启用」按钮，原「移除」按钮保留。禁用会把 `mods/x.jar` 重命名为 `x.jar.disabled`（不删除、不移动备份，可逆），台账同步记录 `disabled` 状态、更新时间与显示名，重新启用时恢复 `.jar` 路径；启用前检测同名文件冲突（`ENABLE_CONFLICT`），拒绝符号链接与非模组资源，台账保存失败时自动还原文件名与台账状态。已禁用模组在更新检查中标记为 `disabled` 并跳过，移除已禁用模组仍会将其备份到 `backups/`。Web 路由新增 `POST /api/pclbox/disable` / `POST /api/pclbox/enable`，`minecraft_manager` 新增 `disable_mod` / `enable_mod` 动作。对应 `service.disableMods` / `service.enableMods`。
- **Layer 3 硬编码汉化增强**：只读扫描不再局限于 GUI 关键词类，会遍历 JAR 内全部 `.class` 并按 GUI/提示/按键/配置/实例内部类优先级排序（上限提升到每 JAR 120 个类、每模组 200 条短语）；常量池短语识别支持单单词按钮标签（Settings/Inventory 等）、行首格式占位符（`%s joined the game`）、带位置参数的占位符（`%1$s`）、多行提示语、更宽标点与 Unicode 拉丁字符，同时继续过滤 Java 描述符、异常名、资源路径、日志标题与品牌/Java 类型停用词。翻译校验新增换行数量与 `§` 颜色代码数量保护。扫描报告新增 `layer3Detected.classesScanned` 与未覆盖样例 `samples`，UI 展示已覆盖/未覆盖硬编码条数。
- **汉化质量与 OOC 复审**：扫描 JAR 元数据（fabric/quilt/forge/neoforge/mcmod）读取模组名称、简介与作者，作为判断所属游戏/模组/作品 IP 的上下文注入术语提炼、翻译与质检提示词；新增常见模组与作品（Create、AE2、Mekanism、咒术回战、火影忍者、海贼王、龙珠、死神、Fate、东方 Project 等）的惯用译名参考表，仅在实例上下文命中且词条出现时注入。翻译提示词强化「忠于原著与官方/社区惯用译名、禁止机翻腔与 OOC 意译」要求。
- **低质量/OOC 译文扫描与重译**：扫描阶段以零 Token 启发式检测既有 `zh_cn` 及旧资源包译文中的占位符/换行/颜色代码损坏、乱码、机翻重复、未翻译英文与 TODO 占位；应用阶段对既有译文执行 AI 质量复审（每轮最多 180 条，结果缓存到 `localize-quality-review.json`），标记为重译的条目会绕过旧翻译缓存，以高质量提示词重新生成并写回资源包（旧资源包中的问题译文会被替换；AI 复审失败或未解决时保留旧译文并明确计入未翻译）。`estimate_localization_tokens` / `apply_localization_pack` 与 Web UI 新增 `qualityAudit` / `quality_audit` 选项（默认开启），结果新增 `qualityAudit.heuristicIssues` 与 `qualityReviewed / qualityFlaggedByAi / qualityRegenerated` 等统计。
- **测试**：165/165 通过（新增模组禁用/启用/冲突/回滚/路由与工具回归 3 项，Layer 3 提取/校验/质量复审端到端回归 3 项）。

## v2.2.1（DSH 0.4.0-rc.1 适配、扫描缓存、Patchouli 汉化、整合包自动适配与版本选择优化）

- **适配 DeepSeek Harness 0.4.0-rc.1**：`engines.dsh` 更新为 `^0.4.0-rc.1`，插件在 0.4.0-rc.1 下恢复加载并可正常调用 `minecraft_manager` 与 Web 接口（已按 0.4.0-alpha.1~alpha.3 升级指南核对：插件未使用 `ctx.agentLoop.create()`、LLM 类型映射改动，继续使用仍受支持的 `llm.stream`、`web.search` 与 `agentDefaultModel.currentSelection()`）。
- **性能优化**：汉化扫描为每个模组 JAR 增加进程内指纹缓存（路径 + 大小 + 修改时间 + 是否扫描 Layer 3），已有汉化包的覆盖情况在缓存结果之上叠加计算，不污染缓存；JAR 未变化时第二次扫描与「预计 → 应用」连续流程不再重复解压解析，结果中的 `optimization.jarCacheHits / jarCacheMisses` 可直接查看命中情况；JAR 变更时自动失效。
- **汉化增强 · Patchouli 引导书**：扫描实例内 `patchouli_books/` 与 `config/patchouli_books/` 的 `en_us` 树，翻译 `name`、`title`、`subtitle`、`text`、`landing_text`、`description`、`caption` 字段并写入相邻的 `zh_cn` 副本；已有 `zh_cn` 文件绝不覆盖，保留图标、配方等非文本字段，失败时随任务回滚清理新写入文件。`layer2Detected` 新增 `patchouliFilesToWrite / patchouliStrings`，应用结果新增 `layer2PatchouliFiles / layer2PatchouliStrings`。
- **汉化增强 · 术语表持久复用**：整合包术语表持久化到 `localize-glossary.json`；后续增量运行自动挑选与待译文本相关的已存术语，覆盖充足时直接复用，不再重复调用术语提炼 LLM，结果新增 `domainGlossaryReused`；术语仍合并更新、上限 600 条。
- **整合包适配增强**：整合包版本选择与详情不再只匹配当前实例——`.mrpack` 需要其他 Minecraft 版本或加载器时，自动在同一游戏目录已安装版本中寻找匹配实例作为克隆基底，安装时使用该实例的加载器配置（Forge / NeoForge / Fabric / Quilt），无需切换当前实例；计划新增 `packAdaptation` 字段与 `PACK_ADAPTED` 提示；确实没有匹配实例时仍以 `PACK_GAME_MISMATCH / PACK_LOADER_MISMATCH` 明确报错。
- **版本选择 UI 优化**：详情页版本列表新增版本号 / 游戏版本 / 加载器搜索框、「仅看适配」筛选开关、实时数量统计、推荐与已安装徽标、可适配整合包版本提示，以及无匹配结果时的一键重置；仍禁用不适配版本（可适配的整合包版本除外），安装按钮按「适配或可适配」判断。
- **动画优化**：版本行阶梯式入场、选中侧边强调与勾选标记弹性出现、悬停轻微上浮、徽标弹出与按钮按压缩放反馈；全部新动画均遵循 `prefers-reduced-motion`。
- **测试**：159/159 通过（新增 3 项 2.2.1 回归：DSH 适配与版本选择 UI 静态检查、扫描缓存 / 术语复用 / Patchouli 汉化、整合包跨实例自动适配）。

## v2.2.0（Rust 原生核心、行为基线与安全回退）

- **可交付的 Rust 原生路径**：新增 8 个 Rust crate；发布审计后启用其中 26 个纯数据导出，覆盖 AI 辅助、崩溃诊断、GitHub 主机/资产/版本解析、实例配置与 options、Modrinth 数据规范化与兼容筛选，以及 ZIP 小输入校验。其余导出继续走原有 JavaScript，API 不变。
- **录制与门禁**：8 个 crate 的 50 个桥接导出共录制 7,713 条用例并全部匹配；干净基线重跑 8/8 `rust-anything gate` 通过，含 427 条 fresh 与 100 条 perturbed held-out 输入、`cargo test`、clippy、格式和记录完整性检查。
- **审计后收紧启用范围**：录制通过不代表未覆盖的边界也等价。发布前审计将 24 个有确认差异的导出保留在 JavaScript：深层 JSON 递归、时区/换行与孤立代理项、原型键与宿主函数、Unicode 大小写与 sidecar 选择、求解器及世界根识别的 locale 排序、模组兼容的畸形 Unicode 等。具体逐项见 `rust/PORT_REPORT.md` 与 ADR-006，Rust 实现保留供后续修复。
- **随包交付与自动回退**：发布包包含 8 个 Windows x64 `.node` 原生模块、加载器和移植文档；原生模块不可用时自动回退。ZIP 包装层继续还原带 `code` 的 `PclBoxError`，并保持无效参数抛出 `TypeError`。其他平台目前使用 JavaScript 回退，也可按 README 自行构建。
- **验证**：Rust 原生路径与 `RUST_ANYTHING_MODE=old` JavaScript 回退均通过完整回归 156/156（新增 ZIP 错误边界回归）；依赖锁定并完成 OSV 已知漏洞查询（97 个 crates.io 包，无命中）。

## v2.1.6（AI 全部来源匹配：Modrinth / CurseForge / GitHub）

- **一键「AI 匹配全部来源」**：已安装页自动统计尚未识别来源的本地模组（`source=local` 且无来源绑定）；点击后批量分析，不再只支持单个 GitHub 匹配。
- **跨来源匹配**：读取真实 JAR 元数据（modId / 名称），先在 Modrinth + CurseForge 目录按标题与 modId 搜索并用兼容版本验证；未命中时由当前 DSH 模型推断 Modrinth slug / CurseForge ID / GitHub 仓库，再对推断结果做真实目录或 GitHub Release 资产验证（模糊匹配 / 无可靠结果不会强行应用）。
- **批量应用**：结果弹窗按模组列出匹配到的来源、置信度与理由；勾选后「应用所选匹配」——Modrinth / CurseForge 会转为可跟踪的项目关联与版本（后续更新检查可用），GitHub 会写入已验证的 Release 资产规则；不删除或修改 JAR 文件。
- **分批处理**：每次最多处理 24 个未匹配本地模组（可再次点击继续），并在弹窗提示剩余数量。
- **测试**：155/155 通过（新增批量来源匹配预览 / 应用回归）。

## v2.1.5（出处与百科链接、数据一致性与越用越省 Token 的 AI 记忆库）

- **修复下载量/收藏数在详情页与搜索卡片不一致**：CurseForge（尤其 MCIM 镜像）搜索返回 `favoriteCount`，详情接口却只给 `thumbsUpCount: 0`，导致详情页收藏数变 0。现在统一取数并在打开详情时从搜索结果补全真实收藏数与最新下载数（5 分钟缓存）；Modrinth 也兼容 `followers/follows`。
- **简介获取更完整**：提升正文解析上限到 7000 字；详情简介默认 7 行可「展开完整简介 / 收起」；CurseForge 来源仅提供摘要时自动以摘要显示「关于」，并注明完整介绍见原页面。
- **图片画廊升级**：最多显示 6 张官方截图/画廊图（此前 2 张），悬停放大，点击在新标签页查看原图；修复图片失败时的降级处理。
- **尊重原作者的出处与百科链接**：详情页新增「出处与百科」区，展示原页面（按真实来源显示 Modrinth / CurseForge）、源代码/仓库、问题反馈、模组官方 Wiki（若有）；并新增 MC百科、Minecraft Wiki、中文 Minecraft Wiki 的搜索链接。底部原链接不再写死「在 Modrinth 打开」。
- **AI 搜索解读沉淀为可复用的「翻译库」**：AI 把中文需求解读为英文搜索词后，好的解读会被提炼并持久化到 `learned-aliases.json`；同一需求再次搜索直接命中学习库（`aiMode: 'learned'`，0 Token，重启后仍有效），不再是只存在内存的临时缓存。
- **AI 结果缓存**：新增持久化 `ai-cache.json`（模型感知、TTL 30 天、LRU 300 条），搜索解读、整合包 AI 方案、性能调优建议、AI 推荐与 GitHub 来源匹配合法重复请求不再消耗 Token；AI 崩溃诊断始终读取新鲜日志，不走缓存。翻译仍沿用原有 `translations.json` + 本地化词条缓存。
- **来历不明的本地模组一键 AI 匹配**：已安装页的本地模组新增「AI 匹配来源」按钮，点击后直接打开来源绑定弹窗并由大语言模型自动匹配 GitHub 仓库与 Release 资产规则（也可选择手动查看/修改，最终仍由用户确认绑定）。
- **测试**：154/154 通过（新增 4 项：CurseForge 详情数据一致性、wiki/简介归一化、学习库跨重启复用、AI 结果缓存）。

## v2.1.4（关联附属全量收录、精品置顶与搜索台 UI 精修）

- **全量收录关联附属**：扩大 AI 查询到最多 6 个附属/扩展变体（含自动补充的 addon / expansion 变体），每个查询取 20 个候选，最多解析 40 个项目、批量解读并缓存最多 32 个匹配附属，不再只显示前几个；历史缓存会自动升级重建。
- **维护 + 下载双因子排行**：为每个附属计算 `qualityScore`（下载量对数归一化 50% + 维护新鲜度 50%）与维护状态（近期活跃 / 维护中 / 较久未更 / 长期未更 / 更新时间未知），按综合得分排序。
- **精品精选置顶**：「关联附属」页顶部新增精品精选区，把综合得分最高的一批（最多 4 个）以 TOP 排名徽章置顶展示；其余全部附属在下方按综合推荐排序，并可切换「最近维护 / 下载最多」。
- **界面信息层次**：Hero 下新增统计徽标（可安装数、精品数、近期活跃数、累计下载），每张卡片显示维护状态、精品指数条与下载量；新增 AI 内容解读的批量处理，避免候选增多后被 max-tokens 截断。
- **发现页搜索台重做**：普通搜索与 AI 搜索统一到一个「搜索与发现」工作台：搜索框带图标底座、字段标签和更明确的提交按钮，排序器与搜索框同高对齐；AI 输入区改为独立渐层卡片与强调按钮，层级更清楚、风格与详情页更统一。
- **测试**：150/150 通过（新增 2 项：全量排序 / 精品置顶 / 批量解读、质量评估器分级）。

## v2.1.3（模组详情页「关联附属」与动画打磨）

- **重新定位附属入口**：撤回 2.1.2 中独立放在发现页的 AI 附属搜索框；现在点开任意模组卡片，在详情弹窗顶部可在「模组详情 / 关联附属」两个标签间切换，整体采用渐变光晕 Hero 头部、图标缩略卡、胶囊徽标和错落入场的风格化界面。
- **自动关联 + 持久缓存**：关联附属不是实时搜索，而是按模组 + Minecraft 版本 + 加载器预先由 AI 整理并缓存到 `$DSH_HOME/pclbox/addon-links.json`；首次打开生成，再次打开直接秒开且不消耗 Token；支持「刷新关联」手动重建。
- **附属内容解读**：每个候选展示中文用途说明、新增 / 改动内容要点、适配的 MC 版本与加载器、前置依赖和兼容提示；仍会过滤已安装 / 已禁用、不兼容、以及不属于该基础模组的候选（如 Cursed Fate 附属不会混入 Jujutsu Craft）。
- **详情页内安装**：可直接在「关联附属」标签页勾选并批量安装所选附属，自动解析必需前置、安装前快照，可在更新页回退。
- **动画优化**：新增遮罩淡入、详情标签切换滑入、标签图标弹跳、关联数量徽标弹出、关联卡片错落入场、光晕缓缓漂移和骨架屏流光；全部动画在 `prefers-reduced-motion` 下自动关闭。发现页卡片、标签与按钮的悬停 / 按下过渡也统一为更细腻的缓动曲线。
- **测试**：148/148 通过（新增 1 项关联缓存的持久化 / 刷新 / 安装后实时过滤回归）。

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
