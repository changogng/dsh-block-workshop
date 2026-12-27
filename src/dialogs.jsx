import React from 'react';
import { Icon } from './icons.jsx';
import { Modal, Pill, ProjectIcon, Spinner, Switch, ErrorPanel } from './components.jsx';
import { api, channelLabel, formatBytes, formatDate, formatNumber, loaderLabel, proxyImage, safeExternalUrl } from './api.js';
import { errorText, fill } from './i18n.js';

const ISOLATION_OPTIONS = [
  ['auto', 'config.isolationAuto', 'config.isolationAutoDesc'],
  ['isolated', 'config.isolationIsolated', 'config.isolationIsolatedDesc'],
  ['shared', 'config.isolationShared', 'config.isolationSharedDesc'],
];

export function ConfigDialog({ t, settings, installations, sources = [], onClose, onSaved }) {
  const initialPath = settings.gameDir
    || installations.find((item) => item.exists && item.versionCount > 0)?.path
    || installations.find((item) => item.exists)?.path
    || installations[0]?.path
    || '';
  const [path, setPath] = React.useState(initialPath);
  const [inspection, setInspection] = React.useState(null);
  const [inspectedFor, setInspectedFor] = React.useState('');
  const [inspecting, setInspecting] = React.useState(false);
  const [inspectError, setInspectError] = React.useState(null);
  const [foundInstallations, setFoundInstallations] = React.useState(installations);
  const [scanning, setScanning] = React.useState(false);
  const [picking, setPicking] = React.useState(false);
  const [scanMessage, setScanMessage] = React.useState(null);
  const [versionId, setVersionId] = React.useState(settings.versionId ?? '');
  const [isolationMode, setIsolationMode] = React.useState(settings.isolationMode);
  const [autoDependencies, setAutoDependencies] = React.useState(settings.autoDependencies);
  const [allowBetaVersions, setAllowBetaVersions] = React.useState(settings.allowBetaVersions);
  const [curseForgeMode, setCurseForgeMode] = React.useState(settings.curseForgeMode ?? 'auto');
  const [saving, setSaving] = React.useState(false);
  const [saveError, setSaveError] = React.useState(null);
  const titleId = React.useId();

  async function runInspect(rawPath, preferVersion) {
    const value = String(rawPath ?? '').trim();
    if (!value) {
      setInspectError(t('config.pathRequired'));
      return;
    }
    setInspecting(true);
    setInspectError(null);
    try {
      const result = await api('/inspect', { method: 'POST', body: { path: value } });
      setInspection(result);
      setInspectedFor(value);
      if (!result.valid) {
        setVersionId('');
        setInspectError(t('error.GAME_DIR_NOT_FOUND'));
        return;
      }
      if (result.valid && result.versions.length > 0) {
        const canKeep = preferVersion && result.versions.some((version) => version.id === preferVersion);
        setVersionId(canKeep ? preferVersion : result.versions[0].id);
      } else {
        setVersionId('');
      }
    } catch (error) {
      setInspection(null);
      setInspectedFor('');
      setInspectError(errorText(t, error));
    } finally {
      setInspecting(false);
    }
  }

  React.useEffect(() => {
    if (initialPath) void runInspect(initialPath, settings.versionId);
    // The dialog mounts fresh each time it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => setFoundInstallations(installations), [installations]);

  async function pickFolder() {
    setPicking(true);
    setInspectError(null);
    try {
      const result = await api('/choose-directory', { method: 'POST', body: {} });
      if (!result?.path) return;
      if (result.inspection) {
        setFoundInstallations((previous) => (
          previous.some((item) => item.path === result.path)
            ? previous
            : [{ ...result.inspection, versionCount: result.inspection.versions?.length ?? 0 }, ...previous]
        ));
      }
      setPath(result.path);
      await runInspect(result.path, settings.versionId);
    } catch (error) {
      setInspectError(errorText(t, error));
    } finally {
      setPicking(false);
    }
  }

  async function scanDisk() {
    setScanning(true);
    setInspectError(null);
    setScanMessage(null);
    try {
      const result = await api('/scan', { method: 'POST', body: {} });
      const list = result.installations ?? [];
      if (list.length > 0) setFoundInstallations(list);
      setScanMessage(list.length > 0 ? fill(t('config.scanFound'), { count: list.length }) : t('config.scanNone'));
    } catch (error) {
      setInspectError(errorText(t, error));
    } finally {
      setScanning(false);
    }
  }

  const selectedVersion = inspection?.versions?.find((version) => version.id === versionId) ?? null;
  const curseForgeSource = sources.find((source) => source.id === 'curseforge');
  const effectiveIsolation = selectedVersion
    ? (isolationMode === 'auto' ? selectedVersion.isolated : isolationMode === 'isolated')
    : false;
  const dirtyPath = path.trim() !== inspectedFor;
  const canSave = Boolean(inspection?.valid && inspection.versions.length > 0 && selectedVersion && !dirtyPath && !inspecting && !saving);

  async function save() {
    if (!canSave) return;
    setSaving(true);
    setSaveError(null);
    try {
      const next = await api('/config', {
        method: 'POST',
        body: {
          gameDir: path.trim(),
          versionId,
          isolationMode,
          autoDependencies,
          allowBetaVersions,
          curseForgeMode,
        },
      });
      onSaved(next, 'config.saved');
    } catch (error) {
      setSaveError(errorText(t, error));
    } finally {
      setSaving(false);
    }
  }

  async function disconnect() {
    setSaving(true);
    setSaveError(null);
    try {
      const next = await api('/config', { method: 'POST', body: { gameDir: null } });
      onSaved(next, 'config.disconnected');
    } catch (error) {
      setSaveError(errorText(t, error));
      setSaving(false);
    }
  }

  return (
    <Modal titleId={titleId} onClose={onClose} size="lg" closeLabel={t('common.close')} closeDisabled={saving}>
      <div className="pcl-modalBody">
        <header className="pcl-modalHead">
          <p className="pcl-microEyebrow">{t('config.eyebrow')}</p>
          <h2 id={titleId}>{t('config.title')}</h2>
          <p>{t('config.subtitle')}</p>
        </header>
        <div className="pcl-configLayout">
          <div className="pcl-configAside">
            <h3 className="pcl-subLabel">{t('config.discovered')}</h3>
            {foundInstallations.length === 0 ? <p className="pcl-quietText">{t('config.noDiscovered')}</p> : (
              <div className="pcl-discoveredList">
                {foundInstallations.slice(0, 8).map((item) => (
                  <button
                    type="button"
                    key={item.path}
                    className={`pcl-discoveredRow ${path.trim() === item.path ? 'is-active' : ''}`}
                    disabled={!item.exists || inspecting || saving}
                    onClick={() => { setPath(item.path); void runInspect(item.path, settings.versionId); }}
                    title={item.path}
                  >
                    <span className="pcl-discoveredGlyph"><Icon name="folder" size={17} /></span>
                    <span className="pcl-discoveredCopy">
                      <strong>{item.path.split(/[\\/]/).filter(Boolean).slice(-2).join(' / ')}</strong>
                      <small>{item.path}</small>
                    </span>
                    <span className="pcl-discoveredBadge">
                      {item.exists ? fill(t('config.versionCount'), { n: item.versionCount }) : '—'}
                    </span>
                  </button>
                ))}
              </div>
            )}
            <div className="pcl-configTools">
              <button type="button" className="pcl-button pcl-button--outline pcl-button--sm" onClick={() => void pickFolder()} disabled={picking || scanning || saving}>
                {picking ? <Spinner /> : <Icon name="folder" size={15} />}
                {picking ? t('config.picking') : t('config.pickFolder')}
              </button>
              <button type="button" className="pcl-button pcl-button--outline pcl-button--sm" onClick={() => void scanDisk()} disabled={picking || scanning || saving}>
                {scanning ? <Spinner /> : <Icon name="search" size={15} />}
                {scanning ? t('config.scanning') : t('config.scanDisk')}
              </button>
              {scanMessage ? <p className="pcl-inlineHint">{scanMessage}</p> : null}
            </div>
            <p className="pcl-asideHint">{t('config.manualHint')}</p>
          </div>
          <div className="pcl-configMain">
            <label className="pcl-field">
              <span className="pcl-fieldLabel">{t('config.pathLabel')}</span>
              <div className="pcl-inputWithButton">
                <input
                  type="text"
                  value={path}
                  onChange={(event) => setPath(event.target.value)}
                  placeholder={t('config.pathPlaceholder')}
                  spellCheck="false"
                  autoComplete="off"
                />
                <button type="button" className="pcl-button pcl-button--outline" onClick={() => void runInspect(path, versionId || settings.versionId)} disabled={inspecting || saving}>
                  {inspecting ? <Spinner /> : <Icon name="search" size={16} />}
                  {inspecting ? t('config.inspecting') : t('config.inspect')}
                </button>
              </div>
            </label>
            {inspectError ? <p className="pcl-inlineError" role="alert">{inspectError}</p> : null}
            {inspection?.valid && inspection.versions.length === 0 ? (
              <div className="pcl-callout pcl-callout--warn"><Icon name="info" size={17} /><span>{t('config.versionsEmpty')}</span></div>
            ) : null}
            <div className="pcl-field">
              <label className="pcl-fieldLabel" htmlFor="pcl-config-version">{t('config.versionsLabel')}</label>
              <div className="pcl-selectWrap">
                <select
                  id="pcl-config-version"
                  value={versionId}
                  onChange={(event) => setVersionId(event.target.value)}
                  disabled={inspecting || !inspection?.valid || inspection.versions.length === 0}
                >
                  {!inspection?.valid || inspection.versions.length === 0 ? <option value="">{t('config.noVersionBadge')}</option> : null}
                  {(inspection?.versions ?? []).map((version) => (
                    <option key={`${version.dirName}-${version.id}`} value={version.id}>
                      {version.id} · MC {version.minecraftVersion} · {loaderLabel(version.loader)}
                    </option>
                  ))}
                </select>
                <Icon name="chevron" size={16} />
              </div>
              {selectedVersion ? (
                <p className="pcl-fieldHint">
                  {fill(t('config.versionHint'), {
                    mc: selectedVersion.minecraftVersion,
                    loader: loaderLabel(selectedVersion.loader),
                    isolation: effectiveIsolation ? t('target.isolated') : t('target.shared'),
                  })}
                  {' · '}
                  {fill(t('config.writeHint'), { base: effectiveIsolation ? `versions/${selectedVersion.dirName}/` : '.minecraft/' })}
                </p>
              ) : null}
            </div>
            <fieldset className="pcl-fieldset">
              <legend className="pcl-fieldLabel">{t('config.isolationLabel')}</legend>
              <div className="pcl-radioCards">
                {ISOLATION_OPTIONS.map(([value, labelKey, descKey]) => (
                  <label className={`pcl-radioCard ${isolationMode === value ? 'is-active' : ''}`} key={value}>
                    <input type="radio" name="pcl-isolation" value={value} checked={isolationMode === value} onChange={() => setIsolationMode(value)} />
                    <span className="pcl-radioDot" aria-hidden="true" />
                    <span className="pcl-radioCopy">
                      <strong>{t(labelKey)}</strong>
                      <small>{t(descKey)}</small>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="pcl-toggleGroup">
              <h3 className="pcl-fieldLabel">{t('config.togglesLabel')}</h3>
              <Switch t={t} checked={autoDependencies} onChange={setAutoDependencies} label={t('config.autoDeps')} description={t('config.autoDepsDesc')} />
            </div>
            <fieldset className="pcl-fieldset">
              <legend className="pcl-fieldLabel">{t('config.releaseChannelLabel')}</legend>
              <div className="pcl-radioCards pcl-radioCards--two">
                <label className={`pcl-radioCard ${!allowBetaVersions ? 'is-active' : ''}`}>
                  <input type="radio" name="pcl-release-channel" value="stable" checked={!allowBetaVersions} onChange={() => setAllowBetaVersions(false)} />
                  <span className="pcl-radioDot" aria-hidden="true" />
                  <span className="pcl-radioCopy">
                    <strong>{t('config.channelStable')}</strong>
                    <small>{t('config.channelStableDesc')}</small>
                  </span>
                </label>
                <label className={`pcl-radioCard ${allowBetaVersions ? 'is-active' : ''}`}>
                  <input type="radio" name="pcl-release-channel" value="prefer-beta" checked={allowBetaVersions} onChange={() => setAllowBetaVersions(true)} />
                  <span className="pcl-radioDot" aria-hidden="true" />
                  <span className="pcl-radioCopy">
                    <strong>{t('config.channelBeta')}</strong>
                    <small>{t('config.channelBetaDesc')}</small>
                  </span>
                </label>
              </div>
            </fieldset>
            <div className="pcl-field">
              <label className="pcl-fieldLabel" htmlFor="pcl-config-source">{t('config.sourceLabel')}</label>
              <div className="pcl-selectWrap">
                <select
                  id="pcl-config-source"
                  value={curseForgeMode}
                  onChange={(event) => setCurseForgeMode(event.target.value)}
                  disabled={saving}
                >
                  <option value="auto">{t('config.sourceAuto')}</option>
                  <option value="off">{t('config.sourceOff')}</option>
                  <option value="official">{t('config.sourceOfficial')}</option>
                  <option value="mcim">{t('config.sourceMcim')}</option>
                </select>
                <Icon name="chevron" size={16} />
              </div>
              <p className="pcl-fieldHint">{t('config.sourceHint')}</p>
              {curseForgeMode === 'official' ? <p className="pcl-fieldHint">{t('config.sourceOfficialHint')}</p> : null}
              {curseForgeMode === 'mcim' ? <p className="pcl-fieldHint">{t('config.sourceMcimHint')}</p> : null}
              <p className={curseForgeSource?.enabled ? 'pcl-fieldHint' : 'pcl-inlineHint'}>
                {curseForgeSource?.enabled
                  ? fill(t('config.sourceActive'), { via: curseForgeSource.via ? ` · ${curseForgeSource.via}` : '' })
                  : t('config.sourceInactive')}
              </p>
            </div>
            {!canSave && !saving && !inspecting ? (
              <p className="pcl-inlineHint">
                {dirtyPath ? t('config.needInspect') : inspection?.valid && inspection.versions.length === 0 ? t('config.versionsEmpty') : !selectedVersion ? t('config.versionRequired') : t('config.saveDisabled')}
              </p>
            ) : null}
            {saveError ? <p className="pcl-inlineError" role="alert">{saveError}</p> : null}
          </div>
        </div>
      </div>
      <footer className="pcl-modalFooter pcl-modalFooter--split">
        <div>
          {settings.gameDir ? (
            <button type="button" className="pcl-button pcl-button--dangerQuiet" onClick={() => void disconnect()} disabled={saving}>
              {t('config.disconnect')}
            </button>
          ) : null}
        </div>
        <div className="pcl-modalActions">
          <button type="button" className="pcl-button pcl-button--quiet" onClick={onClose} disabled={saving}>{t('common.cancel')}</button>
          <button type="button" className="pcl-button pcl-button--ink" onClick={() => void save()} disabled={!canSave}>
            {saving ? <Spinner /> : <Icon name="check" size={16} />}
            {saving ? t('config.saving') : t('config.save')}
          </button>
        </div>
      </footer>
    </Modal>
  );
}

function GalleryStrip({ urls, t }) {
  const [failed, setFailed] = React.useState(() => new Set());
  const visible = urls.filter((url) => !failed.has(url)).slice(0, 6);
  if (visible.length === 0) return null;
  return (
    <div className={`pcl-gallery pcl-gallery--grid ${visible.length === 1 ? 'is-single' : ''}`}>
      {visible.map((url, index) => {
        const safe = safeExternalUrl(url);
        const image = <img src={proxyImage(url)} alt="" loading="lazy" onError={() => setFailed((previous) => new Set(previous).add(url))} />;
        return safe ? (
          <a key={`${url}-${index}`} className="pcl-galleryItem" href={safe} target="_blank" rel="noreferrer noopener" title={t('detail.openImage')}>
            {image}
            <span className="pcl-galleryZoom" aria-hidden="true"><Icon name="external" size={13} /></span>
          </a>
        ) : <div key={`${url}-${index}`} className="pcl-galleryItem">{image}</div>;
      })}
    </div>
  );
}

function RelatedAddonsView({
  t,
  lang,
  target,
  project,
  related,
  loading,
  error,
  aiAvailable,
  selected,
  onToggle,
  onSelectAll,
  onClear,
  onRefresh,
  onRetry,
  onInstall,
  onOpenAddon,
  installing,
}) {
  const addons = related?.addons ?? [];
  const cachedTime = related?.generatedAt ? formatDate(related.generatedAt, lang) : '';
  const allSelected = addons.length > 0 && selected.size === addons.length;
  const [sortMode, setSortMode] = React.useState('recommended');
  React.useEffect(() => { setSortMode('recommended'); }, [project?.id]);
  const topPicks = addons.filter((item) => item.topPick);
  const restAddons = React.useMemo(() => {
    const rest = addons.filter((item) => !item.topPick);
    if (sortMode === 'updated') {
      return [...rest].sort((a, b) => (
        (a.maintenance?.daysSinceUpdate ?? Number.MAX_SAFE_INTEGER) - (b.maintenance?.daysSinceUpdate ?? Number.MAX_SAFE_INTEGER)
        || ((Number(b.downloads) || 0) - (Number(a.downloads) || 0))
      ));
    }
    if (sortMode === 'downloads') {
      return [...rest].sort((a, b) => ((Number(b.downloads) || 0) - (Number(a.downloads) || 0)));
    }
    return rest;
  }, [related, sortMode]);
  const maintenanceLabel = (addon) => t(`related.maintenance.${addon.maintenance?.labelKey ?? 'unknown'}`);
  const renderAddonCard = (addon, index, featured) => {
    const checked = selected.has(addon.id);
    const maintenanceKey = addon.maintenance?.labelKey ?? 'unknown';
    const days = addon.maintenance?.daysSinceUpdate;
    const maintenanceDetail = days === null || days === undefined
      ? t('related.maintenanceUnknown')
      : fill(t('related.maintenanceDays'), { n: days });
    return (
      <article
        key={addon.id}
        className={`pcl-relatedCard ${featured ? 'is-featured' : ''} ${checked ? 'is-checked' : ''}`}
        style={{ '--pcl-stagger': Math.min(index, 12) }}
      >
        <div className="pcl-relatedCardTop">
          <label className="pcl-relatedCheck">
            <input type="checkbox" checked={checked} onChange={() => onToggle(addon.id)} aria-label={addon.title} disabled={installing} />
            <ProjectIcon title={addon.title} iconUrl={addon.iconUrl} kind="mod" />
          </label>
          <div className="pcl-relatedCardHeading">
            {featured ? (
              <span className="pcl-relatedRankBadge"><Icon name="spark" size={11} />{fill(t('related.topRank'), { rank: addon.rank ?? (index + 1) })}</span>
            ) : null}
            <button type="button" className="pcl-relatedTitle" onClick={() => onOpenAddon?.({ projectId: addon.id, kind: 'mod', seed: { ...addon, projectType: 'mod' } })}>
              {addon.title}
            </button>
            <small>
              {fill(t('detail.by'), { author: addon.author || '—' })}
              <span aria-hidden="true">·</span>
              <Icon name="download" size={11} />{formatNumber(addon.downloads)}
            </small>
          </div>
        </div>
        <div className="pcl-relatedCardBadges">
          <span className={`pcl-relatedMaint is-${maintenanceKey}`} title={maintenanceDetail}><i aria-hidden="true" />{maintenanceLabel(addon)}</span>
          {typeof addon.qualityScore === 'number' ? (
            <span className="pcl-relatedScore" title={t('related.picksHint')}>
              <span className="pcl-relatedScoreBar"><i style={{ width: `${Math.max(0, Math.min(100, addon.qualityScore))}%` }} /></span>
              {fill(t('related.scoreLabel'), { score: addon.qualityScore })}
            </span>
          ) : null}
          {target?.valid ? <Pill tone="success"><Icon name="check" size={12} />{fill(t('related.compatible'), { mc: target.minecraftVersion, loader: loaderLabel(target.loader) })}</Pill> : null}
          {addon.versionNumber ? <Pill tone="neutral">{addon.versionNumber}</Pill> : null}
          <span className="pcl-tag">{addon.sourceLabel}</span>
        </div>
        <div className="pcl-relatedBlock">
          <strong className="pcl-relatedLabel">{t('related.takeaway')}</strong>
          <p>{addon.summaryZh}</p>
        </div>
        {addon.highlightsZh?.length ? (
          <div className="pcl-relatedBlock">
            <strong className="pcl-relatedLabel">{t('related.highlights')}</strong>
            <ul className="pcl-relatedHighlights">
              {addon.highlightsZh.map((line, i) => <li key={i}>{line}</li>)}
            </ul>
          </div>
        ) : null}
        <div className="pcl-relatedBlock">
          <strong className="pcl-relatedLabel">{t('related.compat')}</strong>
          <p>{addon.compatibilityNoteZh}</p>
        </div>
        <div className="pcl-relatedDeps">
          {addon.requires?.length
            ? fill(t('related.deps'), { deps: addon.requires.map((dep) => dep.title).join('、') })
            : t('related.noDeps')}
        </div>
        <span className="pcl-relatedCardIndex" aria-hidden="true">{String(addon.rank ?? (index + 1)).padStart(2, '0')}</span>
      </article>
    );
  };
  return (
    <div className={`pcl-related ${loading ? 'is-loading' : ''}`}>
      <div className="pcl-relatedHero">
        <span className="pcl-relatedGlow" aria-hidden="true" />
        <div className="pcl-relatedHeroMain">
          <ProjectIcon title={project.title} iconUrl={project.iconUrl} kind="mod" size="lg" />
          <div className="pcl-relatedHeroCopy">
            <p className="pcl-relatedEyebrow"><Icon name="spark" size={12} />{t('related.eyebrow')}</p>
            <h3>{fill(t('related.heroTitle'), { title: project.title })}</h3>
            <p>{related?.summaryZh || (loading ? t('related.generatingHint') : t('related.heroDesc'))}</p>
            <div className="pcl-relatedChips">
              {target?.valid ? (
                <span className="pcl-filterChip"><span className="pcl-liveDot is-on" aria-hidden="true" />{target.minecraftVersion} · {loaderLabel(target.loader)}</span>
              ) : null}
              {related?.cached ? (
                <span className="pcl-relatedCacheTag"><Icon name="clock" size={12} />{fill(t('related.cached'), { time: cachedTime })}</span>
              ) : related ? (
                <span className="pcl-relatedCacheTag is-fresh"><Icon name="spark" size={12} />{t('related.fresh')}</span>
              ) : null}
            </div>
          </div>
        </div>
        <button
          type="button"
          className="pcl-button pcl-button--subtle pcl-button--sm pcl-relatedRefresh"
          onClick={onRefresh}
          disabled={loading || installing || !aiAvailable}
          title={!aiAvailable ? t('related.noAi') : t('related.refresh')}
        >
          {loading ? <Spinner /> : <Icon name="refresh" size={14} />}
          {loading ? t('related.refreshing') : t('related.refresh')}
        </button>
      </div>

      {loading && addons.length === 0 ? (
        <div className="pcl-relatedLoading" role="status" aria-live="polite">
          <div className="pcl-relatedSkeletonGrid">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="pcl-relatedSkeleton" style={{ '--pcl-stagger': idx }}>
                <span className="pcl-relatedSkeletonIcon" />
                <span className="pcl-relatedSkeletonLine is-title" />
                <span className="pcl-relatedSkeletonLine" />
                <span className="pcl-relatedSkeletonLine is-short" />
              </div>
            ))}
          </div>
          <p><Spinner />{t('related.generatingHint')}</p>
        </div>
      ) : null}

      {error && addons.length === 0 ? (
        <div className="pcl-relatedError" role="alert">
          <span className="pcl-relatedErrorGlyph"><Icon name="warning" size={18} /></span>
          <div>
            <strong>{t('related.errorTitle')}</strong>
            <p>{!aiAvailable ? t('related.noAi') : error}</p>
          </div>
          <button type="button" className="pcl-button pcl-button--subtle pcl-button--sm" onClick={onRetry}>
            <Icon name="refresh" size={14} />{t('related.retry')}
          </button>
        </div>
      ) : null}

      {related?.refreshError ? (
        <p className="pcl-aiError pcl-relatedStale">{fill(t('related.stale'), { message: related.refreshError })}</p>
      ) : null}

      {related && addons.length === 0 && !loading ? (
        <div className="pcl-relatedEmpty">
          <div>
            <strong>{t('related.emptyTitle')}</strong>
            <p>{t('related.emptyBody')}</p>
          </div>
          <button type="button" className="pcl-button pcl-button--subtle pcl-button--sm" onClick={onRefresh} disabled={!aiAvailable}>
            <Icon name="refresh" size={14} />{t('related.refresh')}
          </button>
        </div>
      ) : null}

      {related && addons.length > 0 ? (
        <>
          <div className="pcl-relatedStats">
            <span><Icon name="check" size={12} />{fill(t('related.statTotal'), { n: addons.length })}</span>
            <span><Icon name="spark" size={12} />{fill(t('related.statPicks'), { n: topPicks.length })}</span>
            {typeof related.stats?.recentlyUpdated === 'number' ? <span><Icon name="activity" size={12} />{fill(t('related.statActive'), { n: related.stats.recentlyUpdated })}</span> : null}
            {typeof related.stats?.totalDownloads === 'number' ? <span><Icon name="download" size={12} />{fill(t('related.statDownloads'), { n: formatNumber(related.stats.totalDownloads) })}</span> : null}
          </div>
          <div className="pcl-relatedToolbar">
            <span>{fill(t('related.selected'), { n: selected.size })} / {addons.length}</span>
            <div className="pcl-relatedToolbarActions">
              <button type="button" className="pcl-textButton" onClick={onSelectAll} disabled={allSelected || installing}>{t('related.selectAll')}</button>
              <button type="button" className="pcl-textButton" onClick={onClear} disabled={selected.size === 0 || installing}>{t('related.clear')}</button>
            </div>
          </div>
          {topPicks.length > 0 ? (
            <section className="pcl-picksSection" aria-label={t('related.picksTitle')}>
              <div className="pcl-relatedSectionHead">
                <div>
                  <h4><Icon name="spark" size={15} />{t('related.picksTitle')}</h4>
                  <p>{t('related.picksHint')}</p>
                </div>
                <span className="pcl-relatedSectionCount">{topPicks.length}</span>
              </div>
              <div className="pcl-relatedGrid pcl-relatedGrid--picks" role="group" aria-label={fill(t('related.gridLabel'), { count: topPicks.length })}>
                {topPicks.map((addon, index) => renderAddonCard(addon, index, true))}
              </div>
            </section>
          ) : null}
          {restAddons.length > 0 ? (
            <section className="pcl-restSection" aria-label={t('related.restTitle')}>
              <div className="pcl-relatedSectionHead">
                <div>
                  <h4>{t('related.restTitle')}</h4>
                  <p>{fill(t('related.restHint'), { n: restAddons.length })}</p>
                </div>
                <div className="pcl-relatedSort" role="group" aria-label={t('related.sortLabel')}>
                  {['recommended', 'updated', 'downloads'].map((mode) => (
                    <button key={mode} type="button" className={sortMode === mode ? 'is-active' : ''} aria-pressed={sortMode === mode} onClick={() => setSortMode(mode)}>
                      {t(`related.sort.${mode}`)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="pcl-relatedGrid" role="group" aria-label={fill(t('related.gridLabel'), { count: restAddons.length })}>
                {restAddons.map((addon, index) => renderAddonCard(addon, index, false))}
              </div>
            </section>
          ) : null}
          {related.excludedMismatches?.length ? (
            <details className="pcl-relatedExcluded">
              <summary>{fill(t('related.excludedCount'), { n: related.excludedMismatches.length })}</summary>
              <ul>
                {related.excludedMismatches.map((item) => (
                  <li key={item.id}><strong>{item.title}</strong><span>{item.reasonZh}</span></li>
                ))}
              </ul>
            </details>
          ) : null}
          <p className="pcl-relatedNote"><Icon name="shield" size={13} />{t('related.installNote')}</p>
        </>
      ) : null}
    </div>
  );
}

export function DetailDialog({ t, lang, target, projectId, kind, seed, installedEntry = null, aiAvailable = false, onClose, onPlan, onJobStarted, onOpenAddon }) {
  const [detail, setDetail] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [selectedVersionId, setSelectedVersionId] = React.useState(null);
  const [versionLimit, setVersionLimit] = React.useState(6);
  const [versionQuery, setVersionQuery] = React.useState('');
  const [versionCompatibleOnly, setVersionCompatibleOnly] = React.useState(false);
  const [planning, setPlanning] = React.useState(false);
  const [planError, setPlanError] = React.useState(null);
  const [withRecommendations, setWithRecommendations] = React.useState(true);
  const [translation, setTranslation] = React.useState(null);
  const [translationBusy, setTranslationBusy] = React.useState(false);
  const [translationError, setTranslationError] = React.useState(null);
  const [aboutExpanded, setAboutExpanded] = React.useState(false);
  const [detailTab, setDetailTab] = React.useState('overview');
  const [related, setRelated] = React.useState(null);
  const [relatedLoading, setRelatedLoading] = React.useState(false);
  const [relatedError, setRelatedError] = React.useState(null);
  const [relatedSelected, setRelatedSelected] = React.useState(() => new Set());
  const [relatedInstalling, setRelatedInstalling] = React.useState(false);
  const relatedEpoch = React.useRef(0);
  const relatedAbortRef = React.useRef(null);
  const relatedLoadedKey = React.useRef(null);
  const translationEpoch = React.useRef(0);
  const detailAbortRef = React.useRef(null);
  const titleId = React.useId();
  const versionGroup = React.useId();

  const load = React.useCallback(async () => {
    detailAbortRef.current?.abort();
    const controller = new AbortController();
    detailAbortRef.current = controller;
    const requestEpoch = ++translationEpoch.current;
    setLoading(true);
    setError(null);
    try {
      const result = await api('/project', { method: 'POST', body: { projectId }, signal: controller.signal });
      if (controller.signal.aborted || requestEpoch !== translationEpoch.current) return;
      setDetail(result);
      setVersionLimit(6);
      setVersionQuery('');
      setVersionCompatibleOnly(false);
      setSelectedVersionId(result.target.valid ? result.suggestedVersionId : null);
      setPlanError(null);
      setTranslation(null);
      setTranslationError(null);
      setDetailTab('overview');
      setAboutExpanded(false);
      setRelated(null);
      setRelatedError(null);
      setRelatedSelected(new Set());
      setRelatedLoading(false);
      relatedLoadedKey.current = null;
      relatedEpoch.current += 1;
      relatedAbortRef.current?.abort();
      if (lang === 'zh' && aiAvailable) {
        setTranslationBusy(true);
        api('/translate', { method: 'POST', body: { projectId }, signal: controller.signal })
          .then((translated) => {
            if (controller.signal.aborted || requestEpoch !== translationEpoch.current) return;
            if (translated?.translated) setTranslation(translated);
          })
          .catch((cause) => {
            if (cause?.name === 'AbortError' || controller.signal.aborted) return;
            if (requestEpoch === translationEpoch.current) setTranslationError(cause?.message || String(cause));
          })
          .finally(() => {
            if (!controller.signal.aborted && requestEpoch === translationEpoch.current) setTranslationBusy(false);
          });
      } else {
        setTranslationBusy(false);
      }
    } catch (cause) {
      if (cause?.name === 'AbortError' || controller.signal.aborted || requestEpoch !== translationEpoch.current) return;
      setError(errorText(t, cause));
    } finally {
      if (!controller.signal.aborted && requestEpoch === translationEpoch.current) setLoading(false);
    }
  }, [projectId, lang, aiAvailable]);

  React.useEffect(() => {
    void load();
    return () => detailAbortRef.current?.abort();
  }, [load]);

  const loadRelated = React.useCallback(async ({ refresh = false, force = false } = {}) => {
    if (!detail?.project || detail.kind !== 'mod') return;
    const key = `${detail.project.id}|${target?.gameDir ?? ''}|${target?.versionId ?? ''}|${lang}`;
    if (!force && !refresh && relatedLoadedKey.current === key) return;
    relatedAbortRef.current?.abort();
    const controller = new AbortController();
    relatedAbortRef.current = controller;
    const epoch = ++relatedEpoch.current;
    setRelatedLoading(true);
    setRelatedError(null);
    try {
      const result = await api('/addons/related', {
        method: 'POST',
        body: { projectId: detail.project.id, refresh },
        signal: controller.signal,
      });
      if (controller.signal.aborted || epoch !== relatedEpoch.current) return;
      setRelated(result);
      setRelatedSelected(new Set());
      relatedLoadedKey.current = key;
    } catch (cause) {
      if (cause?.name === 'AbortError' || controller.signal.aborted || epoch !== relatedEpoch.current) return;
      setRelatedError(errorText(t, cause));
    } finally {
      if (epoch === relatedEpoch.current) setRelatedLoading(false);
    }
  }, [detail?.project?.id, detail?.kind, target?.gameDir, target?.versionId, lang]);

  React.useEffect(() => {
    if (detail?.kind !== 'mod' || !detail?.project) return undefined;
    void loadRelated();
    return () => {
      relatedAbortRef.current?.abort();
      relatedAbortRef.current = null;
    };
  }, [detail?.kind, detail?.project?.id, target?.gameDir, target?.versionId, lang, loadRelated]);

  function toggleRelated(id) {
    setRelatedSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function installRelated() {
    if (!related?.searchId || relatedSelected.size === 0 || relatedInstalling) return;
    setRelatedInstalling(true);
    setRelatedError(null);
    try {
      const started = await api('/addons/install', {
        method: 'POST',
        body: { searchId: related.searchId, projectIds: [...relatedSelected] },
      });
      if (onJobStarted) onJobStarted(started);
      else onClose?.();
    } catch (cause) {
      setRelatedError(errorText(t, cause));
    } finally {
      setRelatedInstalling(false);
    }
  }

  async function planSelected() {
    if (!detail || !selectedVersionId) return;
    setPlanning(true);
    setPlanError(null);
    try {
      const plan = await api('/plan', {
        method: 'POST',
        body: {
          projectId: detail.project.id,
          kind: detail.kind,
          versionId: selectedVersionId,
          withRecommendations: detail.kind === 'mod' ? withRecommendations : false,
        },
      });
      onPlan(plan);
    } catch (cause) {
      setPlanError(errorText(t, cause));
    } finally {
      setPlanning(false);
    }
  }

  const project = detail?.project;
  const versions = detail?.versions ?? [];
  const normalizedVersionQuery = versionQuery.trim().toLowerCase();
  const visibleVersions = versions.filter((version) => {
    if (versionCompatibleOnly && detail?.target?.valid && !version.compatible) return false;
    if (!normalizedVersionQuery) return true;
    const haystack = [
      version.versionNumber ?? '',
      version.name ?? '',
      ...(version.gameVersions ?? []),
      ...(version.loaders ?? []),
      version.versionType ?? '',
    ].join(' ').toLowerCase();
    return haystack.includes(normalizedVersionQuery);
  });
  const selectedVersion = versions.find((version) => version.id === selectedVersionId) ?? null;
  const canInstall = Boolean(detail?.target?.valid && selectedVersion && (selectedVersion.compatible || (detail.kind === 'modpack' && selectedVersion.adaptable)));
  const translatedActive = Boolean(translation?.translated);
  const shownDescription = translatedActive && translation.descriptionZh ? translation.descriptionZh : project?.description ?? '';
  const shownBody = translatedActive && translation.bodyZh ? translation.bodyZh : project?.body ?? '';
  const aboutText = shownBody || shownDescription;
  const aboutClampable = aboutText.length > 300 || aboutText.split('\n').length > 7;
  const encodedTitle = encodeURIComponent(project?.title ?? '');
  const wikiSearchLinks = project?.title ? [
    { key: 'mcmod', label: t('detail.mcmodWiki'), url: `https://search.mcmod.cn/s?key=${encodedTitle}`, mark: 'MC' },
    { key: 'minecraft-wiki', label: t('detail.minecraftWiki'), url: `https://minecraft.wiki/w/Special:Search?search=${encodedTitle}`, mark: 'EN' },
    { key: 'zh-minecraft-wiki', label: t('detail.minecraftWikiZh'), url: `https://zh.minecraft.wiki/w/Special:Search?search=${encodedTitle}`, mark: '中' },
  ] : [];
  const sourceLinks = project ? [
    { key: 'webpage', label: fill(t('detail.openOn'), { source: project.sourceLabel || 'Modrinth' }), url: safeExternalUrl(project.webpageUrl), primary: true },
    { key: 'source', label: t('detail.sourceCode'), url: safeExternalUrl(project.sourceUrl) },
    { key: 'issues', label: t('detail.issues'), url: safeExternalUrl(project.issuesUrl) },
    { key: 'wiki', label: t('detail.modWiki'), url: safeExternalUrl(project.wikiUrl) },
  ].filter((item) => item.url) : [];

  return (
    <Modal titleId={titleId} onClose={onClose} size={detail?.kind === 'mod' ? 'xl' : 'lg'} closeLabel={t('common.close')} closeDisabled={planning}>
      {loading ? (
        <div className="pcl-modalLoading" role="status">
          <h2 id={titleId} className="pcl-srOnly">{seed?.title ?? t('detail.eyebrow')}</h2>
          <Spinner label={t('common.loading')} />
          <p>{t('common.loading')}</p>
        </div>
      ) : error || !detail ? (
        <div className="pcl-modalLoading">
          <h2 id={titleId} className="pcl-srOnly">{seed?.title ?? t('detail.eyebrow')}</h2>
          <ErrorPanel title={t('search.errorTitle')} message={error} retryLabel={t('common.retry')} onRetry={() => void load()} />
          <button type="button" className="pcl-button pcl-button--quiet" onClick={onClose}>{t('common.close')}</button>
        </div>
      ) : (
        <>
          <div className="pcl-modalBody">
            <header className="pcl-detailHead">
              <p className="pcl-microEyebrow">{t('detail.eyebrow')}</p>
              <div className="pcl-detailTitleRow">
                <ProjectIcon title={project.title} iconUrl={project.iconUrl} kind={detail.kind} size="lg" />
                <div>
                  <h2 id={titleId}>{project.title}</h2>
                  <p className="pcl-detailByline">
                    {seed?.author ? fill(t('detail.by'), { author: seed.author }) : project.slug}
                    <span className="pcl-dotSeparator" aria-hidden="true">·</span>
                    {t(`kind.${detail.kind}`)}
                  </p>
                </div>
              </div>
              <p className="pcl-detailDesc">{shownDescription}</p>
              {lang === 'zh' && (translationBusy || translatedActive) ? (
                <p className={`pcl-aiTranslated ${translationBusy ? 'is-busy' : ''}`}>
                  <Icon name="spark" size={12} />
                  {translationBusy ? t('detail.translating') : fill(t('detail.aiTranslatedNote'), { source: project.sourceLabel })}
                </p>
              ) : null}
              {lang === 'zh' && translationError ? (
                <p className="pcl-aiTranslated is-error">{fill(t('detail.translateError'), { message: translationError })}</p>
              ) : null}
              <div className="pcl-detailBadges">
                {installedEntry ? (
                  <Pill tone="success">
                    <Icon name="check" size={12} />
                    {fill(t('detail.installedAs'), { version: installedEntry.versionNumber ?? installedEntry.versionName ?? '—' })}
                  </Pill>
                ) : null}
                {project.categories.slice(0, 6).map((category) => <span className="pcl-tag" key={category}>{category}</span>)}
                <span className="pcl-detailStat"><Icon name="download" size={14} />{formatNumber(project.downloads)}</span>
                <span className="pcl-detailStat"><Icon name="spark" size={14} />{formatNumber(project.followers)}</span>
              </div>
            </header>
            <div className="pcl-detailTabBar">
              <div
                className="pcl-detailTabs"
                role="tablist"
                aria-label={t('detail.tabsLabel')}
                onKeyDown={(event) => {
                  if (detail.kind !== 'mod' || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
                  event.preventDefault();
                  const next = event.key === 'ArrowLeft' || event.key === 'Home' ? 'overview' : 'addons';
                  setDetailTab(next);
                  event.currentTarget.querySelector(`[data-detail-tab="${next}"]`)?.focus();
                }}
              >
                <button
                  type="button"
                  role="tab"
                  data-detail-tab="overview"
                  id="pcl-detail-tab-overview"
                  aria-selected={detailTab === 'overview'}
                  aria-controls="pcl-detail-panel-overview"
                  tabIndex={detailTab === 'overview' ? 0 : -1}
                  className={`pcl-detailTab ${detailTab === 'overview' ? 'is-active' : ''}`}
                  onClick={() => setDetailTab('overview')}
                >
                  <Icon name="cube" size={15} /><span>{t('detail.tabOverview')}</span>
                </button>
                {detail.kind === 'mod' ? (
                  <button
                    type="button"
                    role="tab"
                    data-detail-tab="addons"
                    id="pcl-detail-tab-addons"
                    aria-selected={detailTab === 'addons'}
                    aria-controls="pcl-detail-panel-addons"
                    tabIndex={detailTab === 'addons' ? 0 : -1}
                    className={`pcl-detailTab pcl-detailTab--addons ${detailTab === 'addons' ? 'is-active' : ''}`}
                    onClick={() => setDetailTab('addons')}
                  >
                    <span className="pcl-detailTabSpark"><Icon name="spark" size={15} /></span>
                    <span>{t('detail.tabAddons')}</span>
                    {relatedLoading && !related ? <span className="pcl-detailTabLoading" aria-hidden="true" /> : related?.addons?.length ? <span className="pcl-detailTabCount">{related.addons.length}</span> : null}
                  </button>
                ) : null}
              </div>
              <span className="pcl-detailTabHint">{detail.kind === 'mod' ? t('detail.tabsHint') : ''}</span>
            </div>
            {detailTab === 'overview' ? (
              <div className="pcl-detailTabPanel" key="overview" id="pcl-detail-panel-overview" role="tabpanel" aria-labelledby="pcl-detail-tab-overview">
            {project.gallery?.length ? <GalleryStrip urls={project.gallery} t={t} /> : null}
            {aboutText ? (
              <section className="pcl-detailAbout">
                <div className="pcl-detailAboutHead">
                  <h3 className="pcl-subLabel">{t('detail.about')}</h3>
                  {translatedActive ? <span className="pcl-translatedTag"><Icon name="spark" size={12} />{t('detail.aiTranslated')}</span> : null}
                </div>
                <p className={aboutExpanded ? 'is-expanded' : ''}>{aboutText}</p>
                {aboutClampable ? (
                  <button type="button" className="pcl-textButton pcl-aboutToggle" onClick={() => setAboutExpanded((value) => !value)}>
                    {aboutExpanded ? t('detail.aboutCollapse') : t('detail.aboutExpand')}
                    <Icon name="chevron" size={13} />
                  </button>
                ) : null}
                {!project.body ? <p className="pcl-aboutNote"><Icon name="info" size={13} />{t('detail.summaryOnly')}</p> : null}
              </section>
            ) : null}
            {(sourceLinks.length > 0 || wikiSearchLinks.length > 0) ? (
              <section className="pcl-detailRefs" aria-label={t('detail.linksLabel')}>
                <div className="pcl-detailRefsHead">
                  <h3 className="pcl-subLabel"><Icon name="external" size={14} />{t('detail.linksLabel')}</h3>
                  <span>{t('detail.linksHint')}</span>
                </div>
                {sourceLinks.length > 0 ? (
                  <div className="pcl-detailRefRow">
                    {sourceLinks.map((item) => (
                      <a key={item.key} className={`pcl-detailRefChip ${item.primary ? 'is-primary' : ''}`} href={item.url} target="_blank" rel="noreferrer noopener">
                        <Icon name="external" size={13} />{item.label}
                      </a>
                    ))}
                  </div>
                ) : null}
                {wikiSearchLinks.length > 0 ? (
                  <div className="pcl-detailRefRow pcl-detailWikiRow">
                    <span className="pcl-detailWikiLabel">{t('detail.wikisLabel')}</span>
                    {wikiSearchLinks.map((item) => (
                      <a
                        key={item.key}
                        className="pcl-detailRefChip pcl-detailRefChip--wiki"
                        href={item.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        title={fill(t('detail.wikiSearchHint'), { title: project.title })}
                      >
                        <span className="pcl-detailWikiMark" aria-hidden="true">{item.mark}</span>{item.label}
                      </a>
                    ))}
                  </div>
                ) : null}
              </section>
            ) : null}
            <section className="pcl-versionSection">
              <div className="pcl-versionHead">
                <div className="pcl-versionHeadTitle">
                  <h3 className="pcl-subLabel">{t('detail.versions')}</h3>
                  {versions.length > 0 ? (
                    <span className="pcl-versionCount">{fill(t('detail.versionCount'), { shown: visibleVersions.length, total: versions.length })}</span>
                  ) : null}
                </div>
                <div className="pcl-versionHeadActions">
                  {detail.target.valid ? (
                    <span className="pcl-filterChip"><span className="pcl-liveDot is-on" aria-hidden="true" />{detail.target.minecraftVersion} · {loaderLabel(detail.target.loader)}</span>
                  ) : null}
                  {versions.length > 0 && detail.target.valid ? (
                    <button
                      type="button"
                      className={`pcl-versionToggle ${versionCompatibleOnly ? 'is-active' : ''}`}
                      aria-pressed={versionCompatibleOnly}
                      onClick={() => {
                        setVersionCompatibleOnly((value) => !value);
                        setVersionLimit(6);
                      }}
                    >
                      <Icon name="shield" size={12} />
                      {fill(t('detail.compatibleOnly'), { n: detail.compatibleCount ?? versions.filter((version) => version.compatible).length })}
                    </button>
                  ) : null}
                </div>
              </div>
              {versions.length > 0 ? (
                <div className="pcl-versionSearch">
                  <Icon name="search" size={14} />
                  <input
                    type="search"
                    value={versionQuery}
                    placeholder={t('detail.versionSearchPlaceholder')}
                    aria-label={t('detail.versionSearchPlaceholder')}
                    onChange={(event) => {
                      setVersionQuery(event.target.value);
                      setVersionLimit(6);
                    }}
                  />
                  {versionQuery ? (
                    <button
                      type="button"
                      className="pcl-versionSearchClear"
                      aria-label={t('detail.clearVersionSearch')}
                      onClick={() => {
                        setVersionQuery('');
                        setVersionLimit(6);
                      }}
                    >
                      <Icon name="close" size={12} />
                    </button>
                  ) : null}
                </div>
              ) : null}
              {versions.length === 0 ? (
                <div className="pcl-callout pcl-callout--warn"><Icon name="info" size={17} /><span>{t('detail.noVersions')}</span></div>
              ) : visibleVersions.length === 0 ? (
                <div className="pcl-versionEmpty" role="status">
                  <Icon name="search" size={16} />
                  <span>{t('detail.noMatchingVersions')}</span>
                  <button
                    type="button"
                    className="pcl-textButton"
                    onClick={() => {
                      setVersionQuery('');
                      setVersionCompatibleOnly(false);
                      setVersionLimit(6);
                    }}
                  >
                    {t('detail.resetVersionFilter')}
                  </button>
                </div>
              ) : (
                <div className="pcl-versionList" role="radiogroup" aria-labelledby={`${versionGroup}-label`}>
                  <span id={`${versionGroup}-label`} className="pcl-srOnly">{t('detail.versions')}</span>
                  {visibleVersions.slice(0, versionLimit).map((version, index) => {
                    const disabled = Boolean(detail.target.valid && !version.compatible && !(detail.kind === 'modpack' && version.adaptable));
                    const checked = selectedVersionId === version.id;
                    const isSuggested = version.id === detail.suggestedVersionId;
                    const isInstalled = installedEntry?.versionId === version.id;
                    const primaryFile = version.files.find((file) => file.primary) ?? version.files[0];
                    return (
                      <label className={`pcl-versionRow ${checked ? 'is-selected' : ''} ${disabled ? 'is-disabled' : ''}`} key={version.id} style={{ '--pcl-vindex': Math.min(index, 10) }}>
                        <input
                          type="radio"
                          name={`pcl-version-${versionGroup}`}
                          value={version.id}
                          checked={checked}
                          disabled={disabled}
                          onChange={() => setSelectedVersionId(version.id)}
                        />
                        <span className="pcl-radioDot" aria-hidden="true" />
                        <span className="pcl-versionMain">
                          <span className="pcl-versionTitleLine">
                            <strong>{version.versionNumber ?? version.name}</strong>
                            <Pill tone={version.versionType === 'release' ? 'success' : 'warn'}>{channelLabel(t, version.versionType)}</Pill>
                            {detail.target.valid && version.compatible ? <Pill tone="neutral">{t('detail.compatible')}</Pill> : null}
                            {detail.kind === 'modpack' && version.adaptable && !version.compatible ? (
                              <Pill tone="warn" className="pcl-versionBadge"><Icon name="spark" size={10} />{fill(t('detail.adaptableVersion'), { version: version.adaptableInstance?.versionId ?? '' })}</Pill>
                            ) : null}
                            {isSuggested ? <Pill tone="ai" className="pcl-versionBadge"><Icon name="spark" size={10} />{t('detail.recommendedVersion')}</Pill> : null}
                            {isInstalled ? <Pill tone="success" className="pcl-versionBadge"><Icon name="check" size={10} />{t('detail.installedVersion')}</Pill> : null}
                          </span>
                          <span className="pcl-versionMeta">
                            {version.gameVersions.slice(0, 3).join(', ')}{version.gameVersions.length > 3 ? ` +${version.gameVersions.length - 3}` : ''}
                            <span>·</span>
                            {version.loaders.map(loaderLabel).join(', ')}
                            {version.datePublished ? <><span>·</span>{formatDate(version.datePublished, lang)}</> : null}
                          </span>
                        </span>
                        <span className="pcl-versionSide">
                          {primaryFile ? <span className="pcl-versionSize">{formatBytes(primaryFile.size)}</span> : null}
                          <span className="pcl-versionCheckMark" aria-hidden="true"><Icon name="check" size={11} /></span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
              {visibleVersions.length > versionLimit ? (
                <button type="button" className="pcl-textButton" onClick={() => setVersionLimit((limit) => limit + 12)}>
                  {fill(t('detail.showMoreVersions'), { n: visibleVersions.length - versionLimit })}
                </button>
              ) : null}
              {detail.kind === 'modpack' && selectedVersion?.adaptable && !selectedVersion.compatible ? (
                <div className="pcl-versionAdaptNote" role="note">
                  <Icon name="info" size={14} />
                  <span>{fill(t('detail.adaptableVersionHint'), { version: selectedVersion.adaptableInstance?.versionId ?? '' })}</span>
                </div>
              ) : null}
            </section>
            {detail.kind === 'mod' ? (
              <label className="pcl-recommendToggle">
                <input
                  type="checkbox"
                  checked={withRecommendations}
                  onChange={(event) => setWithRecommendations(event.target.checked)}
                  disabled={planning}
                />
                <span className="pcl-checkBox" aria-hidden="true"><Icon name="check" size={13} /></span>
                <span className="pcl-recommendCopy">
                  <strong>{t('detail.recommendTitle')}</strong>
                  <small>{aiAvailable ? t('detail.recommendDesc') : t('detail.recommendDescLocal')}</small>
                </span>
              </label>
            ) : null}
              </div>
            ) : (
              <div className="pcl-detailTabPanel pcl-detailTabPanel--addons" key="addons" id="pcl-detail-panel-addons" role="tabpanel" aria-labelledby="pcl-detail-tab-addons">
                <RelatedAddonsView
                  t={t}
                  lang={lang}
                  target={target}
                  project={project}
                  related={related}
                  loading={relatedLoading}
                  error={relatedError}
                  aiAvailable={aiAvailable}
                  selected={relatedSelected}
                  onToggle={toggleRelated}
                  onSelectAll={() => setRelatedSelected(new Set((related?.addons ?? []).map((item) => item.id)))}
                  onClear={() => setRelatedSelected(new Set())}
                  onRefresh={() => void loadRelated({ refresh: true, force: true })}
                  onRetry={() => void loadRelated({ force: true })}
                  onInstall={() => void installRelated()}
                  onOpenAddon={onOpenAddon}
                  installing={relatedInstalling}
                />
              </div>
            )}
          </div>
          {planError && detailTab === 'overview' ? (
            <div className="pcl-modalErrorBar" role="alert">
              <Icon name="warning" size={15} /><span>{planError}</span>
            </div>
          ) : null}
          <footer className="pcl-modalFooter pcl-modalFooter--split">
            {safeExternalUrl(project.webpageUrl) ? (
              <a className="pcl-textLink" href={safeExternalUrl(project.webpageUrl)} target="_blank" rel="noreferrer noopener">
                <Icon name="external" size={14} />{t('detail.openSourcePage')}
              </a>
            ) : <span />}
            <div className="pcl-modalActions">
              <button type="button" className="pcl-button pcl-button--quiet" onClick={onClose}>{t('common.cancel')}</button>
              {detailTab === 'overview' ? (
              <button type="button" className="pcl-button pcl-button--ink" onClick={() => void planSelected()} disabled={!canInstall || planning}>
                {planning ? <Spinner /> : <Icon name="download" size={16} />}
                {planning
                  ? t('detail.planning')
                  : installedEntry && selectedVersionId === installedEntry.versionId
                    ? t('detail.reinstall')
                    : detail.kind === 'mod' && withRecommendations
                      ? t('detail.planWithRecs')
                      : t('detail.installSelected')}
              </button>
              ) : (
                <button type="button" className="pcl-button pcl-button--ink" onClick={() => void installRelated()} disabled={relatedSelected.size === 0 || relatedInstalling || relatedLoading || !related?.searchId}>
                  {relatedInstalling ? <Spinner /> : <Icon name="download" size={16} />}
                  {relatedInstalling ? t('related.installing') : fill(t('related.install'), { n: relatedSelected.size })}
                </button>
              )}
            </div>
          </footer>
          {detailTab === 'overview' && !canInstall && !planning ? <p className="pcl-modalFootnote">{t('detail.requiresTarget')}</p> : null}
        </>
      )}
    </Modal>
  );
}

export function PlanDialog({ t, lang = 'zh', plan, onClose, onConfirm, submitting }) {
  const titleId = React.useId();
  const nodeCount = plan.downloadCount ?? plan.nodes.length;
  const packNode = plan.isPack ? plan.nodes[0] : null;
  const dependencyCount = plan.nodes.filter((node) => node.role === 'dependency').length;
  const optionalCount = plan.nodes.filter((node) => node.role === 'optional').length;
  const recommendedCount = plan.nodes.filter((node) => node.role === 'recommended').length;
  const nodeTitles = new Map(plan.nodes.map((node) => [node.projectId, node.projectTitle]));
  const recommendations = plan.recommendations ?? null;
  return (
    <Modal titleId={titleId} onClose={onClose} size="lg" closeLabel={t('plan.close')} closeDisabled={submitting}>
      <div className="pcl-modalBody">
        <header className="pcl-modalHead">
          <p className="pcl-microEyebrow">{t('plan.eyebrow')}</p>
          <h2 id={titleId}>{t('plan.title')}</h2>
          <p>{t('plan.subtitle')}</p>
        </header>
        <div className="pcl-planSummary">
          <div className="pcl-planProject">
            <ProjectIcon title={plan.project.title} iconUrl={plan.project.iconUrl} kind={plan.kind} size="md" />
            <div>
              <strong>{plan.project.title}</strong>
              <span>{plan.version.versionNumber ?? plan.version.name}</span>
            </div>
          </div>
          <div className="pcl-planNumbers">
            <strong>{fill(t('plan.summary'), { count: nodeCount, size: formatBytes(plan.totalBytes) })}</strong>
            <span>{fill(t('plan.target'), { mc: plan.target.minecraftVersion, loader: loaderLabel(plan.target.loader) })}</span>
          </div>
        </div>
        {packNode ? (
          <div className="pcl-callout pcl-callout--pack">
            <span className="pcl-calloutGlyph"><Icon name="archive" size={19} /></span>
            <div>
              <strong>{t('plan.packTitle')}</strong>
              <p>{fill(t('plan.packBody'), { packId: packNode.packId, source: packNode.packProfileFrom })}</p>
              {plan.packFileCount > 0 ? (
                <p>{fill(t('plan.packFiles'), { count: plan.packFileCount, size: formatBytes(plan.packTotalBytes ?? 0) })}</p>
              ) : null}
              <p>{t('plan.packKeep')}</p>
            </div>
          </div>
        ) : null}
        {!plan.isPack ? (
          <div className="pcl-planRelations" aria-label={t('plan.relationsLabel')}>
            <div className="pcl-relationRoot">
              <span>{t('plan.relationRoot')}</span>
              <strong>{plan.project.title}</strong>
            </div>
            <span className="pcl-relationArrow" aria-hidden="true"><Icon name="arrow" size={15} /></span>
            <div className="pcl-relationChips">
              <span className="pcl-relationChip is-required">{t('plan.dependency')} <b>{dependencyCount}</b></span>
              <span className="pcl-relationChip is-optional">{t('plan.role.optional')} <b>{optionalCount}</b></span>
              <span className="pcl-relationChip is-ai">{t('plan.role.recommended')} <b>{recommendedCount}</b></span>
            </div>
          </div>
        ) : null}
        {recommendations ? (
          <div className={`pcl-aiCallout is-${recommendations.aiMode ?? 'off'}`}>
            <span className="pcl-aiCalloutGlyph"><Icon name="spark" size={16} /></span>
            <div>
              <strong>{t('plan.aiTitle')}</strong>
              <p>{fill(t('plan.aiSummary'), { optional: recommendations.optionalCount ?? optionalCount, recommended: recommendations.pickedCount ?? recommendedCount })}</p>
              <small>{recommendations.aiMode === 'llm' ? t('plan.aiLlm') : (recommendations.aiError || recommendations.aiUnavailable) ? t('plan.aiOffline') : t('plan.aiEmpty')}</small>
              {recommendations.aiError ? <p className="pcl-aiError">{fill(t('ai.fallback'), { message: recommendations.aiError })}</p> : null}
              {recommendations.exclusions?.length > 0 ? (
                <details className="pcl-aiDetails">
                  <summary>{fill(t('plan.excludedTitle'), { n: recommendations.exclusions.length })}</summary>
                  <ul>
                    {recommendations.exclusions.map((item) => (
                      <li key={item.id}>
                        <strong>{item.title}</strong>
                        <span>{lang === 'zh' ? item.reasonZh : item.reasonEn}</span>
                        {(item.evidenceUrls ?? []).map((url) => {
                          const safeUrl = safeExternalUrl(url);
                          if (!safeUrl) return null;
                          let host = safeUrl;
                          try { host = new URL(safeUrl).hostname; } catch { /* Keep the safe URL as the link label. */ }
                          return <a key={safeUrl} href={safeUrl} target="_blank" rel="noreferrer noopener">{host || t('plan.evidenceLink')}</a>;
                        })}
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
              {recommendations.webEvidence?.length > 0 ? (
                <details className="pcl-aiDetails">
                  <summary>{fill(t('plan.webEvidenceTitle'), { n: recommendations.webEvidence.length })}</summary>
                  <ul>
                    {recommendations.webEvidence.map((item, index) => (
                      <li key={`${item.url}-${index}`}>
                        {safeExternalUrl(item.url) ? (
                          <a href={safeExternalUrl(item.url)} target="_blank" rel="noreferrer noopener">{item.title || item.url}</a>
                        ) : <span>{item.title || item.url}</span>}
                        {item.snippet ? <span>{item.snippet}</span> : null}
                      </li>
                    ))}
                  </ul>
                  <p className="pcl-aiNote">{t('plan.webEvidenceNote')}</p>
                </details>
              ) : null}
            </div>
          </div>
        ) : null}
        <div className="pcl-planNodes">
          {plan.nodes.map((node, index) => {
            const role = node.role ?? 'root';
            const roleLabel = role === 'root' ? t('plan.primary') : role === 'dependency' ? t('plan.dependency') : t(`plan.role.${role}`);
            const roleTone = role === 'root' ? 'success' : role === 'recommended' ? 'ai' : 'neutral';
            const parentTitle = node.dependencyFor ? nodeTitles.get(node.dependencyFor) : null;
            const reason = lang === 'zh' ? (node.reasonZh || node.reasonEn) : (node.reasonEn || node.reasonZh);
            return (
              <article className={`pcl-planNode pcl-kind-${node.kind} ${role === 'recommended' ? 'is-ai' : ''}`} key={`${node.versionId}-${node.relativePath}`}>
                <span className="pcl-planIndex">{String(index + 1).padStart(2, '0')}</span>
                <div className="pcl-planNodeMain">
                  <div className="pcl-planTitleLine">
                    <Pill tone={roleTone}>{roleLabel}</Pill>
                    <strong>{node.projectTitle}</strong>
                    <span className="pcl-planVersion">{node.versionNumber ?? node.versionName}</span>
                  </div>
                  <code className="pcl-pathCode">{node.relativePath}</code>
                  <div className="pcl-planNodeMeta">
                    <span>{node.fileName}</span>
                    {node.fileSize ? <span>{formatBytes(node.fileSize)}</span> : null}
                    {role === 'dependency' && parentTitle ? <span>{fill(t('plan.requiredFor'), { title: parentTitle })}</span> : null}
                    {node.replacesInstalled ? <Pill tone="neutral">{t('plan.fileReplaces')}</Pill> : null}
                  </div>
                  {reason ? (
                    <p className={`pcl-planReason ${role === 'recommended' ? 'is-ai' : ''}`}>
                      <Icon name={role === 'recommended' ? 'spark' : 'info'} size={13} />{reason}
                    </p>
                  ) : null}
                  {node.conflict ? <p className="pcl-planWarn"><Icon name="warning" size={14} />{t('plan.conflict')}</p> : null}
                </div>
              </article>
            );
          })}
        </div>
        {plan.skipped?.length > 0 ? (
          <div className="pcl-planSkipped">
            <h3 className="pcl-subLabel">{t('plan.skippedHeading')}</h3>
            <ul>
              {plan.skipped.map((item) => <li key={`${item.projectId}-${item.reason}`}>{fill(t('plan.skip'), { name: item.title ?? item.projectId })}</li>)}
            </ul>
          </div>
        ) : null}
        {plan.warnings?.length > 0 ? (
          <ul className="pcl-warningList pcl-warningList--tight">
            {plan.warnings.map((warning, index) => {
              const key = `warning.${warning.code}`;
              const translated = t(key);
              return <li key={index}><Icon name="warning" size={15} />{translated !== key ? translated : warning.message}</li>;
            })}
          </ul>
        ) : null}
        <div className="pcl-planNotes">
          <p><Icon name="shield" size={15} />{t('plan.note')}</p>
          <p><Icon name="info" size={15} />{t('plan.installHint')}</p>
        </div>
      </div>
      <footer className="pcl-modalFooter">
        <div className="pcl-modalActions pcl-modalActions--right">
          <button type="button" className="pcl-button pcl-button--quiet" onClick={onClose} disabled={submitting}>{t('plan.cancel')}</button>
          <button type="button" className="pcl-button pcl-button--ink" onClick={() => onConfirm(plan)} disabled={submitting}>
            {submitting ? <Spinner /> : <Icon name="download" size={16} />}
            {submitting ? t('plan.submitting') : t('plan.confirm')}
          </button>
        </div>
      </footer>
    </Modal>
  );
}

export function ConfirmDialog({ t, title, body, confirmLabel, onCancel, onConfirm, busy = false, tone = 'danger', lines = [] }) {
  const titleId = React.useId();
  return (
    <Modal titleId={titleId} onClose={onCancel} size="sm" closeLabel={t('common.close')} closeDisabled={busy}>
      <div className="pcl-modalBody pcl-confirmBody">
        <span className={`pcl-confirmGlyph pcl-confirmGlyph--${tone}`} aria-hidden="true"><Icon name={tone === 'danger' ? 'warning' : 'download'} size={22} /></span>
        <h2 id={titleId}>{title}</h2>
        <p>{body}</p>
        {lines.length > 0 ? (
          <ul className="pcl-confirmList">
            {lines.map((line, index) => <li key={index}>{line}</li>)}
          </ul>
        ) : null}
      </div>
      <footer className="pcl-modalFooter">
        <div className="pcl-modalActions pcl-modalActions--right">
          <button type="button" className="pcl-button pcl-button--quiet" onClick={onCancel} disabled={busy}>{t('common.cancel')}</button>
          <button type="button" className={`pcl-button ${tone === 'danger' ? 'pcl-button--danger' : 'pcl-button--ink'}`} onClick={onConfirm} disabled={busy}>
            {busy ? <Spinner /> : null}{confirmLabel}
          </button>
        </div>
      </footer>
    </Modal>
  );
}

function githubBindingFingerprint(binding) {
  return JSON.stringify({
    owner: String(binding?.owner ?? '').trim(),
    repo: String(binding?.repo ?? '').trim(),
    assetGlob: String(binding?.assetGlob ?? '*.jar').trim() || '*.jar',
    versionPrefix: String(binding?.versionPrefix ?? '').trim(),
    includePrerelease: Boolean(binding?.includePrerelease),
  });
}

export function GitHubBindingDialog({ t, entry, onClose, onSaved, autoAiMatch = false }) {
  const existing = entry?.externalSource ?? null;
  const [owner, setOwner] = React.useState(existing?.owner ?? '');
  const [repo, setRepo] = React.useState(existing?.repo ?? '');
  const [assetGlob, setAssetGlob] = React.useState(existing?.assetGlob ?? '*.jar');
  const [versionPrefix, setVersionPrefix] = React.useState(existing?.versionPrefix ?? '');
  const [includePrerelease, setIncludePrerelease] = React.useState(Boolean(existing?.includePrerelease));
  const [previewing, setPreviewing] = React.useState(false);
  const [bindingBusy, setBindingBusy] = React.useState(false);
  const [unbinding, setUnbinding] = React.useState(false);
  const [aiMatching, setAiMatching] = React.useState(false);
  const [aiMatch, setAiMatch] = React.useState(null);
  const [preview, setPreview] = React.useState(null);
  const [previewFingerprint, setPreviewFingerprint] = React.useState('');
  const [error, setError] = React.useState(null);
  const mountedRef = React.useRef(true);
  React.useEffect(() => () => { mountedRef.current = false; }, []);
  const titleId = React.useId();

  const currentFingerprint = githubBindingFingerprint({
    owner: owner.trim(),
    repo: repo.trim(),
    assetGlob: assetGlob.trim() || '*.jar',
    versionPrefix: versionPrefix.trim(),
    includePrerelease: Boolean(includePrerelease),
  });
  const previewIsFresh = Boolean(preview && previewFingerprint === currentFingerprint);
  const canConfirm = Boolean(
    previewIsFresh
    && preview.candidates?.length > 0
    && (preview.ambiguous?.length ?? 0) === 0
    && !previewing
    && !bindingBusy
    && !unbinding
    && !aiMatching
  );

  function buildPayload() {
    return {
      entryId: entry.id,
      binding: {
        owner: owner.trim(),
        repo: repo.trim(),
        assetGlob: assetGlob.trim() || '*.jar',
        versionPrefix: versionPrefix.trim(),
        includePrerelease: Boolean(includePrerelease),
      },
    };
  }

  async function runPreview(event) {
    event?.preventDefault?.();
    if (previewing || bindingBusy || unbinding || aiMatching || !owner.trim() || !repo.trim()) return;
    const requestedFingerprint = currentFingerprint;
    setError(null);
    setAiMatch(null);
    setPreviewing(true);
    try {
      const result = await api('/github/preview', { method: 'POST', body: buildPayload() });
      if (!mountedRef.current) return;
      setPreview(result);
      setPreviewFingerprint(requestedFingerprint);
    } catch (err) {
      if (!mountedRef.current) return;
      setPreview(null);
      setPreviewFingerprint('');
      setError(errorText(t, err));
    } finally {
      if (mountedRef.current) setPreviewing(false);
    }
  }

  async function runAiMatch() {
    if (aiMatching || busy) return;
    setError(null);
    setAiMatch(null);
    setAiMatching(true);
    try {
      const result = await api('/github/ai-match', { method: 'POST', body: { entryId: entry.id } });
      if (!mountedRef.current) return;
      const binding = result.binding ?? {};
      setOwner(binding.owner ?? '');
      setRepo(binding.repo ?? '');
      setAssetGlob(binding.assetGlob ?? '*.jar');
      setVersionPrefix(binding.versionPrefix ?? '');
      setIncludePrerelease(Boolean(binding.includePrerelease));
      setPreview(result);
      setPreviewFingerprint(githubBindingFingerprint(binding));
      setAiMatch(result);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(errorText(t, err));
    } finally {
      if (mountedRef.current) setAiMatching(false);
    }
  }

  const autoAiMatchDone = React.useRef(false);
  React.useEffect(() => {
    if (!autoAiMatch || autoAiMatchDone.current) return;
    autoAiMatchDone.current = true;
    void runAiMatch();
  // Runs once per dialog open when the AI-match shortcut was used.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoAiMatch]);

  async function confirmBind() {
    if (!canConfirm) return;
    setError(null);
    setBindingBusy(true);
    try {
      const result = await api('/github/bind', { method: 'POST', body: buildPayload() });
      if (!mountedRef.current) return;
      onSaved?.('bound', result);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(errorText(t, err));
    } finally {
      if (mountedRef.current) setBindingBusy(false);
    }
  }

  async function runUnbind() {
    if (!existing || busy) return;
    setError(null);
    setUnbinding(true);
    try {
      const result = await api('/github/unbind', { method: 'POST', body: { entryId: entry.id } });
      if (!mountedRef.current) return;
      onSaved?.('unbound', result);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(errorText(t, err));
    } finally {
      if (mountedRef.current) setUnbinding(false);
    }
  }

  function renderIntegrityPill(integrity) {
    const status = integrity?.integrityStatus ?? 'unverified-upstream-hash';
    if (status === 'github-digest') {
      return <Pill tone="success">{fill(t('github.hashDigest'), { algo: String(integrity.algorithm || 'sha256').toUpperCase() })}</Pill>;
    }
    if (status === 'sidecar-sha256' || status === 'sidecar-sha1') {
      return <Pill tone="neutral">{fill(t('github.hashSidecar'), { algo: String(integrity.algorithm || 'sha256').toUpperCase() })}</Pill>;
    }
    return <Pill tone="warn">{t('github.hashUnverified')}</Pill>;
  }

  const busy = previewing || bindingBusy || unbinding || aiMatching;

  return (
    <Modal titleId={titleId} onClose={onClose} size="md" closeLabel={t('common.close')} closeDisabled={busy}>
      <div className="pcl-modalBody">
        <header className="pcl-modalHead">
          <p className="pcl-microEyebrow">{t('github.eyebrow')}</p>
          <h2 id={titleId}>{t('github.title')}</h2>
          <p>{entry?.title} · {t('github.subtitle')}</p>
        </header>
        <form className="pcl-githubForm" onSubmit={runPreview}>
          <div className="pcl-githubPreviewRow">
            <button type="button" className="pcl-button pcl-button--outline" onClick={() => void runAiMatch()} disabled={busy}>
              {aiMatching ? <Spinner /> : <Icon name="spark" size={15} />}
              {aiMatching ? t('github.aiMatching') : t('github.aiMatch')}
            </button>
            <span className="pcl-inlineHint">
              {aiMatching ? t('github.aiMatchingHint') : t('github.aiMatchHint')}
            </span>
          </div>
          {aiMatch && previewIsFresh ? (
            <p className="pcl-inlineHint" role="status">
              {fill(t('github.aiMatched'), {
                confidence: t(`github.aiConfidence.${aiMatch.confidence ?? 'low'}`),
                reason: aiMatch.reason ?? '',
              })}
            </p>
          ) : null}
          <div className="pcl-githubGrid">
            <label className="pcl-field">
              <span className="pcl-fieldLabel">{t('github.ownerLabel')}</span>
              <input
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder={t('github.ownerPlaceholder')}
                spellCheck="false"
                autoComplete="off"
                disabled={busy}
              />
            </label>
            <label className="pcl-field">
              <span className="pcl-fieldLabel">{t('github.repoLabel')}</span>
              <input
                type="text"
                value={repo}
                onChange={(e) => setRepo(e.target.value)}
                placeholder={t('github.repoPlaceholder')}
                spellCheck="false"
                autoComplete="off"
                disabled={busy}
              />
            </label>
          </div>
          <div className="pcl-githubGrid">
            <label className="pcl-field">
              <span className="pcl-fieldLabel">{t('github.globLabel')}</span>
              <input
                type="text"
                value={assetGlob}
                onChange={(e) => setAssetGlob(e.target.value)}
                placeholder={t('github.globPlaceholder')}
                spellCheck="false"
                autoComplete="off"
                disabled={busy}
              />
            </label>
            <label className="pcl-field">
              <span className="pcl-fieldLabel">{t('github.prefixLabel')}</span>
              <input
                type="text"
                value={versionPrefix}
                onChange={(e) => setVersionPrefix(e.target.value)}
                placeholder={t('github.prefixPlaceholder')}
                spellCheck="false"
                autoComplete="off"
                disabled={busy}
              />
            </label>
          </div>
          <Switch
            checked={includePrerelease}
            onChange={setIncludePrerelease}
            label={t('github.prereleaseLabel')}
            desc={t('github.prereleaseDesc')}
            disabled={busy}
          />
          <div className="pcl-githubPreviewRow">
            <button type="submit" className="pcl-button pcl-button--outline" disabled={busy || !owner.trim() || !repo.trim()}>
              {previewing ? <Spinner /> : <Icon name="search" size={15} />}
              {previewing ? t('github.previewing') : t('github.preview')}
            </button>
            {!previewIsFresh ? <span className="pcl-inlineHint">{t('github.previewRequired')}</span> : null}
          </div>
        </form>

        {error ? <p className="pcl-inlineError" role="alert">{error}</p> : null}

        {previewIsFresh ? (
          <div className="pcl-githubPreviewBox">
            {preview.currentModIds?.length > 0 ? (
              <p className="pcl-githubModIds">{fill(t('github.currentModIds'), { ids: preview.currentModIds.join(', ') })}</p>
            ) : null}
            {preview.ambiguous?.length > 0 ? (
              <div className="pcl-callout pcl-callout--warn" role="alert">
                <Icon name="warning" size={16} />
                <div>
                  <strong>{fill(t('github.ambiguousTitle'), { count: preview.ambiguous.length })}</strong>
                  <p>{t('github.ambiguousHint')}</p>
                  <ul className="pcl-githubAmbiguousList">
                    {preview.ambiguous.slice(0, 5).map((item) => (
                      <li key={item.tag}>
                        <code>{item.tag}</code>: {(item.matchedAssets ?? []).join(', ')}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}
            <div className="pcl-githubCandidatesHead">
              <strong>{fill(t('github.candidatesTitle'), { count: preview.candidates?.length ?? 0 })}</strong>
            </div>
            {(preview.candidates?.length ?? 0) === 0 ? (
              <p className="pcl-quietText">{t('github.noCandidates')}</p>
            ) : (
              <ul className="pcl-githubCandidates">
                {preview.candidates.slice(0, 6).map((cand) => (
                  <li key={cand.releaseId}>
                    <div className="pcl-githubCandTop">
                      <strong>{cand.versionNumber}</strong>
                      <code>{cand.fileName}</code>
                    </div>
                    <div className="pcl-githubCandBadges">
                      {cand.prerelease ? <Pill tone="warn">{t('github.prereleaseBadge')}</Pill> : null}
                      {renderIntegrityPill(cand.integrity)}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
      </div>
      <footer className="pcl-modalFooter">
        {existing ? (
          <button type="button" className="pcl-button pcl-button--dangerQuiet" onClick={() => void runUnbind()} disabled={busy}>
            {unbinding ? <Spinner /> : <Icon name="trash" size={15} />}
            {unbinding ? t('github.unbinding') : t('github.unbind')}
          </button>
        ) : <span />}
        <div className="pcl-modalActions">
          <button type="button" className="pcl-button pcl-button--quiet" onClick={onClose} disabled={busy}>{t('common.cancel')}</button>
          <button type="button" className="pcl-button pcl-button--ink" onClick={() => void confirmBind()} disabled={!canConfirm}>
            {bindingBusy ? <Spinner /> : <Icon name="check" size={15} />}
            {bindingBusy ? t('github.binding') : t('github.confirmBind')}
          </button>
        </div>
      </footer>
      <p className="pcl-modalFootnote">{t('github.noticeNoInstall')}</p>
    </Modal>
  );
}

export function SourceMatchDialog({ t, lang, result, onClose, onApply, applying = false }) {
  const matchedResults = (result?.results ?? []).filter((item) => item.matched);
  const [selected, setSelected] = React.useState(() => new Set(matchedResults.map((item) => item.entryId)));
  const titleId = React.useId();
  if (!result) return null;
  const toggle = (entryId) => setSelected((previous) => {
    const next = new Set(previous);
    if (next.has(entryId)) next.delete(entryId); else next.add(entryId);
    return next;
  });
  const applySelected = () => {
    const matches = matchedResults.filter((item) => selected.has(item.entryId)).map((item) => ({ entryId: item.entryId, proposal: item.proposal }));
    onApply?.(matches);
  };
  return (
    <Modal titleId={titleId} onClose={onClose} size="lg" closeLabel={t('common.close')} closeDisabled={applying}>
      <div className="pcl-modalBody pcl-sourceMatchBody">
        <header className="pcl-modalHead">
          <p className="pcl-microEyebrow">AI SOURCE MATCH</p>
          <h2 id={titleId}>{t('sourceMatch.title')}</h2>
          <p>{fill(t('sourceMatch.subtitle'), { n: result.candidateTotal ?? 0, matched: result.matchedCount ?? matchedResults.length })}</p>
        </header>
        {result.remaining > 0 ? (
          <div className="pcl-callout pcl-callout--warn"><Icon name="info" size={16} /><span>{fill(t('sourceMatch.remaining'), { n: result.remaining })}</span></div>
        ) : null}
        {matchedResults.length > 0 ? (
          <div className="pcl-sourceMatchToolbar">
            <span>{fill(t('sourceMatch.selected'), { n: selected.size })} / {matchedResults.length}</span>
            <div>
              <button type="button" className="pcl-textButton" onClick={() => setSelected(new Set(matchedResults.map((item) => item.entryId)))} disabled={applying}>{t('sourceMatch.selectAll')}</button>
              <button type="button" className="pcl-textButton" onClick={() => setSelected(new Set())} disabled={applying || selected.size === 0}>{t('sourceMatch.clear')}</button>
            </div>
          </div>
        ) : null}
        <div className="pcl-sourceMatchList">
          {(result.results ?? []).map((item) => {
            const matched = Boolean(item.matched && item.proposal);
            const checked = matched && selected.has(item.entryId);
            return (
              <article key={item.entryId} className={`pcl-sourceMatchRow ${matched ? 'is-matched' : 'is-unmatched'} ${checked ? 'is-checked' : ''}`}>
                <label className="pcl-sourceMatchCheck">
                  <input type="checkbox" checked={checked} disabled={!matched || applying} onChange={() => toggle(item.entryId)} aria-label={item.title} />
                </label>
                <div className="pcl-sourceMatchMain">
                  <div className="pcl-sourceMatchTitle">
                    <strong>{item.title}</strong>
                    {matched ? (
                      <Pill tone={item.proposal.type === 'github' ? 'success' : 'ai'}>{t(`sourceMatch.type.${item.proposal.type}`)}</Pill>
                    ) : (
                      <Pill tone="warn">{t('sourceMatch.unmatched')}</Pill>
                    )}
                  </div>
                  <code>{item.fileName}</code>
                  {matched ? (
                    <>
                      <p>
                        {item.proposal.type === 'github'
                          ? fill(t('sourceMatch.note.github'), { repo: `${item.proposal.owner}/${item.proposal.repo}`, glob: item.proposal.binding?.assetGlob ?? '*.jar' })
                          : fill(t('sourceMatch.note.catalog'), { source: item.proposal.source === 'curseforge' ? 'CurseForge' : 'Modrinth', project: item.proposal.title ?? item.proposal.projectSlug ?? item.proposal.projectId })}
                      </p>
                      <small>
                        {fill(t('sourceMatch.confidence'), { level: t(`sourceMatch.confidence.${item.proposal.confidence ?? 'low'}`) })}
                        {item.proposal.reasonZh ? ` · ${item.proposal.reasonZh}` : ''}
                      </small>
                    </>
                  ) : (
                    <p>{item.reasonZh ?? t('sourceMatch.unmatchedReason')}</p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        <p className="pcl-aiNote">{t('sourceMatch.safety')}</p>
      </div>
      <footer className="pcl-modalFooter">
        <div className="pcl-modalActions pcl-modalActions--right">
          <button type="button" className="pcl-button pcl-button--quiet" onClick={onClose} disabled={applying}>{t('sourceMatch.cancel')}</button>
          <button type="button" className="pcl-button pcl-button--ink" onClick={applySelected} disabled={applying || selected.size === 0}>
            {applying ? <Spinner /> : <Icon name="spark" size={15} />}
            {applying ? t('sourceMatch.applying') : fill(t('sourceMatch.apply'), { n: selected.size })}
          </button>
        </div>
      </footer>
    </Modal>
  );
}
