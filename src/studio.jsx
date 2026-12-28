import React from 'react';
import { api, formatBytes, formatNumber, kindLabel, loaderLabel, proxyImage } from './api.js';
import { fill, errorText } from './i18n.js';
import { Icon } from './icons.jsx';
import { Pill, Spinner } from './components.jsx';

const TIERS = [
  { id: 'eco', level: 1, tone: 'success' },
  { id: 'balanced', level: 2, tone: 'accent' },
  { id: 'high', level: 3, tone: 'warn' },
  { id: 'ultra', level: 4, tone: 'danger' },
];

const THEME_PRESETS = [
  { id: 'cozy-building', key: 'studio.pack.theme.cozy', icon: 'shader', hue: '#f59e0b' },
  { id: 'create-tech', key: 'studio.pack.theme.create', icon: 'sliders', hue: '#38bdf8' },
  { id: 'farming-life', key: 'studio.pack.theme.farming', icon: 'resourcepack', hue: '#4ade80' },
  { id: 'rpg-adventure', key: 'studio.pack.theme.adventure', icon: 'map', hue: '#c084fc' },
  { id: 'lightweight-vanilla', key: 'studio.pack.theme.vanilla', icon: 'cube', hue: '#60a5fa' },
];

const MODIFY_QUICK_CHIPS = [
  { key: 'studio.pack.chip.compatAdapt', textZh: '全面改进当前整合包并修复兼容问题，不要禁用我的模组，通过补前置和适配来解决', textEn: 'improve this modpack and fix compatibility without disabling my mods' },
  { key: 'studio.pack.chip.perf', textZh: '太卡了帮我优化帧率并清理冲突', textEn: 'optimize FPS and clean conflicts' },
  { key: 'studio.pack.chip.swapOptifine', textZh: '把 OptiFine 换成现代渲染', textEn: 'replace OptiFine with Sodium' },
  { key: 'studio.pack.chip.qol', textZh: '补全实用辅助模组', textEn: 'add QoL essentials' },
  { key: 'studio.pack.chip.shaders', textZh: '增加光影和互补光影', textEn: 'add shaders and Complementary' },
  { key: 'studio.pack.chip.create', textZh: '增加机械动力', textEn: 'add Create' },
  { key: 'studio.pack.chip.repairDeps', textZh: '修复缺失前置依赖', textEn: 'fix missing dependencies' },
  { key: 'studio.pack.chip.restoreDisabled', textZh: '恢复已禁用模组', textEn: 're-enable disabled mods' },
];

const SUB_TABS = [
  { id: 'audit', index: 0, icon: 'activity', titleKey: 'studio.sub.audit', descKey: 'studio.sub.auditDesc', badgeKey: 'studio.badge.ready' },
  { id: 'tune', index: 1, icon: 'sliders', titleKey: 'studio.sub.tune', descKey: 'studio.sub.tuneDesc', badgeKey: 'studio.badge.ready' },
  { id: 'pack', index: 2, icon: 'modpack', titleKey: 'studio.sub.pack', descKey: 'studio.sub.packDesc', badgeKey: 'studio.badge.ready' },
  { id: 'localize', index: 3, icon: 'spark', titleKey: 'studio.sub.localize', descKey: 'studio.sub.localizeDesc', badgeKey: 'studio.badge.ready' },
];

function estimateLocalTokens(text) {
  const s = String(text ?? '');
  if (!s) return 0;
  let cjk = 0;
  let other = 0;
  for (const ch of s) {
    const code = ch.codePointAt(0) ?? 0;
    if ((code >= 0x3400 && code <= 0x9fff) || (code >= 0xf900 && code <= 0xfaff)) cjk += 1;
    else other += 1;
  }
  return Math.max(1, Math.ceil(cjk / 1.5 + other / 4));
}

function TokenBadge({ t, estimate }) {
  const isAi = Boolean(estimate?.willUseAi);
  const total = Number(estimate?.totalTokens) || 0;
  const input = Number(estimate?.inputTokens) || 0;
  const output = Number(estimate?.outputTokens) || 0;
  return (
    <div className={`pcl-tokenBadge ${isAi ? 'is-ai' : 'is-local'}`} role="status">
      <Icon name="spark" size={14} />
      <span className="pcl-tokenMain">
        {isAi
          ? fill(t('studio.tokens.estimated'), { total: total.toLocaleString(), input: input.toLocaleString(), output: output.toLocaleString() })
          : t('studio.tokens.zeroLocal')}
      </span>
    </div>
  );
}

function ResourceThumb({ iconUrl, kind = 'mod', title }) {
  const [broken, setBroken] = React.useState(false);
  const src = !broken && iconUrl ? proxyImage(iconUrl) : null;
  const fallbackIcon = kind === 'shader' ? 'shader' : kind === 'resourcepack' ? 'resourcepack' : 'cube';
  return (
    <div className="pcl-studioThumb" aria-hidden="true">
      {src ? (
        <img
          src={src}
          alt={title || ''}
          loading="lazy"
          decoding="async"
          onError={() => setBroken(true)}
        />
      ) : (
        <Icon name={fallbackIcon} size={20} />
      )}
    </div>
  );
}

function StudioSkeletonGrid({ count = 4 }) {
  return (
    <div className="pcl-studioResGrid" aria-busy="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div className="pcl-studioResCard pcl-skeletonCard" key={idx}>
          <div className="pcl-skeleton pcl-skeletonIcon" />
          <div className="pcl-skeletonCol">
            <span className="pcl-skeleton pcl-skeletonTitle" />
            <span className="pcl-skeleton pcl-skeletonShort" />
            <span className="pcl-skeleton pcl-skeletonLine pcl-skeletonLine--short" />
          </div>
        </div>
      ))}
    </div>
  );
}

function HealthGaugeSvg({ score = 100 }) {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/gu, '');
  const gradId = `pclHealthGrad-${uid}`;
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const r = 34;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - clamped / 100);
  const [cStart, cEnd] = clamped >= 85
    ? ['#34d399', '#14b8a6']
    : clamped >= 65
      ? ['#fbbf24', '#f97316']
      : ['#fb7185', '#ef4444'];
  return (
    <div className="pcl-healthGauge" aria-label={`${clamped}/100`}>
      <svg viewBox="0 0 88 88" width="88" height="88" shapeRendering="geometricPrecision" role="img" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={cStart} />
            <stop offset="100%" stopColor={cEnd} />
          </linearGradient>
        </defs>
        <circle cx="44" cy="44" r={r + 5} fill="none" stroke="var(--pcl-line, rgba(148,163,184,0.16))" strokeWidth="1" strokeDasharray="2 5" />
        <circle cx="44" cy="44" r={r} fill="none" stroke="var(--pcl-line, rgba(148,163,184,0.22))" strokeWidth="7" />
        <circle
          cx="44"
          cy="44"
          r={r}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circ.toFixed(2)}
          strokeDashoffset={offset.toFixed(2)}
          transform="rotate(-90 44 44)"
          style={{ transition: 'stroke-dashoffset 480ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="pcl-healthGaugeNum">
        <strong>{clamped}</strong>
        <span>/100</span>
      </div>
    </div>
  );
}

function InstanceProfileBar({ t, lang, profile }) {
  if (!profile) return null;
  const score = Number(profile.healthScore) || 0;
  const tone = score >= 85 ? 'success' : score >= 65 ? 'warn' : 'danger';
  const diags = Array.isArray(profile.diagnostics) ? profile.diagnostics : [];
  return (
    <div className="pcl-instanceAudit">
      <div className="pcl-instanceAuditTop">
        <Pill tone={tone}><Icon name="activity" size={12} /> {fill(t('studio.audit.health'), { score })}</Pill>
        <Pill tone="neutral">{fill(t('studio.audit.mods'), { n: profile.modCount ?? 0 })}</Pill>
        {profile.disabledModCount > 0 ? (
          <Pill tone="warn">{fill(t('studio.audit.disabled'), { n: profile.disabledModCount })}</Pill>
        ) : null}
      </div>
      {diags.length > 0 ? (
        <div className="pcl-auditDiagList">
          {diags.map((d, idx) => (
            <span key={d.code || idx} className={`pcl-auditDiagItem is-${d.severity || 'info'}`}>
              • {lang === 'en' ? d.messageEn : d.messageZh}
            </span>
          ))}
        </div>
      ) : (
        <span className="pcl-auditDiagItem">✓ {t('studio.audit.clean')}</span>
      )}
    </div>
  );
}

export function StudioView({ t, lang, target, aiAvailable, busy, onStartJob, onToast }) {
  const [subTab, setSubTab] = React.useState('audit');
  const [subDir, setSubDir] = React.useState('forward');

  // Increment 0 (v2.0): Deep Instance Health Audit state
  const [auditLoading, setAuditLoading] = React.useState(false);
  const [auditData, setAuditData] = React.useState(null);
  const [aiRepairLoading, setAiRepairLoading] = React.useState(false);
  const [aiRepairApplying, setAiRepairApplying] = React.useState(false);
  const [aiRepairPlan, setAiRepairPlan] = React.useState(null);

  // Increment 1: Smart Tuning state
  const [hardware, setHardware] = React.useState(null);
  const [probingHw, setProbingHw] = React.useState(false);
  const [tuneTier, setTuneTier] = React.useState('balanced');
  const [tuneUseAi, setTuneUseAi] = React.useState(false);
  const [tuneLoading, setTuneLoading] = React.useState(false);
  const [tunePlan, setTunePlan] = React.useState(null);
  const [tuneAddSel, setTuneAddSel] = React.useState(() => new Set());
  const [tuneDisableSel, setTuneDisableSel] = React.useState(() => new Set());
  const [tuneCfgSel, setTuneCfgSel] = React.useState(() => new Set());

  // Increment 2: Modpack Builder & Modifier state
  const [packMode, setPackMode] = React.useState('create');
  const [packTheme, setPackTheme] = React.useState('cozy-building');
  const [packName, setPackName] = React.useState('');
  const [packTier, setPackTier] = React.useState('balanced');
  const [packPrompt, setPackPrompt] = React.useState('');
  const [packUseAi, setPackUseAi] = React.useState(false);
  const [packLoading, setPackLoading] = React.useState(false);
  const [packPlan, setPackPlan] = React.useState(null);
  const [packAddSel, setPackAddSel] = React.useState(() => new Set());
  const [packDisableSel, setPackDisableSel] = React.useState(() => new Set());
  const [packEnableSel, setPackEnableSel] = React.useState(() => new Set());
  const [packCfgSel, setPackCfgSel] = React.useState(() => new Set());

  // Increment 3: Auto Localizer state
  const [locLoading, setLocLoading] = React.useState(false);
  const [locReport, setLocReport] = React.useState(null);
  const [locIncludeLayer2, setLocIncludeLayer2] = React.useState(true);
  const [locIncludeLayer3, setLocIncludeLayer3] = React.useState(false);
  const [locQualityAudit, setLocQualityAudit] = React.useState(true);
  const [locUseAi, setLocUseAi] = React.useState(true);
  const [locAutoEnable, setLocAutoEnable] = React.useState(true);
  const [locSelectedMods, setLocSelectedMods] = React.useState(() => new Set());

  // Clear instance-scoped plans when switching Minecraft instance
  React.useEffect(() => {
    setAuditData(null);
    setAiRepairPlan(null);
    setTunePlan(null);
    setPackPlan(null);
    setLocReport(null);
    setLocSelectedMods(new Set());
  }, [target?.gameDir, target?.versionId]);

  function switchSubTab(nextId) {
    if (nextId === subTab) return;
    const prevIdx = SUB_TABS.find((item) => item.id === subTab)?.index ?? 0;
    const nextIdx = SUB_TABS.find((item) => item.id === nextId)?.index ?? 0;
    setSubDir(nextIdx >= prevIdx ? 'forward' : 'backward');
    setSubTab(nextId);
  }

  const liveTuneTokenEstimate = React.useMemo(() => {
    if (tunePlan?.tokenEstimate && tunePlan.tokenEstimate.willUseAi === (tuneUseAi && aiAvailable)) {
      return tunePlan.tokenEstimate;
    }
    const willUseAi = Boolean(tuneUseAi && aiAvailable);
    if (!willUseAi) return { willUseAi: false, inputTokens: 0, outputTokens: 0, totalTokens: 0 };
    const inputTokens = 140 + (hardware ? 40 : 0);
    const outputTokens = 160;
    return { willUseAi: true, inputTokens, outputTokens, totalTokens: inputTokens + outputTokens };
  }, [tunePlan, tuneUseAi, aiAvailable, hardware]);

  const livePackTokenEstimate = React.useMemo(() => {
    if (packPlan?.tokenEstimate && packPlan.tokenEstimate.willUseAi === (packUseAi && aiAvailable)) {
      return packPlan.tokenEstimate;
    }
    const willUseAi = Boolean(packUseAi && aiAvailable);
    if (!willUseAi) return { willUseAi: false, inputTokens: 0, outputTokens: 0, totalTokens: 0 };
    const inputTokens = 210 + estimateLocalTokens(packPrompt);
    const outputTokens = 220;
    return { willUseAi: true, inputTokens, outputTokens, totalTokens: inputTokens + outputTokens };
  }, [packPlan, packUseAi, aiAvailable, packPrompt]);

  async function runAudit() {
    if (!target.valid) return;
    setAuditLoading(true);
    try {
      const res = await api('/studio/audit', { method: 'POST', body: {} });
      setAuditData(res);
    } catch (error) {
      onToast?.('error', errorText(t, error));
    } finally {
      setAuditLoading(false);
    }
  }

  async function planAiRepair() {
    if (!target.valid) return;
    setAiRepairLoading(true);
    setAiRepairPlan(null);
    try {
      const plan = await api('/studio/repair/preview', { method: 'POST', body: {} });
      setAiRepairPlan(plan);
      onToast?.('success', t('studio.repair.ready'));
    } catch (error) {
      onToast?.('error', errorText(t, error));
    } finally {
      setAiRepairLoading(false);
    }
  }

  async function applyAiRepair() {
    if (!aiRepairPlan?.planId) return;
    setAiRepairApplying(true);
    try {
      const started = await api('/studio/repair/apply', { method: 'POST', body: { planId: aiRepairPlan.planId } });
      onStartJob?.(started);
      setAiRepairPlan(null);
      onToast?.('success', t('studio.repair.started'));
    } catch (error) {
      onToast?.('error', errorText(t, error));
    } finally {
      setAiRepairApplying(false);
    }
  }

  function jumpToModifyWithPrompt(promptText) {
    setPackMode('modify');
    setPackPrompt(promptText);
    setPackPlan(null);
    switchSubTab('pack');
    void previewPack({ modeOverride: 'modify', promptOverride: promptText });
  }

  async function detectHardware() {
    setProbingHw(true);
    try {
      const info = await api('/studio/hardware', { method: 'POST', body: {} });
      setHardware(info);
      if (info?.recommendedTier) {
        setTuneTier(info.recommendedTier);
        setPackTier(info.recommendedTier);
      }
      onToast?.('success', t('studio.tune.hwDetected'));
    } catch (error) {
      onToast?.('error', errorText(t, error));
    } finally {
      setProbingHw(false);
    }
  }

  async function previewTuning() {
    if (!target.valid) return;
    setTuneLoading(true);
    try {
      const plan = await api('/studio/tune/preview', {
        method: 'POST',
        body: {
          tier: tuneTier,
          detectHardware: false,
          useAi: tuneUseAi && aiAvailable,
        },
      });
      setTunePlan(plan);
      setTuneAddSel(new Set((plan.addMods ?? []).map((item) => item.projectId)));
      setTuneDisableSel(new Set((plan.disableMods ?? []).map((item) => item.fileName)));
      setTuneCfgSel(new Set((plan.configTweaks ?? []).map((item) => item.key)));
    } catch (error) {
      onToast?.('error', errorText(t, error));
    } finally {
      setTuneLoading(false);
    }
  }

  async function applyTuning() {
    if (!tunePlan) return;
    const addMods = (tunePlan.addMods ?? []).filter((item) => tuneAddSel.has(item.projectId));
    const disableFiles = (tunePlan.disableMods ?? []).filter((item) => tuneDisableSel.has(item.fileName)).map((item) => item.fileName);
    const configTweaks = (tunePlan.configTweaks ?? []).filter((item) => tuneCfgSel.has(item.key));
    try {
      const started = await api('/studio/tune/apply', {
        method: 'POST',
        body: { addMods, disableFiles, configTweaks },
      });
      onStartJob?.(started);
    } catch (error) {
      onToast?.('error', errorText(t, error));
    }
  }

  async function previewPack({ modeOverride, promptOverride } = {}) {
    if (!target.valid) return;
    const effectiveMode = modeOverride ?? packMode;
    const effectivePrompt = (promptOverride !== undefined ? promptOverride : packPrompt).trim();
    setPackLoading(true);
    try {
      const plan = await api('/studio/pack/preview', {
        method: 'POST',
        body: {
          mode: effectiveMode,
          theme: packTheme,
          tier: packTier,
          packName: effectiveMode === 'create' ? packName.trim() : undefined,
          prompt: effectivePrompt,
          useAi: packUseAi && aiAvailable,
        },
      });
      setPackPlan(plan);
      if (packMode === 'create' && !packName.trim() && plan.packName) {
        setPackName(plan.packName);
      }
      setPackAddSel(new Set((plan.addItems ?? []).filter((item) => item.selected !== false).map((item) => `${item.kind}:${item.projectId}`)));
      setPackDisableSel(new Set((plan.disableItems ?? []).filter((item) => item.selected !== false).map((item) => item.fileName)));
      setPackEnableSel(new Set((plan.enableItems ?? []).filter((item) => item.selected !== false).map((item) => item.fileName)));
      setPackCfgSel(new Set((plan.configTweaks ?? []).filter((item) => item.selected !== false).map((item) => item.key)));
    } catch (error) {
      onToast?.('error', errorText(t, error));
    } finally {
      setPackLoading(false);
    }
  }

  async function applyPack() {
    if (!packPlan) return;
    const addItems = (packPlan.addItems ?? []).filter((item) => packAddSel.has(`${item.kind}:${item.projectId}`));
    const disableFiles = (packPlan.disableItems ?? []).filter((item) => packDisableSel.has(item.fileName)).map((item) => item.fileName);
    const enableFiles = (packPlan.enableItems ?? []).filter((item) => packEnableSel.has(item.fileName)).map((item) => item.fileName);
    const configTweaks = (packPlan.configTweaks ?? []).filter((item) => packCfgSel.has(item.key));
    try {
      const started = await api('/studio/pack/apply', {
        method: 'POST',
        body: {
          mode: packPlan.mode,
          packName: packPlan.mode === 'create' ? (packName.trim() || packPlan.packName) : undefined,
          theme: packPlan.theme,
          tier: packPlan.tier,
          addItems,
          disableFiles,
          enableFiles,
          configTweaks,
        },
      });
      onStartJob?.(started);
    } catch (error) {
      onToast?.('error', errorText(t, error));
    }
  }

  async function scanLocalize() {
    if (!target.valid) return;
    setLocLoading(true);
    try {
      const report = await api('/studio/localize/estimate', {
        method: 'POST',
        body: {
          includeLayer2: locIncludeLayer2,
          includeLayer3: locIncludeLayer3,
          qualityAudit: locQualityAudit,
        },
      });
      setLocReport(report);
      setLocSelectedMods(new Set((report?.topMods ?? []).map((m) => m.fileName)));
    } catch (error) {
      onToast?.('error', errorText(t, error));
    } finally {
      setLocLoading(false);
    }
  }

  async function applyLocalize() {
    if (!target.valid || !locReport) return;
    const allTopMods = locReport.topMods ?? [];
    const filterActive = allTopMods.length > 0 && locSelectedMods.size > 0 && locSelectedMods.size < allTopMods.length;
    try {
      const started = await api('/studio/localize/apply', {
        method: 'POST',
        body: {
          useAi: locUseAi && aiAvailable,
          includeLayer2: locIncludeLayer2,
          includeLayer3: locIncludeLayer3,
          qualityAudit: locQualityAudit,
          autoEnablePack: locAutoEnable,
          setLangZhCn: locAutoEnable,
          selectedMods: filterActive ? [...locSelectedMods] : undefined,
        },
      });
      onStartJob?.(started);
    } catch (error) {
      onToast?.('error', errorText(t, error));
    }
  }

  const toggleSet = (setter, value) => {
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  };

  const tuneSelectedTotal = tuneAddSel.size + tuneDisableSel.size + tuneCfgSel.size;
  const packSelectedTotal = packAddSel.size + packDisableSel.size + packEnableSel.size + packCfgSel.size;

  const locOptimizedRatio = locReport?.optimization?.naiveTotalTokens > 0
    ? Math.max(4, Math.min(100, Math.round((locReport.tokenEstimate.totalTokens / locReport.optimization.naiveTotalTokens) * 100)))
    : 0;

  return (
    <section className="pcl-studio">
      <div className="pcl-hero pcl-studioHero">
        <div className="pcl-studioHeroTop">
          <div>
            <p className="pcl-eyebrow">{t('studio.eyebrow')}</p>
            <h2 className="pcl-headline">{t('studio.title')}</h2>
            <p className="pcl-subhead">{t('studio.subtitle')}</p>
          </div>
          {target.valid ? (
            <div className="pcl-studioTargetChip">
              <Icon name="cube" size={14} />
              <span>{target.minecraftVersion}</span>
              <span className="pcl-studioDot" />
              <span>{loaderLabel(target.loader)}</span>
              <span className="pcl-studioDot" />
              <code>{target.versionId}</code>
            </div>
          ) : null}
        </div>
        <div className="pcl-studioSafety">
          <Pill tone="neutral"><Icon name="shield" size={12} /> {t('studio.safetyPill')}</Pill>
        </div>
      </div>

      <div className="pcl-studioNav" role="tablist" aria-label={t('studio.title')}>
        {SUB_TABS.map((item) => {
          const active = subTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`pcl-studioNavCard ${active ? 'is-active' : ''}`}
              onClick={() => switchSubTab(item.id)}
            >
              <div className="pcl-studioNavTop">
                <span className="pcl-studioNavTitle">
                  <span className="pcl-studioNavIcon"><Icon name={item.icon} size={15} /></span>
                  <strong>{t(item.titleKey)}</strong>
                </span>
                <Pill tone={active ? 'accent' : 'success'}>{t(item.badgeKey)}</Pill>
              </div>
              <small>{t(item.descKey)}</small>
            </button>
          );
        })}
      </div>

      {!target.valid ? (
        <div className="pcl-callout pcl-callout--warn"><Icon name="info" size={18} /><span>{t('studio.noTarget')}</span></div>
      ) : null}

      {subTab === 'audit' ? (
        <div className={`pcl-studioBody is-${subDir}`} key="audit">
          <div className="pcl-studioCard">
            <div className="pcl-studioCardHead">
              <div>
                <h3>{t('studio.audit.title')}</h3>
                <p>{t('studio.audit.desc')}</p>
              </div>
              <button
                type="button"
                className="pcl-button pcl-button--ink"
                disabled={!target.valid || auditLoading}
                onClick={() => void runAudit()}
              >
                {auditLoading ? <Spinner /> : <Icon name="activity" size={15} />}
                {auditLoading ? t('studio.audit.scanning') : t('studio.audit.scanBtn')}
              </button>
            </div>

            {auditLoading ? <StudioSkeletonGrid count={4} /> : null}

            {!auditLoading && auditData?.profile ? (
              <div className="pcl-auditDashboard">
                <div className="pcl-auditHeroRow">
                  <HealthGaugeSvg score={auditData.profile.healthScore} />
                  <div className="pcl-auditStatsGrid">
                    <div className="pcl-locStat">
                      <span>{t('studio.audit.statMods')}</span>
                      <strong>{auditData.profile.modCount}</strong>
                    </div>
                    <div className={`pcl-locStat ${auditData.profile.missingDependencyCount > 0 ? 'is-highlight' : ''}`}>
                      <span>{t('studio.audit.statMissingDeps')}</span>
                      <strong>{auditData.profile.missingDependencyCount ?? 0}</strong>
                    </div>
                    <div className={`pcl-locStat ${auditData.profile.conflictCount > 0 ? 'is-highlight' : ''}`}>
                      <span>{t('studio.audit.statConflicts')}</span>
                      <strong>{auditData.profile.conflictCount ?? 0}</strong>
                    </div>
                    <div className="pcl-locStat">
                      <span>{t('studio.audit.statRenderDist')}</span>
                      <strong>{auditData.options?.renderDistance ?? '—'}</strong>
                    </div>
                  </div>
                </div>

                <InstanceProfileBar t={t} lang={lang} profile={auditData.profile} />

                <div className="pcl-studioPlanSection pcl-aiRepair">
                  <div className="pcl-studioSecHead">
                    <div>
                      <h4><Icon name="spark" size={15} /> {t('studio.repair.title')}</h4>
                      <p className="pcl-studioMuted">{t('studio.repair.desc')}</p>
                    </div>
                    <button
                      type="button"
                      className="pcl-button pcl-button--ink"
                      disabled={!target.valid || aiRepairLoading || !aiAvailable}
                      onClick={() => void planAiRepair()}
                    >
                      {aiRepairLoading ? <Spinner /> : <Icon name="spark" size={14} />}
                      {aiRepairLoading ? t('studio.repair.planning') : t('studio.repair.planBtn')}
                    </button>
                  </div>
                  {!aiAvailable ? <small className="pcl-studioMuted">{t('studio.repair.noAi')}</small> : null}
                  {aiRepairLoading ? <StudioSkeletonGrid count={2} /> : null}
                  {!aiRepairLoading && aiRepairPlan ? (
                    <div className="pcl-aiRepairPlan">
                      <div className="pcl-aiRepairDiagnosis">
                        <Pill tone={(aiRepairPlan.confidence ?? 0) >= 0.7 ? 'success' : 'warn'}>
                          {fill(t('studio.repair.confidence'), { pct: Math.round((aiRepairPlan.confidence ?? 0) * 100) })}
                        </Pill>
                        <strong>{t('studio.repair.diagnosis')}</strong>
                        <p>{lang === 'en' ? aiRepairPlan.diagnosisEn : aiRepairPlan.diagnosisZh}</p>
                        {aiRepairPlan.strategyZh ? <p className="pcl-studioMuted">{lang === 'en' ? aiRepairPlan.strategyEn : aiRepairPlan.strategyZh}</p> : null}
                      </div>
                      {aiRepairPlan.rollbackSnapshotId ? (
                        <div className="pcl-callout pcl-callout--warn">
                          <Icon name="restore" size={16} />
                          <span>{fill(t('studio.repair.rollbackPlan'), { id: aiRepairPlan.rollbackSnapshotId })}</span>
                        </div>
                      ) : null}
                      {aiRepairPlan.actions.length > 0 ? (
                        <div>
                          <div className="pcl-studioSecHead">
                            <h4>{fill(t('studio.repair.actionsCount'), { n: aiRepairPlan.actions.length })}</h4>
                          </div>
                          <div className="pcl-studioChecklist">
                            {aiRepairPlan.actions.map((action) => (
                              <div key={action.id} className="pcl-studioRow">
                                <div className="pcl-studioRowBody">
                                  <div className="pcl-studioRowTitle">
                                    <Pill tone="neutral">{action.type}</Pill>
                                    <strong>{action.labelZh}</strong>
                                  </div>
                                  <small>{action.reasonZh}</small>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}
                      {aiRepairPlan.manualSteps?.length > 0 ? (
                        <div className="pcl-aiRepairManual">
                          <strong>{t('studio.repair.manualSteps')}</strong>
                          <ul>
                            {aiRepairPlan.manualSteps.map((step, idx) => <li key={idx}>{step}</li>)}
                          </ul>
                        </div>
                      ) : null}
                      {aiRepairPlan.rejected?.length > 0 ? (
                        <details className="pcl-studioMuted">
                          <summary>{fill(t('studio.repair.rejectedCount'), { n: aiRepairPlan.rejected.length })}</summary>
                          <ul>{aiRepairPlan.rejected.map((item, idx) => <li key={idx}>{item}</li>)}</ul>
                        </details>
                      ) : null}
                      <div className="pcl-studioActionRow">
                        <button
                          type="button"
                          className="pcl-button pcl-button--ink"
                          disabled={!aiRepairPlan.canApply || aiRepairApplying}
                          onClick={() => void applyAiRepair()}
                        >
                          {aiRepairApplying ? <Spinner /> : <Icon name="shield" size={14} />}
                          {t('studio.repair.applyBtn')}
                        </button>
                        <button
                          type="button"
                          className="pcl-button pcl-button--subtle"
                          disabled={aiRepairApplying}
                          onClick={() => setAiRepairPlan(null)}
                        >
                          {t('studio.repair.cancelBtn')}
                        </button>
                      </div>
                      <small className="pcl-studioMuted">
                        {fill(t('studio.repair.evidence'), {
                          files: aiRepairPlan.evidence?.crashFiles?.length ?? 0,
                          findings: aiRepairPlan.evidence?.ruleFindings ?? 0,
                          tokens: aiRepairPlan.tokenEstimate?.totalTokens ?? 0,
                        })}
                      </small>
                    </div>
                  ) : null}
                </div>

                {(auditData.profile.missingDependencies?.length ?? 0) > 0 ? (
                  <div className="pcl-studioPlanSection">
                    <div className="pcl-studioSecHead">
                      <h4>{t('studio.audit.missingDepsTitle')} ({auditData.profile.missingDependencies.length})</h4>
                      <button
                        type="button"
                        className="pcl-button pcl-button--subtle"
                        onClick={() => jumpToModifyWithPrompt(lang === 'en' ? 'fix missing dependencies' : '修复缺失前置依赖')}
                      >
                        <Icon name="spark" size={14} />
                        {t('studio.audit.fixDepsBtn')}
                      </button>
                    </div>
                    <div className="pcl-studioChecklist">
                      {auditData.profile.missingDependencies.map((dep) => (
                        <div key={dep.modId} className="pcl-studioRow">
                          <div className="pcl-studioRowBody">
                            <div className="pcl-studioRowTitle">
                              <code>{dep.slug || dep.modId}</code>
                              <Pill tone="danger">{dep.requiredRange || '*'}</Pill>
                            </div>
                            <small>{fill(t('studio.audit.requiredBy'), { mods: (dep.requiredBy ?? []).join(', ') })}</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {(auditData.profile.conflicts?.length ?? 0) > 0 ? (
                  <div className="pcl-studioPlanSection">
                    <div className="pcl-studioSecHead">
                      <h4>{t('studio.audit.conflictsTitle')} ({auditData.profile.conflicts.length})</h4>
                      <button
                        type="button"
                        className="pcl-button pcl-button--subtle"
                        onClick={() => jumpToModifyWithPrompt(lang === 'en' ? 'clean conflicting mods' : '清理冲突模组')}
                      >
                        <Icon name="sliders" size={14} />
                        {t('studio.audit.fixConflictsBtn')}
                      </button>
                    </div>
                    <div className="pcl-studioChecklist">
                      {auditData.profile.conflicts.map((item) => (
                        <div key={item.fileName} className="pcl-studioRow">
                          <div className="pcl-studioRowBody">
                            <div className="pcl-studioRowTitle">
                              <code>{item.fileName}</code>
                              <Pill tone={item.severity === 'error' ? 'danger' : 'warn'}>{item.code}</Pill>
                            </div>
                            <small>{lang === 'en' ? item.reasonEn : item.reasonZh}</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {(auditData.profile.disabledModNames?.length ?? 0) > 0 ? (
                  <div className="pcl-studioPlanSection">
                    <div className="pcl-studioSecHead">
                      <h4>{t('studio.audit.disabledTitle')} ({auditData.profile.disabledModCount})</h4>
                      <button
                        type="button"
                        className="pcl-button pcl-button--subtle"
                        onClick={() => jumpToModifyWithPrompt(lang === 'en' ? 're-enable disabled mods' : '恢复已禁用模组')}
                      >
                        <Icon name="restore" size={14} />
                        {t('studio.audit.restoreBtn')}
                      </button>
                    </div>
                    <div className="pcl-studioChips">
                      {auditData.profile.disabledModNames.map((name) => (
                        <Pill key={name} tone="neutral"><code>{name}</code></Pill>
                      ))}
                    </div>
                  </div>
                ) : null}

                {(auditData.recentCrash?.findings?.length ?? 0) > 0 ? (
                  <div className="pcl-studioPlanSection">
                    <div className="pcl-studioSecHead">
                      <h4>{t('studio.audit.crashesTitle')} ({auditData.recentCrash.findings.length})</h4>
                    </div>
                    <div className="pcl-studioChecklist">
                      {auditData.recentCrash.findings.map((finding, idx) => (
                        <div key={`${finding.kind}-${finding.line}-${idx}`} className="pcl-studioRow">
                          <div className="pcl-studioRowBody">
                            <div className="pcl-studioRowTitle">
                              <Pill tone={finding.confidence === 'high' ? 'danger' : 'warn'}>{finding.kind}</Pill>
                              <code>{finding.file}:{finding.line}</code>
                              {finding.culpritModId ? <Pill tone="neutral">{finding.culpritModId}</Pill> : null}
                            </div>
                            <small>{lang === 'en' ? (finding.remediationEn || finding.excerpt) : (finding.remediationZh || finding.excerpt)}</small>
                          </div>
                          {finding.fixIntent === 'fix-missing-deps' ? (
                            <button
                              type="button"
                              className="pcl-button pcl-button--subtle"
                              onClick={() => jumpToModifyWithPrompt(lang === 'en' ? 'fix missing dependencies' : '修复缺失前置依赖')}
                            >
                              {t('studio.audit.crashFixBtn')}
                            </button>
                          ) : finding.fixIntent === 'disable-mod' && finding.culpritModId ? (
                            <button
                              type="button"
                              className="pcl-button pcl-button--subtle"
                              onClick={() => jumpToModifyWithPrompt(lang === 'en' ? `disable ${finding.culpritModId}` : `禁用 ${finding.culpritModId}`)}
                            >
                              {t('studio.audit.crashFixBtn')}
                            </button>
                          ) : finding.fixIntent === 'tune-memory' || finding.fixIntent === 'tune-gpu' ? (
                            <button
                              type="button"
                              className="pcl-button pcl-button--subtle"
                              onClick={() => switchSubTab('tune')}
                            >
                              {t('studio.audit.crashTuneBtn')}
                            </button>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {subTab === 'tune' ? (
        <div className={`pcl-studioBody is-${subDir}`} key="tune">
          <div className="pcl-studioCard">
            <div className="pcl-studioCardHead">
              <div>
                <h3>{t('studio.tune.hwTitle')}</h3>
                <p>{t('studio.tune.hwDesc')}</p>
              </div>
              <button
                type="button"
                className="pcl-button pcl-button--subtle"
                disabled={probingHw}
                onClick={() => void detectHardware()}
              >
                {probingHw ? <Spinner /> : <Icon name="sliders" size={15} />}
                {probingHw ? t('studio.tune.probing') : t('studio.tune.detectBtn')}
              </button>
            </div>

            {hardware ? (
              <div className="pcl-hwTelemetry">
                <div className="pcl-hwGrid">
                  <div className="pcl-hwMetric">
                    <span>CPU</span>
                    <strong>{hardware.cpuCores} Cores</strong>
                    <small>{hardware.cpuModel}</small>
                  </div>
                  <div className="pcl-hwMetric">
                    <span>RAM</span>
                    <strong>{hardware.ramGb} GB</strong>
                    <small>{hardware.platform}</small>
                  </div>
                  <div className="pcl-hwMetric">
                    <span>GPU</span>
                    <strong>{hardware.gpuName || 'Standard / Integrated'}</strong>
                    <small>{hardware.vramGb ? `${hardware.vramGb} GB VRAM` : t('studio.tune.recommendedTier') + ': ' + t(`studio.tier.${hardware.recommendedTier}`)}</small>
                  </div>
                </div>
                <div className="pcl-hwFooter">
                  <Pill tone="accent">{t('studio.tune.recommendedTier')}: {t(`studio.tier.${hardware.recommendedTier}`)}</Pill>
                  <p className="pcl-hwNote">{lang === 'en' ? hardware.reasonEn : hardware.reasonZh}</p>
                </div>
              </div>
            ) : null}
          </div>

          <div className="pcl-studioCard">
            <div className="pcl-studioCardHead">
              <div>
                <h3>{t('studio.tune.tierTitle')}</h3>
                <p>{t('studio.tune.tierDesc')}</p>
              </div>
              <TokenBadge t={t} estimate={liveTuneTokenEstimate} />
            </div>

            <div className="pcl-tierGrid">
              {TIERS.map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  className={`pcl-tierCard ${tuneTier === tier.id ? 'is-selected' : ''}`}
                  onClick={() => setTuneTier(tier.id)}
                >
                  <div className="pcl-tierCardTop">
                    <strong>{t(`studio.tier.${tier.id}`)}</strong>
                    <span className="pcl-tierBars" aria-hidden="true">
                      {[1, 2, 3, 4].map((n) => (
                        <i key={n} className={n <= tier.level ? 'is-on' : ''} />
                      ))}
                    </span>
                  </div>
                  <small>{t(`studio.tier.${tier.id}.hint`)}</small>
                </button>
              ))}
            </div>

            <div className="pcl-studioActionRow">
              <label className="pcl-studioCheck">
                <input
                  type="checkbox"
                  checked={tuneUseAi && aiAvailable}
                  disabled={!aiAvailable}
                  onChange={(e) => setTuneUseAi(e.target.checked)}
                />
                <span>{t('studio.useAiSummary')}</span>
                {!aiAvailable ? <small className="pcl-studioMuted">({t('studio.aiUnavailable')})</small> : null}
              </label>

              <button
                type="button"
                className="pcl-button pcl-button--ink"
                disabled={!target.valid || tuneLoading}
                onClick={() => void previewTuning()}
              >
                {tuneLoading ? <Spinner /> : <Icon name="spark" size={15} />}
                {tuneLoading ? t('studio.analyzing') : t('studio.tune.previewBtn')}
              </button>
            </div>
          </div>

          {tuneLoading ? (
            <div className="pcl-studioCard">
              <StudioSkeletonGrid count={4} />
            </div>
          ) : null}

          {!tuneLoading && tunePlan ? (
            <div className="pcl-studioCard pcl-studioCard--plan">
              <div className="pcl-studioCardHead">
                <div>
                  <h3>{t('studio.tune.planTitle')}</h3>
                  <p>{tunePlan.aiSummary || fill(t('studio.tune.planSummary'), { add: tunePlan.addMods.length, disable: tunePlan.disableMods.length, config: tunePlan.configTweaks.length })}</p>
                </div>
                <TokenBadge t={t} estimate={tunePlan.tokenEstimate} />
              </div>

              <InstanceProfileBar t={t} lang={lang} profile={tunePlan.instanceProfile} />

              {!tunePlan.canApply ? (
                <div className="pcl-callout"><Icon name="check" size={16} /><span>{t('studio.tune.alreadyOptimal')}</span></div>
              ) : (
                <>
                  {tunePlan.addMods.length > 0 ? (
                    <div className="pcl-studioPlanSection">
                      <div className="pcl-studioSecHead">
                        <h4>{t('studio.tune.addSection')} ({tuneAddSel.size}/{tunePlan.addMods.length})</h4>
                        <button
                          type="button"
                          className="pcl-linkBtn"
                          onClick={() => setTuneAddSel(
                            tuneAddSel.size === tunePlan.addMods.length
                              ? new Set()
                              : new Set(tunePlan.addMods.map((item) => item.projectId)),
                          )}
                        >
                          {tuneAddSel.size === tunePlan.addMods.length ? t('studio.clearAll') : t('studio.selectAll')}
                        </button>
                      </div>
                      <div className="pcl-studioResGrid">
                        {tunePlan.addMods.map((item, idx) => {
                          const checked = tuneAddSel.has(item.projectId);
                          return (
                            <label
                              key={item.projectId}
                              className={`pcl-studioResCard ${checked ? 'is-checked' : ''}`}
                              style={{ '--stagger': `${Math.min(idx, 8) * 28}ms` }}
                            >
                              <input
                                type="checkbox"
                                className="pcl-studioCheckInput"
                                checked={checked}
                                onChange={() => toggleSet(setTuneAddSel, item.projectId)}
                              />
                              <ResourceThumb iconUrl={item.iconUrl} kind={item.kind} title={item.title} />
                              <div className="pcl-studioResBody">
                                <div className="pcl-studioRowTitle">
                                  <strong>{item.title}</strong>
                                  <Pill tone="neutral">{item.versionNumber}</Pill>
                                </div>
                                <small className="pcl-studioResDesc">{lang === 'en' ? item.reasonEn : item.reasonZh}</small>
                                <div className="pcl-studioResMeta">
                                  {item.downloads > 0 ? <span>{formatNumber(item.downloads)}</span> : null}
                                  {item.fileSize ? <span>{formatBytes(item.fileSize)}</span> : null}
                                </div>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}

                  {tunePlan.disableMods.length > 0 ? (
                    <div className="pcl-studioPlanSection">
                      <h4>{t('studio.tune.disableSection')} ({tuneDisableSel.size}/{tunePlan.disableMods.length})</h4>
                      <div className="pcl-studioChecklist">
                        {tunePlan.disableMods.map((item) => {
                          const checked = tuneDisableSel.has(item.fileName);
                          return (
                            <label key={item.fileName} className={`pcl-studioRow ${checked ? 'is-checked' : ''}`}>
                              <input type="checkbox" checked={checked} onChange={() => toggleSet(setTuneDisableSel, item.fileName)} />
                              <div className="pcl-studioRowBody">
                                <div className="pcl-studioRowTitle">
                                  <code>{item.fileName}</code>
                                  <Pill tone="warn">.jar.disabled</Pill>
                                </div>
                                <small>{lang === 'en' ? item.reasonEn : item.reasonZh}</small>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}

                  {tunePlan.configTweaks.length > 0 ? (
                    <div className="pcl-studioPlanSection">
                      <h4>{t('studio.tune.configSection')} ({tuneCfgSel.size}/{tunePlan.configTweaks.length})</h4>
                      <div className="pcl-studioChecklist">
                        {tunePlan.configTweaks.map((item) => {
                          const checked = tuneCfgSel.has(item.key);
                          return (
                            <label key={item.key} className={`pcl-studioRow ${checked ? 'is-checked' : ''}`}>
                              <input type="checkbox" checked={checked} onChange={() => toggleSet(setTuneCfgSel, item.key)} />
                              <div className="pcl-studioRowBody">
                                <div className="pcl-studioRowTitle">
                                  <strong>{lang === 'en' ? item.labelEn : item.labelZh}</strong>
                                  <code>{item.key}: {item.currentValue ?? 'default'} → {item.recommendedValue}</code>
                                </div>
                                <small>{lang === 'en' ? item.reasonEn : item.reasonZh}</small>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}

                  <div className="pcl-studioStickyBar">
                    <div className="pcl-studioStickyMeta">
                      <strong>{fill(t('studio.selectedCount'), { n: tuneSelectedTotal })}</strong>
                      <small>{t('studio.safetyPill')}</small>
                    </div>
                    <button
                      type="button"
                      className="pcl-button pcl-button--ink"
                      disabled={busy || tuneSelectedTotal === 0}
                      onClick={() => void applyTuning()}
                    >
                      <Icon name="check" size={15} />
                      {t('studio.tune.applyBtn')}
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : null}
        </div>
      ) : null}

      {subTab === 'pack' ? (
        <div className={`pcl-studioBody is-${subDir}`} key="pack">
          <div className="pcl-studioCard">
            <div className="pcl-studioCardHead">
              <div className="pcl-studioSegmented" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={packMode === 'create'}
                  className={`pcl-studioSegBtn ${packMode === 'create' ? 'is-active' : ''}`}
                  onClick={() => { setPackMode('create'); setPackPlan(null); }}
                >
                  <Icon name="modpack" size={14} />
                  {t('studio.pack.modeCreate')}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={packMode === 'modify'}
                  className={`pcl-studioSegBtn ${packMode === 'modify' ? 'is-active' : ''}`}
                  onClick={() => { setPackMode('modify'); setPackPlan(null); }}
                >
                  <Icon name="sliders" size={14} />
                  {t('studio.pack.modeModify')}
                </button>
              </div>
              <TokenBadge t={t} estimate={livePackTokenEstimate} />
            </div>

            {packMode === 'create' ? (
              <>
                <div className="pcl-studioField">
                  <label htmlFor="pcl-pack-name">{t('studio.pack.nameLabel')}</label>
                  <input
                    id="pcl-pack-name"
                    type="text"
                    className="pcl-input"
                    value={packName}
                    onChange={(e) => setPackName(e.target.value)}
                    placeholder={`${target.minecraftVersion || '1.21.1'}-${packTheme}`}
                  />
                </div>

                <div className="pcl-themeGrid">
                  {THEME_PRESETS.map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      className={`pcl-themeCard ${packTheme === theme.id ? 'is-selected' : ''}`}
                      style={{ '--theme-hue': theme.hue }}
                      onClick={() => setPackTheme(theme.id)}
                    >
                      <div className="pcl-themeCardTop">
                        <span className="pcl-themeIcon"><Icon name={theme.icon} size={15} /></span>
                        <strong>{t(theme.key)}</strong>
                      </div>
                      <small>{t(`${theme.key}.desc`)}</small>
                    </button>
                  ))}
                </div>
              </>
            ) : null}

            {packMode === 'modify' ? (
              <div className="pcl-studioChips" aria-label={t('studio.pack.quickChipsLabel')}>
                {MODIFY_QUICK_CHIPS.map((chip) => {
                  const snippet = lang === 'en' ? chip.textEn : chip.textZh;
                  return (
                    <button
                      key={chip.key}
                      type="button"
                      className="pcl-studioChipBtn"
                      onClick={() => setPackPrompt((prev) => {
                        const base = prev.trim();
                        if (!base) return snippet;
                        if (base.includes(snippet)) return base;
                        return base + (lang === 'en' ? ', ' : '，') + snippet;
                      })}
                    >
                      + {t(chip.key)}
                    </button>
                  );
                })}
              </div>
            ) : null}

            <div className="pcl-studioField">
              <label htmlFor="pcl-pack-prompt">
                {packMode === 'create' ? t('studio.pack.extraPromptLabel') : t('studio.pack.modifyPromptLabel')}
              </label>
              <textarea
                id="pcl-pack-prompt"
                className="pcl-studioTextarea"
                rows={2}
                value={packPrompt}
                onChange={(e) => setPackPrompt(e.target.value)}
                placeholder={packMode === 'create' ? t('studio.pack.extraPromptPlaceholder') : t('studio.pack.modifyPromptPlaceholder')}
              />
            </div>

            <div className="pcl-studioActionRow">
              <label className="pcl-studioCheck">
                <input
                  type="checkbox"
                  checked={packUseAi && aiAvailable}
                  disabled={!aiAvailable}
                  onChange={(e) => setPackUseAi(e.target.checked)}
                />
                <span>{t('studio.useAiPlan')}</span>
                {!aiAvailable ? <small className="pcl-studioMuted">({t('studio.aiUnavailable')})</small> : null}
              </label>

              <button
                type="button"
                className="pcl-button pcl-button--ink"
                disabled={!target.valid || packLoading}
                onClick={() => void previewPack()}
              >
                {packLoading ? <Spinner /> : <Icon name="spark" size={15} />}
                {packLoading ? t('studio.analyzing') : t('studio.pack.previewBtn')}
              </button>
            </div>
          </div>

          {packLoading ? (
            <div className="pcl-studioCard">
              <StudioSkeletonGrid count={6} />
            </div>
          ) : null}

          {!packLoading && packPlan ? (
            <div className="pcl-studioCard pcl-studioCard--plan">
              <div className="pcl-studioCardHead">
                <div>
                  <h3>{packPlan.mode === 'create' ? fill(t('studio.pack.createPlanTitle'), { name: packName.trim() || packPlan.packName }) : t('studio.pack.modifyPlanTitle')}</h3>
                  <p>{packPlan.aiSummary || fill(t('studio.pack.planSummary'), { add: packPlan.addItems.length, disable: packPlan.disableItems.length })}</p>
                </div>
                <TokenBadge t={t} estimate={packPlan.tokenEstimate} />
              </div>

              {packPlan.mode === 'modify' ? <InstanceProfileBar t={t} lang={lang} profile={packPlan.instanceProfile} /> : null}

              {(packPlan.compatAdvice?.length ?? 0) > 0 ? (
                <div className="pcl-callout pcl-callout--accent">
                  <Icon name="spark" size={16} />
                  <div>
                    <strong>{t('studio.pack.compatAdviceTitle')}</strong>
                    <div>{packPlan.compatAdvice.join(' · ')}</div>
                  </div>
                </div>
              ) : null}

              {packPlan.skippedNotes?.length > 0 ? (
                <div className="pcl-callout">
                  <Icon name="info" size={16} />
                  <span>{packPlan.skippedNotes.join(' · ')}</span>
                </div>
              ) : null}

              {!packPlan.canApply ? (
                <div className="pcl-callout"><Icon name="info" size={16} /><span>{t('studio.pack.emptyPlan')}</span></div>
              ) : (
                <>
                  {packPlan.addItems.length > 0 ? (
                    <div className="pcl-studioPlanSection">
                      <div className="pcl-studioSecHead">
                        <h4>{t('studio.pack.addSection')} ({packAddSel.size}/{packPlan.addItems.length})</h4>
                        <button
                          type="button"
                          className="pcl-linkBtn"
                          onClick={() => setPackAddSel(
                            packAddSel.size === packPlan.addItems.length
                              ? new Set()
                              : new Set(packPlan.addItems.map((item) => `${item.kind}:${item.projectId}`)),
                          )}
                        >
                          {packAddSel.size === packPlan.addItems.length ? t('studio.clearAll') : t('studio.selectAll')}
                        </button>
                      </div>
                      <div className="pcl-studioResGrid">
                        {packPlan.addItems.map((item, idx) => {
                          const key = `${item.kind}:${item.projectId}`;
                          const checked = packAddSel.has(key);
                          return (
                            <label
                              key={key}
                              className={`pcl-studioResCard ${checked ? 'is-checked' : ''}`}
                              style={{ '--stagger': `${Math.min(idx, 10) * 26}ms` }}
                            >
                              <input
                                type="checkbox"
                                className="pcl-studioCheckInput"
                                checked={checked}
                                onChange={() => toggleSet(setPackAddSel, key)}
                              />
                              <ResourceThumb iconUrl={item.iconUrl} kind={item.kind} title={item.title} />
                              <div className="pcl-studioResBody">
                                <div className="pcl-studioRowTitle">
                                  <strong>{item.title}</strong>
                                  <Pill tone="neutral">{kindLabel(t, item.kind)}</Pill>
                                  <Pill tone="accent">{item.versionNumber}</Pill>
                                </div>
                                {(lang === 'en' ? item.reasonEn : item.reasonZh) || item.description ? (
                                  <small className="pcl-studioResDesc">{(lang === 'en' ? item.reasonEn : item.reasonZh) || item.description}</small>
                                ) : null}
                                <div className="pcl-studioResMeta">
                                  <code>{item.fileName}</code>
                                  {item.downloads > 0 ? <span>{formatNumber(item.downloads)}</span> : null}
                                  {item.fileSize ? <span>{formatBytes(item.fileSize)}</span> : null}
                                </div>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}

                  {packPlan.disableItems.length > 0 ? (
                    <div className="pcl-studioPlanSection">
                      <h4>{t('studio.pack.disableSection')} ({packDisableSel.size}/{packPlan.disableItems.length})</h4>
                      <div className="pcl-studioChecklist">
                        {packPlan.disableItems.map((item) => {
                          const checked = packDisableSel.has(item.fileName);
                          return (
                            <label key={item.fileName} className={`pcl-studioRow ${checked ? 'is-checked' : ''}`}>
                              <input type="checkbox" checked={checked} onChange={() => toggleSet(setPackDisableSel, item.fileName)} />
                              <div className="pcl-studioRowBody">
                                <div className="pcl-studioRowTitle">
                                  <code>{item.fileName}</code>
                                  <Pill tone="warn">.jar.disabled</Pill>
                                </div>
                                <small>{lang === 'en' ? item.reasonEn : item.reasonZh}</small>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}

                  {(packPlan.enableItems?.length ?? 0) > 0 ? (
                    <div className="pcl-studioPlanSection">
                      <h4>{t('studio.pack.enableSection')} ({packEnableSel.size}/{packPlan.enableItems.length})</h4>
                      <div className="pcl-studioChecklist">
                        {packPlan.enableItems.map((item) => {
                          const checked = packEnableSel.has(item.fileName);
                          return (
                            <label key={item.fileName} className={`pcl-studioRow ${checked ? 'is-checked' : ''}`}>
                              <input type="checkbox" checked={checked} onChange={() => toggleSet(setPackEnableSel, item.fileName)} />
                              <div className="pcl-studioRowBody">
                                <div className="pcl-studioRowTitle">
                                  <code>{item.restoredName || item.fileName}</code>
                                  <Pill tone="success"><Icon name="restore" size={12} /> .jar</Pill>
                                </div>
                                <small>{lang === 'en' ? item.reasonEn : item.reasonZh}</small>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}

                  {(packPlan.configTweaks?.length ?? 0) > 0 ? (
                    <div className="pcl-studioPlanSection">
                      <h4>{t('studio.pack.configSection')} ({packCfgSel.size}/{packPlan.configTweaks.length})</h4>
                      <div className="pcl-studioChecklist">
                        {packPlan.configTweaks.map((item) => {
                          const checked = packCfgSel.has(item.key);
                          return (
                            <label key={item.key} className={`pcl-studioRow ${checked ? 'is-checked' : ''}`}>
                              <input type="checkbox" checked={checked} onChange={() => toggleSet(setPackCfgSel, item.key)} />
                              <div className="pcl-studioRowBody">
                                <div className="pcl-studioRowTitle">
                                  <strong>{lang === 'en' ? item.labelEn : item.labelZh}</strong>
                                  <code>{item.key}: {item.currentValue ?? 'default'} → {item.recommendedValue}</code>
                                </div>
                                <small>{lang === 'en' ? item.reasonEn : item.reasonZh}</small>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}

                  <div className="pcl-studioStickyBar">
                    <div className="pcl-studioStickyMeta">
                      <strong>{fill(t('studio.selectedCount'), { n: packSelectedTotal })}</strong>
                      <small>{packPlan.mode === 'create' ? `versions/${packName.trim() || packPlan.packName}` : t('studio.safetyPill')}</small>
                    </div>
                    <button
                      type="button"
                      className="pcl-button pcl-button--ink"
                      disabled={busy || packSelectedTotal === 0}
                      onClick={() => void applyPack()}
                    >
                      <Icon name="download" size={15} />
                      {packPlan.mode === 'create' ? t('studio.pack.createApplyBtn') : t('studio.pack.modifyApplyBtn')}
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : null}
        </div>
      ) : null}

      {subTab === 'localize' ? (
        <div className={`pcl-studioBody is-${subDir}`} key="localize">
          <div className="pcl-studioCard">
            <div className="pcl-studioCardHead">
              <div>
                <h3>{t('studio.loc.title')}</h3>
                <p>{t('studio.loc.desc')}</p>
              </div>
              <button
                type="button"
                className="pcl-button pcl-button--ink"
                disabled={!target.valid || locLoading}
                onClick={() => void scanLocalize()}
              >
                {locLoading ? <Spinner /> : <Icon name="search" size={15} />}
                {locLoading ? t('studio.loc.scanning') : t('studio.loc.scanBtn')}
              </button>
            </div>

            <div className="pcl-locOptions">
              <label className="pcl-studioCheck">
                <input type="checkbox" checked={locIncludeLayer2} onChange={(e) => setLocIncludeLayer2(e.target.checked)} />
                <span>{t('studio.loc.optLayer2')}</span>
              </label>
              <label className="pcl-studioCheck">
                <input type="checkbox" checked={locIncludeLayer3} onChange={(e) => setLocIncludeLayer3(e.target.checked)} />
                <span>{t('studio.loc.optLayer3')}</span>
              </label>
              <label className="pcl-studioCheck">
                <input type="checkbox" checked={locQualityAudit} onChange={(e) => setLocQualityAudit(e.target.checked)} />
                <span>{t('studio.loc.optQualityAudit')}</span>
              </label>
              <label className="pcl-studioCheck">
                <input type="checkbox" checked={locUseAi && aiAvailable} disabled={!aiAvailable} onChange={(e) => setLocUseAi(e.target.checked)} />
                <span>{t('studio.loc.optUseAi')}</span>
              </label>
              <label className="pcl-studioCheck">
                <input type="checkbox" checked={locAutoEnable} onChange={(e) => setLocAutoEnable(e.target.checked)} />
                <span>{t('studio.loc.optAutoEnable')}</span>
              </label>
            </div>

            {!aiAvailable ? (
              <div className="pcl-callout"><Icon name="info" size={16} /><span>{t('studio.loc.aiFallbackNote')}</span></div>
            ) : null}

            {locLoading ? <StudioSkeletonGrid count={4} /> : null}

            {!locLoading && locReport ? (
              <div className="pcl-locReport">
                {locReport.existingPack && locReport.alreadyLocalizedKeys > 0 ? (
                  <div className={`pcl-callout ${locReport.missingKeys === 0 ? 'pcl-callout--success' : ''}`}>
                    <Icon name="check" size={16} />
                    <span>
                      {locReport.missingKeys === 0
                        ? fill(t('studio.loc.allCoveredBanner'), {
                          pack: locReport.existingPack.fileName,
                          covered: locReport.alreadyLocalizedKeys.toLocaleString(),
                        })
                        : fill(t('studio.loc.existingPackBanner'), {
                          pack: locReport.existingPack.fileName,
                          covered: locReport.alreadyLocalizedKeys.toLocaleString(),
                          pct: locReport.coveragePercent ?? 0,
                          remaining: locReport.missingKeys.toLocaleString(),
                        })}
                    </span>
                  </div>
                ) : null}
                <div className="pcl-locStats">
                  <div className="pcl-locStat"><span>{t('studio.loc.statMods')}</span><strong>{locReport.scannedMods}</strong></div>
                  <div className="pcl-locStat"><span>{t('studio.loc.statNeedZh')}</span><strong>{locReport.modsWithMissing}</strong></div>
                  <div className="pcl-locStat"><span>{t('studio.loc.statMissingKeys')}</span><strong>{locReport.missingKeys.toLocaleString()}</strong></div>
                  <div className="pcl-locStat"><span>{t('studio.loc.statQualityIssues')}</span><strong>{(locReport.qualityAudit?.heuristicIssues ?? 0).toLocaleString()}</strong></div>
                  <div className="pcl-locStat is-highlight"><span>{t('studio.loc.statTokens')}</span><strong>{(locUseAi && aiAvailable ? locReport.tokenEstimate.totalTokens : 0).toLocaleString()}</strong></div>
                </div>

                {(locReport.qualityAudit?.heuristicIssues ?? 0) > 0 ? (
                  <div className="pcl-callout pcl-callout--warn">
                    <Icon name="warning" size={16} />
                    <span>{fill(t('studio.loc.qualityDetected'), { n: locReport.qualityAudit.heuristicIssues })}</span>
                  </div>
                ) : null}

                <div className="pcl-studioActionRow">
                  <TokenBadge
                    t={t}
                    estimate={locUseAi && aiAvailable ? locReport.tokenEstimate : { willUseAi: false, inputTokens: 0, outputTokens: 0, totalTokens: 0 }}
                  />
                  {locReport.optimization?.savedPercent > 0 ? (
                    <Pill tone="success">
                      {fill(t('studio.loc.savedBadge'), {
                        pct: locReport.optimization.savedPercent,
                        naive: locReport.optimization.naiveTotalTokens.toLocaleString(),
                      })}
                    </Pill>
                  ) : null}
                </div>

                {locReport.optimization ? (
                  <div className="pcl-locSavings">
                    {locReport.optimization.naiveTotalTokens > 0 ? (
                      <div className="pcl-locSavingsBar" aria-hidden="true">
                        <div className="pcl-locSavingsFill" style={{ width: `${locOptimizedRatio}%` }} />
                      </div>
                    ) : null}
                    <span>{fill(t('studio.loc.savingsDetail'), {
                      cache: locReport.optimization.cacheHits,
                      glossary: locReport.optimization.glossaryHits,
                      dedup: locReport.optimization.dedupSaved,
                      unique: locReport.optimization.uniqueToTranslate,
                    })}</span>
                  </div>
                ) : null}

                {locReport.topMods.length > 0 ? (
                  <div className="pcl-studioPlanSection">
                    <div className="pcl-studioSecHead">
                      <h4>{fill(t('studio.loc.modSelectTitle'), { selected: locSelectedMods.size, total: locReport.topMods.length })}</h4>
                      <button
                        type="button"
                        className="pcl-linkBtn"
                        onClick={() => setLocSelectedMods(
                          locSelectedMods.size === locReport.topMods.length
                            ? new Set()
                            : new Set(locReport.topMods.map((m) => m.fileName)),
                        )}
                      >
                        {locSelectedMods.size === locReport.topMods.length ? t('studio.clearAll') : t('studio.selectAll')}
                      </button>
                    </div>
                    <div className="pcl-locModList">
                      {locReport.topMods.map((mod, idx) => {
                        const pct = mod.totalKeys > 0 ? Math.max(0, Math.min(100, Math.round(((mod.totalKeys - mod.missingKeys) / mod.totalKeys) * 100))) : 0;
                        const checked = locSelectedMods.has(mod.fileName);
                        return (
                          <label className={`pcl-locModRow ${checked ? 'is-checked' : ''}`} key={mod.fileName} style={{ '--stagger': `${Math.min(idx, 10) * 24}ms` }}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleSet(setLocSelectedMods, mod.fileName)}
                            />
                            <div className="pcl-locModInfo">
                              <code>{mod.fileName}</code>
                              <div className="pcl-locMiniBar" aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
                            </div>
                            <span className="pcl-locModCount">
                              {fill(t('studio.loc.modMissingCount'), { missing: mod.missingKeys, total: mod.totalKeys })}
                              {mod.hardcodedCount > 0 ? (' · ' + fill(t('studio.loc.hardcodedCount'), { n: mod.hardcodedCount })) : ''}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="pcl-callout"><Icon name="check" size={16} /><span>{t('studio.loc.allTranslated')}</span></div>
                )}

                {locReport.optimization?.totalCandidates > 0 ? (
                  <div className="pcl-studioStickyBar">
                    <div className="pcl-studioStickyMeta">
                      <strong>{fill(t('studio.loc.readySummary'), { n: locReport.optimization.totalCandidates })}</strong>
                      <small>{t('studio.safetyPill')}</small>
                    </div>
                    <button
                      type="button"
                      className="pcl-button pcl-button--ink"
                      disabled={busy || !target.valid || (locReport.topMods.length > 0 && locSelectedMods.size === 0)}
                      onClick={() => void applyLocalize()}
                    >
                      <Icon name="spark" size={15} />
                      {t('studio.loc.applyBtn')}
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="pcl-locLayers">
              <div className="pcl-locLayer">
                <div className="pcl-studioNavTop"><strong>{t('studio.loc.layer1Title')}</strong><Pill tone="success">{t('studio.loc.layerSafe')}</Pill></div>
                <p>{t('studio.loc.layer1Desc')}</p>
              </div>
              <div className="pcl-locLayer">
                <div className="pcl-studioNavTop">
                  <strong>{t('studio.loc.layer2Title')}</strong>
                  <Pill tone={locReport?.layer2Detected?.ftbQuests || locReport?.layer2Detected?.kubeJs ? 'success' : 'neutral'}>
                    {locReport?.layer2Detected?.ftbQuests || locReport?.layer2Detected?.kubeJs ? t('studio.loc.detected') : t('studio.badge.ready')}
                  </Pill>
                </div>
                <p>{t('studio.loc.layer2Desc')}</p>
              </div>
              <div className="pcl-locLayer">
                <div className="pcl-studioNavTop">
                  <strong>{t('studio.loc.layer3Title')}</strong>
                  <Pill tone={locReport?.layer3Detected?.hardcodedStrings > 0 ? 'warn' : 'neutral'}>
                    {locReport?.layer3Detected?.hardcodedStrings > 0
                      ? fill(t('studio.loc.hardcodedCount'), { n: locReport.layer3Detected.hardcodedStrings })
                      : locReport?.layer3Detected?.coveredHardcodedStrings > 0
                        ? fill(t('studio.loc.hardcodedCovered'), { n: locReport.layer3Detected.coveredHardcodedStrings })
                        : t('studio.badge.ready')}
                  </Pill>
                </div>
                <p>{t('studio.loc.layer3Desc')}</p>
                {Array.isArray(locReport?.layer3Detected?.samples) && locReport.layer3Detected.samples.length > 0 ? (
                  <p className="pcl-locLayerSamples">{fill(t('studio.loc.hardcodedSamples'), { samples: locReport.layer3Detected.samples.slice(0, 3).join(' / ') })}</p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
