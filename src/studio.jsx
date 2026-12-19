import React from 'react';
import { api, formatBytes } from './api.js';
import { fill, errorText } from './i18n.js';
import { Icon } from './icons.jsx';
import { Pill, Spinner } from './components.jsx';

const TIERS = ['eco', 'balanced', 'high', 'ultra'];

const THEME_PRESETS = [
  { id: 'cozy-building', key: 'studio.pack.theme.cozy' },
  { id: 'create-tech', key: 'studio.pack.theme.create' },
  { id: 'farming-life', key: 'studio.pack.theme.farming' },
  { id: 'rpg-adventure', key: 'studio.pack.theme.adventure' },
  { id: 'lightweight-vanilla', key: 'studio.pack.theme.vanilla' },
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
      <Icon name="sparkles" size={14} />
      <span className="pcl-tokenMain">
        {isAi
          ? fill(t('studio.tokens.estimated'), { total: total.toLocaleString(), input: input.toLocaleString(), output: output.toLocaleString() })
          : t('studio.tokens.zeroLocal')}
      </span>
    </div>
  );
}

export function StudioView({ t, lang, target, aiAvailable, busy, onStartJob, onToast }) {
  const [subTab, setSubTab] = React.useState('tune');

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

  // Increment 2: Pack Builder & Modifier state
  const [packMode, setPackMode] = React.useState('modify');
  const [packName, setPackName] = React.useState('');
  const [packTheme, setPackTheme] = React.useState('cozy-building');
  const [packTier, setPackTier] = React.useState('balanced');
  const [packPrompt, setPackPrompt] = React.useState('');
  const [packUseAi, setPackUseAi] = React.useState(false);
  const [packLoading, setPackLoading] = React.useState(false);
  const [packPlan, setPackPlan] = React.useState(null);
  const [packAddSel, setPackAddSel] = React.useState(() => new Set());
  const [packDisableSel, setPackDisableSel] = React.useState(() => new Set());

  // Increment 3: Auto Localizer state
  const [locLoading, setLocLoading] = React.useState(false);
  const [locReport, setLocReport] = React.useState(null);
  const [locIncludeLayer2, setLocIncludeLayer2] = React.useState(true);
  const [locIncludeLayer3, setLocIncludeLayer3] = React.useState(false);
  const [locUseAi, setLocUseAi] = React.useState(true);
  const [locAutoEnable, setLocAutoEnable] = React.useState(true);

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

  async function runTunePreview() {
    if (!target.valid) return;
    setTuneLoading(true);
    try {
      const plan = await api('/studio/tune/preview', {
        method: 'POST',
        body: { tier: tuneTier, detectHardware: false, useAi: tuneUseAi && aiAvailable },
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

  async function applyTune() {
    if (!tunePlan) return;
    const addMods = (tunePlan.addMods ?? []).filter((item) => tuneAddSel.has(item.projectId));
    const disableFiles = (tunePlan.disableMods ?? []).filter((item) => tuneDisableSel.has(item.fileName)).map((item) => item.fileName);
    const configTweaks = (tunePlan.configTweaks ?? []).filter((item) => tuneCfgSel.has(item.key));
    if (addMods.length === 0 && disableFiles.length === 0 && configTweaks.length === 0) return;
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

  async function runPackPreview() {
    if (!target.valid) return;
    setPackLoading(true);
    try {
      const plan = await api('/studio/pack/preview', {
        method: 'POST',
        body: {
          mode: packMode,
          packName: packMode === 'create' ? packName : undefined,
          theme: packTheme,
          tier: packTier,
          prompt: packPrompt,
          useAi: packUseAi && aiAvailable,
        },
      });
      setPackPlan(plan);
      if (packMode === 'create' && !packName && plan.packName) setPackName(plan.packName);
      setPackAddSel(new Set((plan.addItems ?? []).map((item) => `${item.kind}:${item.projectId}`)));
      setPackDisableSel(new Set((plan.disableItems ?? []).map((item) => item.fileName)));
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
    if (addItems.length === 0 && disableFiles.length === 0) return;
    try {
      const started = await api('/studio/pack/apply', {
        method: 'POST',
        body: {
          mode: packPlan.mode,
          packName: packMode === 'create' ? (packName.trim() || packPlan.packName) : undefined,
          theme: packPlan.theme,
          tier: packPlan.tier,
          addItems,
          disableFiles,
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
        },
      });
      setLocReport(report);
    } catch (error) {
      onToast?.('error', errorText(t, error));
    } finally {
      setLocLoading(false);
    }
  }

  async function applyLocalize() {
    if (!target.valid || !locReport) return;
    try {
      const started = await api('/studio/localize/apply', {
        method: 'POST',
        body: {
          useAi: locUseAi && aiAvailable,
          includeLayer2: locIncludeLayer2,
          includeLayer3: locIncludeLayer3,
          autoEnablePack: locAutoEnable,
          setLangZhCn: locAutoEnable,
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
  const packSelectedTotal = packAddSel.size + packDisableSel.size;

  return (
    <section className="pcl-section pcl-studio" aria-labelledby="pcl-studio-heading">
      <div className="pcl-panelHead">
        <div>
          <p className="pcl-microEyebrow">{t('studio.eyebrow')}</p>
          <h2 className="pcl-panelTitle" id="pcl-studio-heading">{t('studio.title')}</h2>
          <p className="pcl-panelLead">{t('studio.subtitle')}</p>
        </div>
        <Pill tone="success"><Icon name="shield" size={13} />{t('studio.safetyPill')}</Pill>
      </div>

      <div className="pcl-studioNav" role="tablist" aria-label={t('studio.title')}>
        {[
          ['tune', 'studio.sub.tune', 'studio.sub.tuneDesc', 'studio.badge.ready'],
          ['pack', 'studio.sub.pack', 'studio.sub.packDesc', 'studio.badge.ready'],
          ['localize', 'studio.sub.localize', 'studio.sub.localizeDesc', 'studio.badge.ready'],
        ].map(([id, titleKey, descKey, badgeKey]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={subTab === id}
            className={`pcl-studioNavCard ${subTab === id ? 'is-active' : ''}`}
            onClick={() => setSubTab(id)}
          >
            <div className="pcl-studioNavTop">
              <strong>{t(titleKey)}</strong>
              <Pill tone="success">{t(badgeKey)}</Pill>
            </div>
            <small>{t(descKey)}</small>
          </button>
        ))}
      </div>

      {!target.valid ? (
        <div className="pcl-callout pcl-callout--warn"><Icon name="info" size={18} /><span>{t('studio.noTarget')}</span></div>
      ) : null}

      {subTab === 'tune' ? (
        <div className="pcl-studioBody" key="tune">
          <div className="pcl-studioCard">
            <div className="pcl-studioRowHead">
              <div>
                <h3>{t('studio.tune.hwTitle')}</h3>
                <p>{t('studio.tune.hwDesc')}</p>
              </div>
              <button type="button" className="pcl-button pcl-button--outline" onClick={() => void detectHardware()} disabled={probingHw}>
                {probingHw ? <Spinner /> : <Icon name="sliders" size={15} />}
                {probingHw ? t('studio.tune.probing') : t('studio.tune.detectBtn')}
              </button>
            </div>
            {hardware ? (
              <div className="pcl-hwGrid">
                <div className="pcl-hwItem"><span>CPU</span><strong>{hardware.cpuModel} ({hardware.cpuCores}T)</strong></div>
                <div className="pcl-hwItem"><span>RAM</span><strong>{hardware.ramGb} GB</strong></div>
                <div className="pcl-hwItem"><span>GPU</span><strong>{hardware.gpuName || '—'}{hardware.vramGb ? ` · ${hardware.vramGb} GB` : ''}</strong></div>
                <div className="pcl-hwItem"><span>{t('studio.tune.recommendedTier')}</span><strong>{t(`studio.tier.${hardware.recommendedTier}`)}</strong></div>
                <p className="pcl-hwNote">{lang === 'zh' ? hardware.reasonZh : hardware.reasonEn}</p>
              </div>
            ) : null}
          </div>

          <div className="pcl-studioCard">
            <div className="pcl-studioRowHead">
              <div>
                <h3>{t('studio.tune.tierTitle')}</h3>
                <p>{t('studio.tune.tierDesc')}</p>
              </div>
              <TokenBadge t={t} estimate={liveTuneTokenEstimate} />
            </div>

            <div className="pcl-tierGrid">
              {TIERS.map((tierId) => (
                <button
                  key={tierId}
                  type="button"
                  className={`pcl-tierPill ${tuneTier === tierId ? 'is-active' : ''}`}
                  onClick={() => setTuneTier(tierId)}
                >
                  <strong>{t(`studio.tier.${tierId}`)}</strong>
                  <small>{t(`studio.tier.${tierId}.hint`)}</small>
                </button>
              ))}
            </div>

            <div className="pcl-studioControls">
              <label className={`pcl-inlineCheck ${!aiAvailable ? 'is-disabled' : ''}`}>
                <input
                  type="checkbox"
                  checked={tuneUseAi && aiAvailable}
                  disabled={!aiAvailable}
                  onChange={(e) => setTuneUseAi(e.target.checked)}
                />
                <span>{aiAvailable ? t('studio.useAiSummary') : t('studio.aiUnavailable')}</span>
              </label>
              <button
                type="button"
                className="pcl-button pcl-button--ink"
                disabled={!target.valid || tuneLoading || busy}
                onClick={() => void runTunePreview()}
              >
                {tuneLoading ? <Spinner /> : <Icon name="sparkles" size={15} />}
                {tuneLoading ? t('studio.analyzing') : t('studio.tune.previewBtn')}
              </button>
            </div>
          </div>

          {tunePlan ? (
            <div className="pcl-studioCard pcl-studioPlan">
              <div className="pcl-studioRowHead">
                <div>
                  <h3>{t('studio.tune.planTitle')}</h3>
                  <p>{tunePlan.aiSummary || fill(t('studio.tune.planSummary'), { add: tunePlan.addMods.length, disable: tunePlan.disableMods.length, config: tunePlan.configTweaks.length })}</p>
                </div>
                <TokenBadge t={t} estimate={tunePlan.tokenEstimate} />
              </div>

              {!tunePlan.canApply ? (
                <div className="pcl-callout"><Icon name="check" size={16} /><span>{t('studio.tune.alreadyOptimal')}</span></div>
              ) : (
                <>
                  {tunePlan.addMods.length > 0 ? (
                    <div className="pcl-planGroup">
                      <h4>{t('studio.tune.addSection')}</h4>
                      {tunePlan.addMods.map((item) => {
                        const checked = tuneAddSel.has(item.projectId);
                        return (
                          <label className={`pcl-studioItem ${checked ? 'is-selected' : ''}`} key={item.projectId}>
                            <input type="checkbox" checked={checked} onChange={() => toggleSet(setTuneAddSel, item.projectId)} />
                            <div className="pcl-studioItemCopy">
                              <div><strong>{item.title}</strong><Pill tone="success">{item.versionNumber}</Pill></div>
                              <small>{lang === 'zh' ? item.reasonZh : item.reasonEn}</small>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  ) : null}

                  {tunePlan.disableMods.length > 0 ? (
                    <div className="pcl-planGroup">
                      <h4>{t('studio.tune.disableSection')}</h4>
                      {tunePlan.disableMods.map((item) => {
                        const checked = tuneDisableSel.has(item.fileName);
                        return (
                          <label className={`pcl-studioItem ${checked ? 'is-selected' : ''}`} key={item.fileName}>
                            <input type="checkbox" checked={checked} onChange={() => toggleSet(setTuneDisableSel, item.fileName)} />
                            <div className="pcl-studioItemCopy">
                              <div><strong>{item.fileName}</strong><Pill tone="warn">.jar.disabled</Pill></div>
                              <small>{lang === 'zh' ? item.reasonZh : item.reasonEn}</small>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  ) : null}

                  {tunePlan.configTweaks.length > 0 ? (
                    <div className="pcl-planGroup">
                      <h4>{t('studio.tune.configSection')}</h4>
                      {tunePlan.configTweaks.map((item) => {
                        const checked = tuneCfgSel.has(item.key);
                        return (
                          <label className={`pcl-studioItem ${checked ? 'is-selected' : ''}`} key={item.key}>
                            <input type="checkbox" checked={checked} onChange={() => toggleSet(setTuneCfgSel, item.key)} />
                            <div className="pcl-studioItemCopy">
                              <div>
                                <strong>{lang === 'zh' ? item.labelZh : item.labelEn}</strong>
                                <code className="pcl-pathCode">{item.key}: {item.currentValue ?? 'default'} → {item.recommendedValue}</code>
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  ) : null}

                  <div className="pcl-studioFooter">
                    <span>{fill(t('studio.selectedCount'), { n: tuneSelectedTotal })}</span>
                    <button
                      type="button"
                      className="pcl-button pcl-button--ink"
                      disabled={busy || tuneSelectedTotal === 0}
                      onClick={() => void applyTune()}
                    >
                      <Icon name="download" size={15} />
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
        <div className="pcl-studioBody" key="pack">
          <div className="pcl-studioCard">
            <div className="pcl-studioRowHead">
              <div className="pcl-segmented pcl-studioModeSeg">
                <button type="button" className={packMode === 'modify' ? 'is-active' : ''} onClick={() => { setPackMode('modify'); setPackPlan(null); }}>
                  {t('studio.pack.modeModify')}
                </button>
                <button type="button" className={packMode === 'create' ? 'is-active' : ''} onClick={() => { setPackMode('create'); setPackPlan(null); }}>
                  {t('studio.pack.modeCreate')}
                </button>
              </div>
              <TokenBadge t={t} estimate={livePackTokenEstimate} />
            </div>

            {packMode === 'create' ? (
              <>
                <div className="pcl-studioFieldRow">
                  <label className="pcl-fieldLabel">
                    <span>{t('studio.pack.nameLabel')}</span>
                    <input
                      type="text"
                      className="pcl-textInput"
                      value={packName}
                      onChange={(e) => setPackName(e.target.value)}
                      placeholder={`${target.minecraftVersion || '1.21.1'}-${packTheme}`}
                    />
                  </label>
                </div>
                <div className="pcl-themeGrid">
                  {THEME_PRESETS.map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      className={`pcl-tierPill ${packTheme === theme.id ? 'is-active' : ''}`}
                      onClick={() => setPackTheme(theme.id)}
                    >
                      <strong>{t(theme.key)}</strong>
                      <small>{t(`${theme.key}.desc`)}</small>
                    </button>
                  ))}
                </div>
              </>
            ) : null}

            <div className="pcl-studioFieldRow">
              <label className="pcl-fieldLabel">
                <span>{packMode === 'create' ? t('studio.pack.extraPromptLabel') : t('studio.pack.modifyPromptLabel')}</span>
                <input
                  type="text"
                  className="pcl-textInput"
                  value={packPrompt}
                  onChange={(e) => setPackPrompt(e.target.value)}
                  placeholder={packMode === 'create' ? t('studio.pack.extraPromptPlaceholder') : t('studio.pack.modifyPromptPlaceholder')}
                />
              </label>
            </div>

            <div className="pcl-studioControls">
              <label className={`pcl-inlineCheck ${!aiAvailable ? 'is-disabled' : ''}`}>
                <input
                  type="checkbox"
                  checked={packUseAi && aiAvailable}
                  disabled={!aiAvailable}
                  onChange={(e) => setPackUseAi(e.target.checked)}
                />
                <span>{aiAvailable ? t('studio.useAiPlan') : t('studio.aiUnavailable')}</span>
              </label>
              <button
                type="button"
                className="pcl-button pcl-button--ink"
                disabled={!target.valid || packLoading || busy}
                onClick={() => void runPackPreview()}
              >
                {packLoading ? <Spinner /> : <Icon name="sparkles" size={15} />}
                {packLoading ? t('studio.analyzing') : t('studio.pack.previewBtn')}
              </button>
            </div>
          </div>

          {packPlan ? (
            <div className="pcl-studioCard pcl-studioPlan">
              <div className="pcl-studioRowHead">
                <div>
                  <h3>{packPlan.mode === 'create' ? fill(t('studio.pack.createPlanTitle'), { name: packName.trim() || packPlan.packName }) : t('studio.pack.modifyPlanTitle')}</h3>
                  <p>{packPlan.aiSummary || fill(t('studio.pack.planSummary'), { add: packPlan.addItems.length, disable: packPlan.disableItems.length })}</p>
                </div>
                <TokenBadge t={t} estimate={packPlan.tokenEstimate} />
              </div>

              {!packPlan.canApply ? (
                <div className="pcl-callout"><Icon name="info" size={16} /><span>{t('studio.pack.emptyPlan')}</span></div>
              ) : (
                <>
                  {packPlan.addItems.length > 0 ? (
                    <div className="pcl-planGroup">
                      <h4>{t('studio.pack.addSection')}</h4>
                      {packPlan.addItems.map((item) => {
                        const key = `${item.kind}:${item.projectId}`;
                        const checked = packAddSel.has(key);
                        return (
                          <label className={`pcl-studioItem ${checked ? 'is-selected' : ''}`} key={key}>
                            <input type="checkbox" checked={checked} onChange={() => toggleSet(setPackAddSel, key)} />
                            <div className="pcl-studioItemCopy">
                              <div>
                                <strong>{item.title}</strong>
                                <Pill tone="neutral">{item.kind}</Pill>
                                <Pill tone="success">{item.versionNumber}</Pill>
                                {item.fileSize ? <small>{formatBytes(item.fileSize)}</small> : null}
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  ) : null}

                  {packPlan.disableItems.length > 0 ? (
                    <div className="pcl-planGroup">
                      <h4>{t('studio.pack.disableSection')}</h4>
                      {packPlan.disableItems.map((item) => {
                        const checked = packDisableSel.has(item.fileName);
                        return (
                          <label className={`pcl-studioItem ${checked ? 'is-selected' : ''}`} key={item.fileName}>
                            <input type="checkbox" checked={checked} onChange={() => toggleSet(setPackDisableSel, item.fileName)} />
                            <div className="pcl-studioItemCopy">
                              <div><strong>{item.fileName}</strong><Pill tone="warn">.jar.disabled</Pill></div>
                              <small>{lang === 'zh' ? item.reasonZh : item.reasonEn}</small>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  ) : null}

                  <div className="pcl-studioFooter">
                    <span>{fill(t('studio.selectedCount'), { n: packSelectedTotal })}</span>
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
        <div className="pcl-studioBody" key="localize">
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

            {locReport ? (
              <div className="pcl-locReport">
                <div className="pcl-locStats">
                  <div className="pcl-locStat"><span>{t('studio.loc.statMods')}</span><strong>{locReport.scannedMods}</strong></div>
                  <div className="pcl-locStat"><span>{t('studio.loc.statNeedZh')}</span><strong>{locReport.modsWithMissing}</strong></div>
                  <div className="pcl-locStat"><span>{t('studio.loc.statMissingKeys')}</span><strong>{locReport.missingKeys.toLocaleString()}</strong></div>
                  <div className="pcl-locStat"><span>{t('studio.loc.statTokens')}</span><strong>{(locUseAi && aiAvailable ? locReport.tokenEstimate.totalTokens : 0).toLocaleString()}</strong></div>
                </div>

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
                    <span>{fill(t('studio.loc.savingsDetail'), {
                      cache: locReport.optimization.cacheHits,
                      glossary: locReport.optimization.glossaryHits,
                      dedup: locReport.optimization.dedupSaved,
                      unique: locReport.optimization.uniqueToTranslate,
                    })}</span>
                  </div>
                ) : null}

                {locReport.topMods.length > 0 ? (
                  <div className="pcl-locModList">
                    {locReport.topMods.map((mod) => (
                      <div className="pcl-locModRow" key={mod.fileName}>
                        <code>{mod.fileName}</code>
                        <span>
                          {fill(t('studio.loc.modMissingCount'), { missing: mod.missingKeys, total: mod.totalKeys })}
                          {mod.hardcodedCount > 0 ? (' · ' + fill(t('studio.loc.hardcodedCount'), { n: mod.hardcodedCount })) : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="pcl-callout"><Icon name="check" size={16} /><span>{t('studio.loc.allTranslated')}</span></div>
                )}

                {locReport.optimization?.totalCandidates > 0 ? (
                  <div className="pcl-studioApplyBar">
                    <span>{fill(t('studio.loc.readySummary'), { n: locReport.optimization.totalCandidates })}</span>
                    <button
                      type="button"
                      className="pcl-button pcl-button--ink"
                      disabled={busy || !target.valid}
                      onClick={() => void applyLocalize()}
                    >
                      <Icon name="sparkles" size={15} />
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
                      : t('studio.badge.ready')}
                  </Pill>
                </div>
                <p>{t('studio.loc.layer3Desc')}</p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
