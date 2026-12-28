/** Agent-facing tool; every action delegates to the same Host service as the Web panel. */

import { KIND_ORDER, TOOL_NAME } from './constants.js';
import { PclBoxError } from './errors.js';

function jobResultError(job) {
  if (job.status !== 'error') return null;
  const info = job.error ?? { code: 'JOB_FAILED', message: job.message ?? '任务失败。', details: {} };
  return new PclBoxError(info.code ?? 'JOB_FAILED', info.message ?? '任务失败。', { details: info.details ?? {} });
}

function shortBootstrap(bootstrap) {
  return {
    target: {
      configured: bootstrap.target.configured,
      valid: bootstrap.target.valid,
      gameDir: bootstrap.target.gameDir,
      versionId: bootstrap.target.versionId,
      minecraftVersion: bootstrap.target.minecraftVersion,
      loader: bootstrap.target.loader,
      shaderLoaders: bootstrap.target.shaderLoaders,
      isolated: bootstrap.target.isolated,
      installRoot: bootstrap.target.installRoot,
      error: bootstrap.target.error,
      versions: bootstrap.target.versions,
    },
    installations: bootstrap.installations.map((item) => ({
      path: item.path,
      exists: item.exists,
      valid: item.valid,
      versionCount: item.versionCount,
      versions: item.versions,
    })),
    installed: bootstrap.installed,
    inventory: bootstrap.inventory,
    snapshots: bootstrap.snapshots ?? [],
    updates: bootstrap.updates,
    activeJob: bootstrap.jobs.find((job) => job.status === 'running' || job.status === 'queued') ?? null,
    sources: bootstrap.sources,
    ai: bootstrap.ai,
  };
}

/**
 * Builds the model-facing tool definition.
 * @param {import('./service.js').PclBoxService} service
 */
export function createMinecraftTool(service) {
  const actions = [
    'status',
    'inspect',
    'configure',
    'search',
    'ai_search',
    'translate',
    'project',
    'plan',
    'install',
    'check_updates',
    'update',
    'restore_snapshot',
    'uninstall',
    'disable_mod',
    'enable_mod',
    'adopt_existing',
    'import_map',
    'preview_github_binding',
    'bind_github_source',
    'clear_github_source',
    'diagnose_crash',
    'audit_instance',
    'preview_ai_repair',
    'apply_ai_repair',
    'preview_smart_tuning',
    'apply_smart_tuning',
    'preview_pack_builder',
    'apply_pack_builder',
    'estimate_localization_tokens',
    'apply_localization_pack',
    'search_addons',
    'install_addons',
    'job',
  ];
  return {
    name: TOOL_NAME,
    description: [
      '管理 Minecraft 实例的模组、光影、材质包、整合包和地图；支持 Modrinth 与 CurseForge（官方 API 或用户明确启用的 MCIM 镜像）。',
      '先用 status 查看实例、已启用来源与已安装资源；用 configure 保存 .minecraft 目录、版本、隔离方式和 curse_forge_mode；用 search 找资源（常见中文模组名先用内置本地中文名索引零 Token 匹配；未命中时在可用时调用当前 DSH 模型翻译关键词），用 ai_search 做自然语言 AI 搜索，用 translate 获取中文简介。check_updates 还会识别已安装整合包内模组的哈希并检查包内模组更新。用 install 安装一个项目（会按当前实例版本和加载器挑选稳定版并自动安装必需依赖）。',
      'plan / install 可传 with_recommendations=true：额外加入作者标注的可选联动模组和基于同类搜索的 AI 推荐扩展；这些是候选推荐，需经用户确认安装。install / update / uninstall / import_map 会实际写入磁盘，覆盖前自动移到备份目录。已纳管模组可用 disable_mod / enable_mod 按 entry_ids 禁用或重新启用：禁用会把 .jar 重命名为 .jar.disabled（不加载、可逆、不移动备份）；uninstall 才是移除到备份目录。update 会一起求解整批版本约束：能共存的最新版本全部更新，无法共存的项目会被暂缓并在 deferred 中说明原因；更新前自动创建快照，可用 restore_snapshot 回退资源、配置与台账。adopt_existing 仅按 SHA-1 识别 Modrinth 已纳管范围的本地文件。地图通过 ZIP 链接或本地路径导入。写操作默认等待完成；actions 返回任务结果。',
      '本地托管模组可通过 preview_github_binding / bind_github_source / clear_github_source 显式绑定或解绑 GitHub Releases 来源（绝不按模组名猜测仓库，也不在未确认时安装）。diagnose_crash 为严格只读工具，根据最近一次更新快照分析 crash-reports 与 latest.log 中的 Mixin/ABI 崩溃线索。',
      'audit_instance 是 0 Token 只读体检；preview_ai_repair 会让当前 DSH 模型阅读真实崩溃日志、模组清单、禁用模组、依赖、options 和快照，输出实际可执行的修复方案（安装/启用/禁用模组、options 参数、文本配置编辑或快照回滚）。先展示 preview 的 diagnosisZh 与 actions，确认用户知悉后再用 apply_ai_repair + plan_id 执行；执行自动创建快照。',
      'search_addons 用当前 DSH 模型智能搜索某个基础模组的附属模组（传入模组名，或基于已安装模组），返回可安装候选及其中文用途说明、新增内容要点和版本适配信息；install_addons 用 search_id + project_ids 安装所选附属（自动解析必需前置并创建快照）。',
      'kind 取值：mod、shader、resourcepack、modpack、world。',
    ].join(' '),
    parameters: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: actions, description: '要执行的操作。status 查看状态；configure 保存配置；search 搜索；install 安装。' },
        kind: { type: 'string', enum: KIND_ORDER, description: '资源类型：mod、shader、resourcepack、modpack、world。' },
        query: { type: 'string', description: 'search 的关键词；留空可浏览热门项目。' },
        sources: { type: 'array', items: { type: 'string', enum: ['modrinth', 'curseforge'] }, description: '只查询指定的已启用来源；省略时查询全部已启用来源。' },
        limit: { type: 'integer', minimum: 1, maximum: 12, description: 'search 返回结果数量，最多 12。' },
        project_id: { type: 'string', description: '项目 ID 或 slug（来自 search 结果的 id；CurseForge 项目形如 curseforge:数字）。' },
        version_id: { type: 'string', description: '可选的项目版本 ID；省略时自动选择当前实例兼容的最新稳定版。configure 时也可用它指定本机版本 ID。' },
        entry_ids: { type: 'array', items: { type: 'string' }, description: 'update、uninstall、disable_mod 或 enable_mod 的已安装资源 ID（来自 status.installed）。' },
        snapshot_id: { type: 'string', description: 'restore_snapshot 的快照 ID（来自 status.snapshots 或 update 结果的 snapshot.id）。' },
        all: { type: 'boolean', description: 'update 时更新所有可用更新。' },
        path: { type: 'string', description: 'inspect 的 .minecraft 目录路径，支持绝对路径、~ 或 %APPDATA%。' },
        game_dir: { type: 'string', description: 'configure 保存的 Minecraft 游戏目录；空字符串表示断开当前目录。' },
        version_id_for_instance: { type: 'string', description: 'configure 选择的本机游戏版本 ID（如 1.21.1-fabric）。' },
        isolation_mode: { type: 'string', enum: ['auto', 'isolated', 'shared'], description: 'configure 的目录隔离方式：auto 按版本目录自动判断，isolated 强制版本隔离，shared 使用游戏根目录。' },
        auto_dependencies: { type: 'boolean', description: 'configure 是否自动解析并安装必需的前置模组。' },
        allow_beta: { type: 'boolean', description: 'configure 版本通道：false=仅自动选择稳定版；true=优先最新 beta/alpha，没有测试版时回退稳定版。默认 false。' },
        curse_forge_mode: { type: 'string', enum: ['auto', 'off', 'official', 'mcim'], description: 'configure 下载源模式：auto 仅在设置了 CURSEFORGE_API_KEY 时用官方 API；off 仅 Modrinth；official 用环境变量中的用户 key；mcim 明确启用无需 key 的 MCIM 镜像。' },
        with_recommendations: { type: 'boolean', description: 'plan / install 是否同时解析作者标注的可选联动与 AI 推荐扩展；默认 false。启用前应先向用户展示 plan，再安装。' },
        url: { type: 'string', description: 'import_map 的地图 ZIP 下载链接（HTTP/HTTPS）。' },
        local_path: { type: 'string', description: 'import_map 的本地地图 ZIP 路径。与 url 二选一。' },
        name: { type: 'string', description: 'import_map 可选的存档文件夹名称。' },
        entry_id: { type: 'string', description: 'preview_github_binding / bind_github_source / clear_github_source 对应的已安装本地模组条目 ID。' },
        github_owner: { type: 'string', description: 'GitHub 仓库所有者（owner）。' },
        github_repo: { type: 'string', description: 'GitHub 仓库名称（repo）。' },
        asset_glob: { type: 'string', description: 'GitHub Release 资产文件名通配符规则（默认 *.jar，不支持正则）。' },
        version_prefix: { type: 'string', description: '可选的 tag 版本前缀（例如 mc1.20.1-）。' },
        include_prerelease: { type: 'boolean', description: '是否包含 GitHub prerelease 预发布版本，默认 false。' },
        tier: { type: 'string', enum: ['eco', 'balanced', 'high', 'ultra'], description: '智能调优或整合包搭建的性能档位。' },
        detect_hardware: { type: 'boolean', description: 'preview_smart_tuning 是否在用户授权下读取本机硬件信息，默认 false。' },
        use_ai: { type: 'boolean', description: '是否启用 DSH 模型辅助分析与推荐（会返回预估 Token 消耗），默认 false。' },
        pack_mode: { type: 'string', enum: ['create', 'modify'], description: 'preview_pack_builder / apply_pack_builder 模式：create 新建隔离整合包，modify 增量修改当前实例。' },
        pack_name: { type: 'string', description: 'create 模式下的新整合包目录名称。' },
        theme: { type: 'string', description: 'create 模式下的主题预设 ID（如 cozy-building、create-tech、farming-life、rpg-adventure、lightweight-vanilla）。' },
        prompt: { type: 'string', description: '整合包搭建或修改的自然语言需求描述。' },
        plan_id: { type: 'string', description: 'apply_ai_repair 使用的 AI 修复方案 ID，来自 preview_ai_repair 的返回。' },
        include_layer2: { type: 'boolean', description: '汉化扫描或生成时是否包含第二层（FTB Quests 任务书与 KubeJS 语言文件），默认 true。' },
        include_layer3: { type: 'boolean', description: '汉化扫描或生成时是否包含第三层（只读扫描 .class 常量池硬编码英文：GUI 标签/多行提示/占位符文本，并导出运行时字典），默认 false。' },
        quality_audit: { type: 'boolean', description: '是否扫描既有低质量/OOC 译文并在应用时用 AI 复审后重译为高质量版本（符合原著与官方/社区惯用译名），默认 true。' },
        auto_enable_pack: { type: 'boolean', description: '生成汉化资源包后是否自动写入 options.txt 启用该资源包，默认 true。' },
        pack_file_name: { type: 'string', description: '可选的汉化资源包 ZIP 文件名。' },
        search_id: { type: 'string', description: '安装所选附属模组时使用的 AI 附属搜索结果 ID（来自 search_addons 的返回）。' },
        project_ids: { type: 'array', items: { type: 'string' }, description: 'install_addons 要安装的附属模组项目 ID 列表（来自 search_addons 候选的 id）。' },
        refresh: { type: 'boolean', description: 'search_addons 配合 project_id 使用时，是否忽略缓存的关联结果重新生成。' },
        job_id: { type: 'string', description: 'job 查询的任务 ID。' },
        wait: { type: 'boolean', description: '写操作是否等待完成，默认 true；false 会立即返回 job id。' },
      },
      required: ['action'],
      additionalProperties: false,
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          ok: { type: 'boolean' },
          action: { type: 'string' },
          message: { type: 'string' },
          data: { type: 'object', additionalProperties: true },
        },
        required: ['ok', 'action', 'message'],
      },
      render(_args, value) {
        const body = JSON.stringify(value.data ?? {}, null, 2);
        return [{ type: 'text', text: `${value.message}${body && body !== '{}' ? `\n\n${body.slice(0, 16000)}` : ''}` }];
      },
    },
    timeoutMs: 10 * 60_000,
    isConcurrencySafe(args) {
      return [
        'status', 'inspect', 'search', 'ai_search', 'project', 'plan',
        'check_updates', 'preview_github_binding', 'diagnose_crash', 'audit_instance', 'preview_ai_repair',
        'preview_smart_tuning', 'preview_pack_builder', 'estimate_localization_tokens', 'search_addons', 'job',
      ].includes(args?.action);
    },
    async execute(args) {
      await service.init();
      const action = args?.action;
      let data;
      let message = '操作完成。';
      const awaitJob = async (job) => {
        if (args.wait === false) return { job };
        const finished = await service.waitForJob(job.id, { timeoutMs: 9 * 60_000 });
        const error = jobResultError(finished);
        if (error) throw error;
        return finished;
      };
      switch (action) {
        case 'status': {
          const bootstrap = await service.getBootstrap();
          data = shortBootstrap(bootstrap);
          message = data.target.valid
            ? `当前实例：Minecraft ${data.target.minecraftVersion} · ${data.target.loader}，已纳管 ${data.installed.length} 项资源。`
            : '当前还没有可用实例，请检查 target.error 并用 configure 配置游戏目录与版本。';
          return { ok: true, action, message, data };
        }
        case 'inspect': {
          data = await service.inspectPath(args.path);
          message = data.valid ? `目录可用，发现 ${data.versions.length} 个版本。` : '目录不存在或不可用。';
          return { ok: true, action, message, data };
        }
        case 'configure': {
          const patch = {};
          if ('game_dir' in args) patch.gameDir = args.game_dir;
          if ('version_id_for_instance' in args) patch.versionId = args.version_id_for_instance;
          else if ('version_id' in args) patch.versionId = args.version_id;
          if ('isolation_mode' in args) patch.isolationMode = args.isolation_mode;
          if ('auto_dependencies' in args) patch.autoDependencies = args.auto_dependencies;
          if ('allow_beta' in args) patch.allowBetaVersions = args.allow_beta;
          if ('curse_forge_mode' in args) patch.curseForgeMode = args.curse_forge_mode;
          await service.setSettings(patch);
          const bootstrap = await service.getBootstrap();
          data = shortBootstrap(bootstrap);
          message = data.target.valid
            ? `已保存配置：Minecraft ${data.target.minecraftVersion} · ${data.target.loader}，隔离目录为 ${data.target.installRoot}。`
            : '已保存配置，但当前没有可用实例。';
          return { ok: true, action, message, data };
        }
        case 'search': {
          const kind = args.kind ?? 'mod';
          data = await service.search(kind, { query: args.query ?? '', limit: Math.min(Number(args.limit) || 8, 12), sort: 'relevance', sources: args.sources });
          message = `找到约 ${data.total} 个 ${kind} 结果（${data.sourcesUsed.map((item) => item === 'modrinth' ? 'Modrinth' : 'CurseForge').join(' + ') || '无来源'}；已按当前实例过滤）。`;
          if (data.queryPlan?.aiMode === 'llm') message += ` AI 将中文需求理解为：${data.normalizedQuery}`;
          return { ok: true, action, message, data };
        }
        case 'ai_search': {
          const kind = args.kind ?? 'mod';
          data = await service.aiSearch({ kind, query: args.query ?? '', limit: Math.min(Number(args.limit) || 8, 12), sources: args.sources });
          message = `AI 搜索解读：${data.normalizedQuery}（${data.aiMode === 'llm' ? 'AI 辅助' : '本地启发式'}）；找到约 ${data.total} 个结果。`;
          return { ok: true, action, message, data };
        }
        case 'translate': {
          data = await service.translateProject(args.project_id);
          message = data.translated ? '已生成中文简介（机器翻译）。' : '当前无法生成中文简介。';
          return { ok: true, action, message, data };
        }
        case 'project': {
          data = await service.getProjectDetail(args.project_id);
          data.versions = data.versions.slice(0, 10);
          message = `项目：${data.project.title}；兼容版本 ${data.compatibleCount} 个。`;
          return { ok: true, action, message, data };
        }
        case 'plan': {
          data = await service.previewInstall({ projectId: args.project_id, versionId: args.version_id ?? null, kind: args.kind ?? null, withRecommendations: Boolean(args.with_recommendations) });
          message = `安装计划包含 ${data.nodes.length} 个文件，共 ${data.totalBytes} 字节；覆盖前会备份。`;
          if (data.recommendations) message += ` 必需前置之外，可选联动 ${data.recommendations.optionalCount} 个、AI 推荐 ${data.recommendations.pickedCount} 个（AI 模式 ${data.recommendations.aiMode}）。`;
          return { ok: true, action, message, data };
        }
        case 'install': {
          const started = await service.install({ projectId: args.project_id, versionId: args.version_id ?? null, kind: args.kind ?? null, withRecommendations: Boolean(args.with_recommendations) });
          data = await awaitJob(started);
          message = data.status === 'running' || data.status === 'queued'
            ? '安装任务已在后台启动。'
            : `安装完成：${data.result?.installed?.length ?? 0} 项。`;
          return { ok: true, action, message, data };
        }
        case 'check_updates': {
          data = await service.checkUpdates();
          message = `发现 ${data.updates.length} 项可更新资源。`;
          return { ok: true, action, message, data };
        }
        case 'update': {
          const started = await service.update({ entryIds: args.entry_ids ?? [], all: Boolean(args.all) });
          data = await awaitJob(started);
          const updated = data.result?.updated?.length ?? 0;
          const failed = data.result?.failures?.length ?? 0;
          const deferred = data.result?.deferred?.length ?? 0;
          message = data.status === 'running' || data.status === 'queued'
            ? '更新任务已在后台启动。'
            : data.result?.note === 'already-latest'
              ? '没有可用更新。'
              : `更新完成 ${updated} 项，失败 ${failed} 项${deferred ? `，因兼容约束暂缓 ${deferred} 项` : ''}${data.result?.snapshot?.id ? `；更新前快照 ${data.result.snapshot.id} 可回退` : ''}。`;
          return { ok: true, action, message, data };
        }
        case 'restore_snapshot': {
          const started = await service.restoreSnapshot(args.snapshot_id);
          data = await awaitJob(started);
          message = data.status === 'running' || data.status === 'queued'
            ? '回退任务已在后台启动。'
            : `已回退到快照 ${data.result?.snapshot?.label ?? args.snapshot_id}，并自动保存了回退前的安全快照。`;
          return { ok: true, action, message, data };
        }
        case 'uninstall': {
          const started = await service.uninstall(args.entry_ids ?? []);
          data = await awaitJob(started);
          message = `已移除 ${data.result?.removed?.length ?? 0} 项资源（文件已移入备份）。`;
          return { ok: true, action, message, data };
        }
        case 'disable_mod': {
          const started = await service.disableMods(args.entry_ids ?? []);
          data = await awaitJob(started);
          const count = data.result?.disabled?.length ?? 0;
          message = data.status === 'running' || data.status === 'queued'
            ? '禁用任务已在后台启动。'
            : `已禁用 ${count} 个模组（重命名为 .jar.disabled，可随时重新启用）。`;
          return { ok: true, action, message, data };
        }
        case 'enable_mod': {
          const started = await service.enableMods(args.entry_ids ?? []);
          data = await awaitJob(started);
          const count = data.result?.enabled?.length ?? 0;
          message = data.status === 'running' || data.status === 'queued'
            ? '启用任务已在后台启动。'
            : `已重新启用 ${count} 个模组。`;
          return { ok: true, action, message, data };
        }
        case 'adopt_existing': {
          data = await service.adoptExisting();
          message = `已识别 ${data.adopted.length} 项已有资源，${data.unrecognized.length} 项未匹配。`;
          return { ok: true, action, message, data };
        }
        case 'import_map': {
          const started = await service.importMap({ url: args.url, localPath: args.local_path, name: args.name });
          data = await awaitJob(started);
          message = data.status === 'running' || data.status === 'queued' ? '地图导入任务已在后台启动。' : '地图已导入 saves 目录。';
          return { ok: true, action, message, data };
        }
        case 'preview_github_binding': {
          data = await service.previewGitHubBinding(args.entry_id, {
            owner: args.github_owner,
            repo: args.github_repo,
            assetGlob: args.asset_glob ?? '*.jar',
            versionPrefix: args.version_prefix ?? '',
            includePrerelease: Boolean(args.include_prerelease),
          });
          message = `预览 ${data.binding.owner}/${data.binding.repo}：匹配到 ${data.candidates.length} 个候选发布${data.ambiguous.length > 0 ? `，另有 ${data.ambiguous.length} 个存在多资产歧义` : ''}（只读预览，未修改台账或文件）。`;
          return { ok: true, action, message, data };
        }
        case 'bind_github_source': {
          data = await service.setGitHubBinding(args.entry_id, {
            owner: args.github_owner,
            repo: args.github_repo,
            assetGlob: args.asset_glob ?? '*.jar',
            versionPrefix: args.version_prefix ?? '',
            includePrerelease: Boolean(args.include_prerelease),
          });
          message = `已将本地模组绑定到 GitHub 仓库 ${data.binding.owner}/${data.binding.repo}（匹配 ${data.candidates.length} 个候选发布，规则 ${data.binding.assetGlob}）。`;
          return { ok: true, action, message, data };
        }
        case 'clear_github_source': {
          data = await service.clearGitHubSource(args.entry_id);
          message = '已解除该本地模组的 GitHub Releases 来源绑定（未删除模组文件）。';
          return { ok: true, action, message, data };
        }
        case 'diagnose_crash': {
          data = await service.diagnoseCrash();
          if (data.reason === 'no-update-snapshot') {
            message = '当前实例还没有更新前快照，无法定位更新后的崩溃日志（只读诊断）。';
          } else if (!data.found) {
            message = `已只读检查 ${data.reportsChecked.length} 份日志，未发现最近更新后的 Mixin 或 ABI 崩溃线索。`;
          } else {
            message = `只读诊断发现 ${data.findings.length} 条崩溃线索（检查 ${data.reportsChecked.length} 份日志）；如需恢复请手动回退快照 ${data.recommendedRollbackSnapshotId ?? ''}。`;
          }
          return { ok: true, action, message, data };
        }
        case 'audit_instance': {
          data = await service.auditInstance();
          const p = data.profile;
          message = `实例深度体检完成（健康度 ${p.healthScore}/100）：已扫描 ${p.modCount} 个启用模组、${p.disabledModCount} 个已禁用模组；发现 ${p.conflictCount} 处冲突/重复、${p.missingDependencyCount} 个缺失前置（0 Token 只读体检）。`;
          return { ok: true, action, message, data };
        }
        case 'preview_ai_repair': {
          data = await service.previewAiRepair({ prompt: args.prompt });
          message = `AI 修复已生成可审查方案（置信度 ${Math.round((data.confidence ?? 0) * 100)}%）：${data.diagnosisZh} 共 ${data.actions.length} 个可执行动作${data.rollbackSnapshotId ? '，建议回滚快照' : ''}${data.manualSteps.length ? `，另有 ${data.manualSteps.length} 条手动步骤` : ''}。请确认后调用 apply_ai_repair（plan_id=${data.planId}）。`;
          return { ok: true, action, message, data };
        }
        case 'apply_ai_repair': {
          if (!args.plan_id) throw new PclBoxError('INVALID_REQUEST', 'apply_ai_repair 需要 preview_ai_repair 返回的 plan_id。', { status: 400 });
          const started = await service.applyAiRepair(args.plan_id);
          data = await awaitJob(started);
          const applied = data.result ?? {};
          message = applied.rolledBack
            ? 'AI 修复已通过快照回滚完成，请重新启动游戏验证。'
            : `AI 修复任务状态：${data.status}；执行 ${applied.actionsApplied ?? 0} 项，安装 ${applied.installed?.length ?? 0} 个，禁用 ${applied.disabled?.length ?? 0} 个，启用 ${applied.enabled?.length ?? 0} 个，修改 ${applied.filesEdited?.length ?? 0} 个配置文件${applied.failures?.length ? `，失败 ${applied.failures.length} 项` : ''}。`;
          return { ok: true, action, message, data };
        }
        case 'search_addons': {
          if (args.project_id) {
            data = await service.relatedAddons(args.project_id, { refresh: Boolean(args.refresh) });
          } else {
            data = await service.searchAddons({ query: args.query, limit: args.limit });
          }
          const titles = (data.addons ?? []).map((item) => item.title).slice(0, 8).join('、');
          message = `已为「${data.baseMod?.name ?? args.query ?? args.project_id}」AI 搜索附属模组：找到 ${data.addons?.length ?? 0} 个可安装候选${titles ? `（${titles}）` : ''}${data.cached ? '（来自缓存）' : `，预估消耗 ${data.tokenEstimate?.totalTokens ?? 0} Tokens`}。使用 install_addons 并传入 search_id=${data.searchId} 与所选 project_ids 可安装。`;
          return { ok: true, action, message, data };
        }
        case 'install_addons': {
          if (!args.search_id || !Array.isArray(args.project_ids) || args.project_ids.length === 0) {
            throw new PclBoxError('INVALID_REQUEST', 'install_addons 需要 search_addons 返回的 search_id 与 project_ids。', { status: 400 });
          }
          const started = await service.installAddons({ searchId: args.search_id, projectIds: args.project_ids });
          data = await awaitJob(started);
          message = `附属模组安装任务状态：${data.status}；已安装 ${data.result?.installed?.length ?? 0} 项${data.result?.failures?.length ? `，失败 ${data.result.failures.length} 项` : ''}。`;
          return { ok: true, action, message, data };
        }
        case 'preview_smart_tuning': {
          data = await service.previewSmartTuning({
            tier: args.tier,
            detectHardware: Boolean(args.detect_hardware),
            useAi: Boolean(args.use_ai),
          });
          message = `智能调优预览（档位 ${data.tier}）：建议新增 ${data.addMods.length} 个优化模组、禁用 ${data.disableMods.length} 个冲突项、调整 ${data.configTweaks.length} 项配置（预估 Token：${data.tokenEstimate.totalTokens}）。`;
          return { ok: true, action, message, data };
        }
        case 'apply_smart_tuning': {
          const preview = await service.previewSmartTuning({ tier: args.tier, detectHardware: Boolean(args.detect_hardware), useAi: false });
          const started = await service.applySmartTuning({
            addMods: preview.addMods,
            disableFiles: preview.disableMods.map((item) => item.fileName),
            configTweaks: preview.configTweaks,
          });
          data = await awaitJob(started);
          message = `智能调优任务状态：${data.status}。`;
          return { ok: true, action, message, data };
        }
        case 'preview_pack_builder': {
          data = await service.previewPackBuilder({
            mode: args.pack_mode ?? 'modify',
            packName: args.pack_name,
            theme: args.theme,
            tier: args.tier,
            prompt: args.prompt,
            useAi: Boolean(args.use_ai),
          });
          message = `整合包方案预览（${data.mode}）：计划新增 ${data.addItems.length} 项、禁用 ${data.disableItems.length} 项（预估 Token：${data.tokenEstimate.totalTokens}）。`;
          return { ok: true, action, message, data };
        }
        case 'apply_pack_builder': {
          const preview = await service.previewPackBuilder({
            mode: args.pack_mode ?? 'modify',
            packName: args.pack_name,
            theme: args.theme,
            tier: args.tier,
            prompt: args.prompt,
            useAi: false,
          });
          const started = await service.applyPackBuilder({
            mode: preview.mode,
            packName: preview.packName,
            theme: preview.theme,
            tier: preview.tier,
            addItems: preview.addItems,
            disableFiles: preview.disableItems.map((item) => item.fileName),
            enableFiles: (preview.enableItems ?? []).map((item) => item.fileName),
            configTweaks: preview.configTweaks ?? [],
          });
          data = await awaitJob(started);
          message = `整合包构建/更改任务状态：${data.status}。`;
          return { ok: true, action, message, data };
        }
        case 'estimate_localization_tokens': {
          data = await service.estimateLocalizationTokens({
            includeLayer2: args.include_layer2 !== false,
            includeLayer3: Boolean(args.include_layer3),
            qualityAudit: args.quality_audit !== false,
          });
          message = `只读扫描 ${data.scannedMods} 个模组：${data.modsWithMissing} 个存在未汉化或疑似低质量译文（共 ${data.missingKeys} 条键位，疑似低质量 ${data.qualityAudit?.heuristicIssues ?? 0} 条），预计翻译消耗约 ${data.tokenEstimate.totalTokens} Tokens。`;
          return { ok: true, action, message, data };
        }
        case 'apply_localization_pack': {
          const started = await service.applyLocalizationPack({
            useAi: args.use_ai !== false,
            includeLayer2: args.include_layer2 !== false,
            includeLayer3: Boolean(args.include_layer3),
            qualityAudit: args.quality_audit !== false,
            autoEnablePack: args.auto_enable_pack !== false,
            setLangZhCn: args.auto_enable_pack !== false,
            packFileName: args.pack_file_name,
          });
          data = await awaitJob(started);
          if (data.status === 'running' || data.status === 'queued') {
            message = '一键汉化任务已在后台启动。';
          } else {
            const r = data.result ?? {};
            message = `汉化资源包已生成（${r.packFileName ?? 'DSH-AutoZhCN'}）：新增 ${r.layer1TranslatedKeys ?? 0} 条语言键位；质量复审 ${r.qualityReviewed ?? 0} 条，重译 ${r.qualityRegenerated ?? 0} 条疑似低质量/OOC 译文；${r.untranslatedCount > 0 ? `仍有 ${r.untranslatedCount} 条未翻译（AI 已自动拆批重试），再次运行可继续增量汉化。` : '全部待翻译词条已完成。'}`;
          }
          return { ok: true, action, message, data };
        }
        case 'job': {
          data = service.getJob(args.job_id);
          message = `任务状态：${data.status}。`;
          return { ok: true, action, message, data };
        }
        default:
          throw new PclBoxError('UNKNOWN_ACTION', '未知操作。', { details: { actions } });
      }
    },
  };
}
