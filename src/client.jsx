import React from 'react';
import cssText from './client.css';
import { NS, zh, en, fill, errorText } from './i18n.js';
import { api, formatBytes, loaderLabel } from './api.js';
import { BrandMark, BlockScene, Icon } from './icons.jsx';
import { Spinner, Pill, Toast, handleTabArrowKeys } from './components.jsx';
import { DiscoverView, DownloadsView, InstalledView, UpdatesView } from './panels.jsx';
import { StudioView } from './studio.jsx';
import { ConfigDialog, DetailDialog, PlanDialog, ConfirmDialog, GitHubBindingDialog, SourceMatchDialog } from './dialogs.jsx';

const STYLE_ID = 'dsh-pclbox-style';
const EMPTY_SEARCH = {
  loading: false,
  error: null,
  hits: [],
  total: 0,
  offset: 0,
  limit: 18,
  hasMore: false,
  queryPlan: null,
  normalizedQuery: '',
  sourcesUsed: [],
  sourceErrors: [],
};

function JobDock({ job, t, onDismiss, onCopyPath }) {
  if (!job) return null;
  const running = job.status === 'queued' || job.status === 'running';
  const isError = job.status === 'error';
  const failed = job.result?.failures?.length ?? 0;
  const deferred = job.result?.deferred?.length ?? 0;
  const fallbackItems = Array.isArray(job.result?.updated) ? job.result.updated.filter((u) => u?.usedFallback) : [];
  const limitReached = Boolean(job.result?.solverStats?.limitReached);
  const isPartial = job.status === 'done' && (failed > 0 || deferred > 0 || limitReached);
  const toneClass = running ? 'is-running' : isError ? 'is-error' : isPartial ? 'is-warning' : 'is-done';
  const progress = job.progress ?? {};
  const total = Number(progress.total) || 0;
  const current = Number(progress.current) || 0;
  const totalBytes = Number(progress.totalBytes) || 0;
  const bytes = Number(progress.bytes) || 0;
  const phaseKey = progress.phaseKey ?? (job.status === 'done' ? 'done' : isError ? 'error' : 'queued');
  const phase = t(`job.phase.${phaseKey}`);
  const typeLabel = t(`job.type.${job.type}`);
  const byBytes = phaseKey === 'downloading' && totalBytes > 0;
  const rawPercent = byBytes ? (bytes / totalBytes) * 100 : total > 0 ? (current / total) * 100 : null;
  const percent = job.status === 'done' ? 100 : rawPercent === null ? null : Math.max(0, Math.min(100, Math.round(rawPercent)));
  const item = progress.item ?? null;
  const activeItems = Array.isArray(progress.activeItems) ? progress.activeItems.filter(Boolean) : [];
  const itemText = activeItems.length > 1
    ? fill(t('job.parallel'), { count: activeItems.length, items: activeItems.slice(0, 2).join('、') })
    : item ? fill(t('job.item'), { item }) : '';
  const backupDir = job.result?.backupDir ?? progress.backupDir ?? null;
  const fallbackPreview = fallbackItems.slice(0, 3).map((u) => u.title).filter(Boolean).join('、');
  const fallbackLabel = fallbackItems.length > 0
    ? fill(t('job.fallbackLabel'), {
      items: fallbackItems.length > 3 ? fill(t('job.fallbackMore'), { items: fallbackPreview, count: fallbackItems.length }) : fallbackPreview,
    })
    : '';
  const bottomText = isError
    ? errorText(t, job.error)
      : deferred > 0
      ? `${fill(t('job.updateDeferred'), { updated: job.result?.updated?.length ?? 0, deferred })}${fallbackLabel ? ` · ${fallbackLabel}` : ''}`
      : failed > 0
      ? `${fill(t('updates.done'), { updated: job.result?.updated?.length ?? 0, failed })}${fallbackLabel ? ` · ${fallbackLabel}` : ''}`
      : fallbackLabel
      ? fallbackLabel
      : item ? fill(t('job.item'), { item }) : phase;
  return (
    <section className={`pcl-jobDock ${toneClass}`} role="status" aria-live="polite" aria-label={t('job.running')}>
      <div className="pcl-jobTop">
        <span className="pcl-jobGlyph" aria-hidden="true"><Icon name={isError || isPartial ? 'warning' : job.status === 'done' ? 'check' : 'download'} size={17} /></span>
        <div className="pcl-jobCopy">
          <strong>{typeLabel}</strong>
          <span>{phase}{itemText ? ` · ${itemText}` : ''}</span>
        </div>
        {running ? <Spinner /> : (
          <button type="button" className="pcl-iconButton" onClick={() => onDismiss(job.id)} aria-label={t('job.dismiss')}>
            <Icon name="close" size={15} />
          </button>
        )}
      </div>
      <div
        className={`pcl-progress ${percent === null && running ? 'is-indeterminate' : ''} ${isError ? 'is-error' : isPartial ? 'is-warning' : ''}`}
        role="progressbar"
        aria-label={phase}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent ?? undefined}
      >
        <span style={percent === null ? undefined : { width: `${percent}%` }} />
      </div>
      <div className="pcl-jobBottom">
        <span>{bottomText}</span>
        {total > 0 || totalBytes > 0 ? (
          <span>
            {[total > 0 ? `${Math.min(current, total)}/${total}` : null, totalBytes > 0 ? `${formatBytes(bytes)} / ${formatBytes(totalBytes)}` : (bytes > 0 ? formatBytes(bytes) : null)].filter(Boolean).join(' · ')}
          </span>
        ) : null}
      </div>
      {!running && backupDir ? (
        <div className="pcl-jobBackup">
          <span>{t('job.backupPath')}</span>
          <code title={backupDir}>{backupDir}</code>
          <button type="button" className="pcl-jobCopyBtn" onClick={() => onCopyPath?.(backupDir)}>{t('job.copyPath')}</button>
        </div>
      ) : null}
    </section>
  );
}

function TopLine({ t, refreshing, onRefresh, onConfig }) {
  return (
    <header className="pcl-topline">
      <div className="pcl-brand">
        <BrandMark size={21} />
        <span className="pcl-brandName">BLOCK WORKSHOP</span>
        <span className="pcl-vol">VOL. 01</span>
      </div>
      <div className="pcl-topActions">
        <button type="button" className="pcl-topLink" onClick={onRefresh} disabled={refreshing}>
          <Icon name="refresh" size={15} className={refreshing ? 'pcl-spin' : ''} />
          <span>{t('top.refresh')}</span>
        </button>
        <button type="button" className="pcl-button pcl-button--outline pcl-button--sm" onClick={onConfig}>
          <Icon name="sliders" size={15} />{t('top.settings')}
        </button>
      </div>
    </header>
  );
}

function TargetCard({ t, target, onConfig }) {
  const valid = target.valid;
  const invalidTitle = target.configured ? t('target.invalidTitle') : t('target.noneTitle');
  const invalidBody = target.error === 'NO_VERSIONS' ? t('onboarding.connectedDirectory') : t('target.noneBody');
  return (
    <aside className={`pcl-targetCard ${valid ? 'is-valid' : 'is-empty'}`} aria-label={t('target.eyebrow')}>
      <div className="pcl-targetTop">
        <span className="pcl-microEyebrow">{t('target.eyebrow')}</span>
        {valid ? <Pill tone="success"><span className="pcl-liveDot is-on" aria-hidden="true" />{t('target.validPill')}</Pill> : null}
      </div>
      {valid ? (
        <>
          <div className="pcl-targetMain">
            <div className="pcl-targetCopy">
              <span className="pcl-targetKicker">MINECRAFT</span>
              <div className="pcl-targetVersion">{target.minecraftVersion}</div>
              <div className="pcl-targetLoader">
                <span>{loaderLabel(target.loader)}</span>
                <span className="pcl-dotSeparator" aria-hidden="true">·</span>
                <span>{target.isolated ? t('target.isolated') : t('target.shared')}</span>
              </div>
            </div>
            <BlockScene />
          </div>
          <dl className="pcl-targetFacts">
            <div>
              <dt>{t('target.pathLabel')}</dt>
              <dd title={target.installRoot}>{target.installRoot}</dd>
            </div>
            <div>
              <dt>{t('target.mcLabel')}</dt>
              <dd title={target.versionId}>{target.versionId}</dd>
            </div>
          </dl>
          <button type="button" className="pcl-button pcl-button--outline pcl-targetButton" onClick={onConfig}>
            <Icon name="sliders" size={15} />{t('target.switch')}
          </button>
        </>
      ) : (
        <>
          <div className="pcl-targetMain pcl-targetMain--empty">
            <div className="pcl-targetCopy">
              <h2 className="pcl-targetEmptyTitle">{invalidTitle}</h2>
              <p className="pcl-targetEmptyBody">{invalidBody}</p>
            </div>
            <BlockScene />
          </div>
          <button type="button" className="pcl-button pcl-button--ink pcl-targetButton" onClick={onConfig}>
            <Icon name="folder" size={15} />{t('target.configure')}
          </button>
        </>
      )}
    </aside>
  );
}

function CompactTargetBar({ t, target, onConfig }) {
  return (
    <div className="pcl-compactBar">
      <div className="pcl-compactTarget">
        <span className={`pcl-liveDot ${target.valid ? 'is-on' : ''}`} aria-hidden="true" />
        <span className="pcl-compactTargetCopy">
          <strong>
            {target.valid
              ? `Minecraft ${target.minecraftVersion} · ${loaderLabel(target.loader)} · ${target.isolated ? t('target.isolated') : t('target.shared')}`
              : target.configured ? t('target.invalidTitle') : t('target.noneTitle')}
          </strong>
          <small title={target.installRoot ?? ''}>{target.valid ? target.installRoot : t('onboarding.bodyDefault')}</small>
        </span>
      </div>
      <button type="button" className="pcl-button pcl-button--outline pcl-button--sm" onClick={onConfig}>
        <Icon name="sliders" size={15} />{target.valid ? t('target.switch') : t('target.configure')}
      </button>
    </div>
  );
}

function BootShell({ children }) {
  return <div className="pcl-root"><div className="pcl-boot">{children}</div></div>;
}

function WorkshopApp({ t, lang }) {
  const tRef = React.useRef(t);
  tRef.current = t;
  const toastSeq = React.useRef(0);
  const [data, setData] = React.useState(null);
  const [bootLoading, setBootLoading] = React.useState(true);
  const [bootError, setBootError] = React.useState(null);
  const [refreshing, setRefreshing] = React.useState(false);
  const TAB_ORDER = React.useMemo(() => ['discover', 'installed', 'updates', 'studio', 'downloads'], []);
  const [tab, setTab] = React.useState('discover');
  const [tabMotionActive, setTabMotionActive] = React.useState(false);
  const [tabDirection, setTabDirection] = React.useState('forward');
  const tabsRef = React.useRef(null);
  const [tabIndicator, setTabIndicator] = React.useState({ left: 0, width: 0, ready: false });
  const [githubTarget, setGithubTarget] = React.useState(null);
  const [githubAutoMatch, setGithubAutoMatch] = React.useState(false);
  const [sourceMatchResult, setSourceMatchResult] = React.useState(null);
  const [sourceMatching, setSourceMatching] = React.useState(false);
  const [sourceMatchApplying, setSourceMatchApplying] = React.useState(false);
  const [crashDiagnosis, setCrashDiagnosis] = React.useState(null);
  const [diagnosingCrash, setDiagnosingCrash] = React.useState(false);
  const diagnosisEpochRef = React.useRef(0);
  const [kind, setKind] = React.useState('mod');
  const [query, setQuery] = React.useState('');
  const [sort, setSort] = React.useState('relevance');
  const [searchNonce, setSearchNonce] = React.useState(0);
  const [search, setSearch] = React.useState(EMPTY_SEARCH);
  const [sourceFilter, setSourceFilter] = React.useState('all');
  const [aiBusy, setAiBusy] = React.useState(false);
  const searchEpochRef = React.useRef(0);
  const aiAbortRef = React.useRef(null);
  const [detailTarget, setDetailTarget] = React.useState(null);
  const [configOpen, setConfigOpen] = React.useState(false);
  const [plan, setPlan] = React.useState(null);
  const [planSubmitting, setPlanSubmitting] = React.useState(false);
  const [confirm, setConfirm] = React.useState(null);
  const [confirmBusy, setConfirmBusy] = React.useState(false);
  const [job, setJob] = React.useState(null);
  const [toast, setToast] = React.useState(null);
  const [updatesData, setUpdatesData] = React.useState(null);
  const [checking, setChecking] = React.useState(false);
  const [adopting, setAdopting] = React.useState(false);
  const [jobsList, setJobsList] = React.useState([]);
  const [jobsLoading, setJobsLoading] = React.useState(false);
  const [jobsClearing, setJobsClearing] = React.useState(false);
  const rootRef = React.useRef(null);

  const showToast = React.useCallback((kindName, message) => {
    toastSeq.current += 1;
    setToast({ id: toastSeq.current, kind: kindName, message });
  }, []);
  const dismissToast = React.useCallback((id) => setToast((current) => (current?.id === id ? null : current)), []);

  const loadBootstrap = React.useCallback(async ({ initial = false, resetUpdates = false } = {}) => {
    if (initial) {
      setBootLoading(true);
      setBootError(null);
    }
    try {
      const bootstrap = await api('/bootstrap');
      setData(bootstrap);
      if (resetUpdates) setUpdatesData(null);
      else setUpdatesData(bootstrap.updates ?? null);
      setBootError(null);
      setJob((previous) => {
        const active = bootstrap.jobs?.find((item) => item.status === 'running' || item.status === 'queued');
        if (active && (!previous || previous.id !== active.id || (previous.status !== 'running' && previous.status !== 'queued'))) return active;
        return previous;
      });
      return bootstrap;
    } catch (error) {
      if (initial) setBootError({ code: error.code, message: error.message || String(error) });
      else showToast('error', fill(tRef.current('toast.actionError'), { message: errorText(tRef.current, error) }));
      return null;
    } finally {
      if (initial) setBootLoading(false);
    }
  }, [showToast]);

  React.useEffect(() => { void loadBootstrap({ initial: true }); }, [loadBootstrap]);

  const acceptJob = React.useCallback((started) => setJob(started), []);
  const jobBusy = Boolean(job && (job.status === 'queued' || job.status === 'running'));

  const handleJobFinished = React.useCallback(async (finished) => {
    if (finished.status === 'error') {
      await loadBootstrap();
      showToast('error', fill(tRef.current('job.failed'), { message: errorText(tRef.current, finished.error) }));
      return;
    }
    if (['update', 'rollback', 'install', 'remove', 'disable', 'enable'].includes(finished.type)) {
      diagnosisEpochRef.current += 1;
      setCrashDiagnosis(null);
    }
    await loadBootstrap();
    if (finished.type === 'install') {
      showToast('success', fill(tRef.current('job.installDone'), { count: finished.result?.installed?.length ?? 0 }));
    } else if (finished.type === 'pack_build') {
      const installedCount = finished.result?.installed?.length ?? 0;
      const failedCount = finished.result?.failures?.length ?? 0;
      if (failedCount > 0) {
        showToast('warning', fill(tRef.current('job.installDone'), { count: installedCount }));
      } else {
        showToast('success', fill(tRef.current('job.installDone'), { count: installedCount }));
      }
    } else if (finished.type === 'update') {
      const failed = finished.result?.failures?.length ?? 0;
      const updated = finished.result?.updated?.length ?? 0;
      const deferred = finished.result?.deferred?.length ?? 0;
      const fallbackItems = Array.isArray(finished.result?.updated) ? finished.result.updated.filter((u) => u?.usedFallback) : [];
      const limitReached = Boolean(finished.result?.solverStats?.limitReached);
      if (deferred > 0 || limitReached) showToast('warning', finished.message || fill(tRef.current('job.updateDeferred'), { updated, deferred }));
      else if (fallbackItems.length > 0) showToast('success', finished.message);
      else showToast(failed > 0 ? 'warning' : 'success', fill(tRef.current('job.updateDone'), { updated, failed }));
    } else if (finished.type === 'rollback') {
      showToast('success', tRef.current('job.rollbackDone'));
    } else if (finished.type === 'import_map') {
      showToast('success', tRef.current('job.importDone'));
    } else if (finished.type === 'remove') {
      showToast('success', tRef.current('job.removeDone'));
    } else if (finished.type === 'disable') {
      showToast('success', tRef.current('job.disableDone'));
    } else if (finished.type === 'enable') {
      showToast('success', tRef.current('job.enableDone'));
    }
  }, [loadBootstrap, showToast]);

  React.useEffect(() => {
    if (!job || (job.status !== 'queued' && job.status !== 'running')) return undefined;
    const jobId = job.id;
    let cancelled = false;
    let timer = null;
    let consecutiveErrors = 0;
    const poll = async () => {
      try {
        const next = await api(`/job?id=${encodeURIComponent(jobId)}`);
        if (cancelled) return;
        consecutiveErrors = 0;
        setJob(next);
        if (next.status === 'done' || next.status === 'error') {
          void handleJobFinished(next);
        } else {
          timer = window.setTimeout(poll, 700);
        }
      } catch (error) {
        if (cancelled) return;
        consecutiveErrors += 1;
        if (consecutiveErrors < 3 && error?.status !== 404) {
          timer = window.setTimeout(poll, 1200 * consecutiveErrors);
          return;
        }
        const message = errorText(tRef.current, error);
        setJob((previous) => (previous && previous.id === jobId
          ? { ...previous, status: 'error', error: { code: error.code, message }, message }
          : previous));
        showToast('error', fill(tRef.current('job.failed'), { message }));
      }
    };
    timer = window.setTimeout(poll, 480);
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [job?.id, job?.status, handleJobFinished, showToast]);

  React.useEffect(() => {
    if (tab !== 'downloads') return undefined;
    let cancelled = false;
    let timer = null;
    const load = async (initial = false) => {
      if (initial) setJobsLoading(true);
      try {
        const list = await api('/jobs');
        if (!cancelled) setJobsList(list);
      } catch (error) {
        if (!cancelled && initial) showToast('error', fill(tRef.current('toast.actionError'), { message: errorText(tRef.current, error) }));
      } finally {
        if (initial && !cancelled) setJobsLoading(false);
      }
    };
    void load(true);
    const schedule = () => {
      timer = window.setTimeout(async () => {
        await load(false);
        if (!cancelled) schedule();
      }, jobBusy ? 700 : 1800);
    };
    schedule();
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [tab, jobBusy, showToast]);

  async function refreshJobsList() {
    setJobsLoading(true);
    try {
      setJobsList(await api('/jobs'));
    } catch (error) {
      showToast('error', fill(tRef.current('toast.actionError'), { message: errorText(tRef.current, error) }));
    } finally {
      setJobsLoading(false);
    }
  }

  async function clearFinishedJobs() {
    if (jobsClearing) return;
    setJobsClearing(true);
    try {
      const result = await api('/jobs/clear', { method: 'POST', body: {} });
      setJobsList(result.jobs ?? []);
      showToast('success', tRef.current('downloads.cleared'));
      await loadBootstrap({ resetUpdates: false });
    } catch (error) {
      showToast('error', fill(tRef.current('toast.actionError'), { message: errorText(tRef.current, error) }));
    } finally {
      setJobsClearing(false);
    }
  }

  const searchFilterKey = data?.target?.valid
    ? [data.target.gameDir, data.target.versionId, data.target.version?.dirName, data.target.minecraftVersion, data.target.loader, data.target.installRoot].join('|')
    : 'any';

  React.useEffect(() => {
    aiAbortRef.current?.abort();
    aiAbortRef.current = null;
    setAiBusy(false);
    if (kind === 'world') {
      setSearch(EMPTY_SEARCH);
      return undefined;
    }
    const controller = new AbortController();
    const epoch = ++searchEpochRef.current;
    setSearch((previous) => ({ ...previous, loading: true, error: null }));
    api('/search', {
      method: 'POST',
      body: { kind, query, offset: 0, limit: 18, sort, sources: sourceFilter === 'all' ? undefined : [sourceFilter] },
      signal: controller.signal,
    })
      .then((result) => {
        if (controller.signal.aborted || epoch !== searchEpochRef.current) return;
        setSearch({
          loading: false,
          error: null,
          hits: result.hits,
          total: result.total,
          offset: result.offset,
          limit: result.limit,
          hasMore: result.hits.length >= result.limit,
          queryPlan: result.queryPlan ?? null,
          normalizedQuery: result.normalizedQuery ?? '',
          sourcesUsed: result.sourcesUsed ?? [],
          sourceErrors: result.sourceErrors ?? [],
        });
      })
      .catch((error) => {
        if (error?.name === 'AbortError' || controller.signal.aborted || epoch !== searchEpochRef.current) return;
        setSearch({ ...EMPTY_SEARCH, error: errorText(tRef.current, error) });
      });
    return () => controller.abort();
  }, [kind, query, sort, searchFilterKey, searchNonce, sourceFilter]);

  React.useEffect(() => {
    if (sourceFilter === 'all' || !data?.sources) return;
    const selected = data.sources.find((item) => item.id === sourceFilter);
    if (!selected?.enabled || !selected.kinds?.includes(kind)) setSourceFilter('all');
  }, [data, kind, sourceFilter]);

  async function loadMore() {
    if (search.loading) return;
    const nextOffset = search.offset + search.limit;
    const epoch = searchEpochRef.current;
    setSearch((previous) => ({ ...previous, loading: true, error: null }));
    try {
      const result = await api('/search', {
        method: 'POST',
        body: { kind, query, offset: nextOffset, limit: 18, sort, sources: sourceFilter === 'all' ? undefined : [sourceFilter] },
      });
      if (epoch !== searchEpochRef.current) return;
      setSearch((previous) => {
        const seen = new Set(previous.hits.map((hit) => hit.id));
        return {
          loading: false,
          error: null,
          hits: [...previous.hits, ...result.hits.filter((hit) => !seen.has(hit.id))],
          total: result.total,
          offset: result.offset,
          limit: result.limit,
          hasMore: result.hits.length >= result.limit,
          queryPlan: result.queryPlan ?? previous.queryPlan,
          normalizedQuery: result.normalizedQuery ?? previous.normalizedQuery,
          sourcesUsed: result.sourcesUsed ?? previous.sourcesUsed,
          sourceErrors: result.sourceErrors ?? previous.sourceErrors,
        };
      });
    } catch (error) {
      if (epoch !== searchEpochRef.current) return;
      setSearch((previous) => ({ ...previous, loading: false, error: errorText(tRef.current, error) }));
    }
  }

  function submitQuery(nextQuery) {
    setQuery(nextQuery);
    setSearchNonce((value) => value + 1);
  }

  async function runAiSearch(text) {
    const clean = String(text ?? '').trim();
    if (!clean || aiBusy) return;
    if (!data?.ai?.available) {
      showToast('info', tRef.current('ai.unavailableHint'));
      return;
    }
    aiAbortRef.current?.abort();
    const controller = new AbortController();
    aiAbortRef.current = controller;
    const epoch = ++searchEpochRef.current;
    setAiBusy(true);
    setSearch((previous) => ({ ...previous, loading: true, error: null }));
    try {
      const result = await api('/ai/search', {
        method: 'POST',
        body: { kind, query: clean, limit: 24, sources: sourceFilter === 'all' ? undefined : [sourceFilter] },
        signal: controller.signal,
      });
      if (controller.signal.aborted || epoch !== searchEpochRef.current) return;
      setSearch({
        loading: false,
        error: null,
        hits: result.hits,
        total: result.total,
        offset: 0,
        limit: result.limit ?? 24,
        hasMore: false,
        queryPlan: result.queryPlan ?? null,
        normalizedQuery: result.normalizedQuery ?? '',
        sourcesUsed: result.sourcesUsed ?? [],
        sourceErrors: result.sourceErrors ?? [],
      });
    } catch (error) {
      if (error?.name === 'AbortError' || controller.signal.aborted || epoch !== searchEpochRef.current) return;
      setSearch({ ...EMPTY_SEARCH, error: errorText(tRef.current, error) });
      showToast('error', errorText(tRef.current, error));
    } finally {
      if (aiAbortRef.current === controller) {
        aiAbortRef.current = null;
        setAiBusy(false);
      }
    }
  }

  function switchTab(nextTab) {
    if (nextTab !== tab) {
      const fromIndex = TAB_ORDER.indexOf(tab);
      const toIndex = TAB_ORDER.indexOf(nextTab);
      setTabDirection(toIndex >= fromIndex ? 'forward' : 'backward');
      setTabMotionActive(true);
      setTab(nextTab);
      rootRef.current?.scrollTo({ top: 0 });
    }
  }

  const measureTabIndicator = React.useCallback(() => {
    const container = tabsRef.current;
    if (!container) return;
    const activeEl = container.querySelector('.pcl-tab.is-active');
    if (!activeEl) return;
    const left = activeEl.offsetLeft;
    const width = activeEl.offsetWidth;
    setTabIndicator((prev) => (
      prev.ready && prev.left === left && prev.width === width
        ? prev
        : { left, width, ready: true }
    ));
  }, []);

  React.useLayoutEffect(() => {
    measureTabIndicator();
  }, [tab, lang, data?.installed?.length, updatesData?.updates?.length, job?.status, measureTabIndicator]);

  React.useEffect(() => {
    const container = tabsRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => measureTabIndicator());
    observer.observe(container);
    return () => observer.disconnect();
  }, [measureTabIndicator]);

  async function runCrashDiagnosis() {
    if (diagnosingCrash || !data?.target?.valid) return;
    const epoch = ++diagnosisEpochRef.current;
    setDiagnosingCrash(true);
    try {
      const result = await api('/crash-diagnose');
      if (epoch !== diagnosisEpochRef.current) return;
      setCrashDiagnosis(result);
    } catch (error) {
      if (epoch !== diagnosisEpochRef.current) return;
      showToast('error', fill(tRef.current('toast.actionError'), { message: errorText(tRef.current, error) }));
    } finally {
      if (epoch === diagnosisEpochRef.current) setDiagnosingCrash(false);
    }
  }

  async function handleGitHubSaved(mode, result) {
    setGithubAutoMatch(false);
    setGithubTarget(null);
    await loadBootstrap({ resetUpdates: true });
    if (mode === 'bound') {
      const repo = result?.binding ? `${result.binding.owner}/${result.binding.repo}` : '';
      showToast('success', fill(tRef.current('github.boundToast'), { repo }));
    } else {
      showToast('success', tRef.current('github.unboundToast'));
    }
  }

  async function checkUpdates(openUpdatesTab = false) {
    if (openUpdatesTab) switchTab('updates');
    if (checking) return;
    if (!data?.target?.valid) return;
    setChecking(true);
    try {
      const result = await api('/updates/check', { method: 'POST', body: {} });
      setUpdatesData(result);
    } catch (error) {
      showToast('error', fill(tRef.current('toast.actionError'), { message: errorText(tRef.current, error) }));
    } finally {
      setChecking(false);
    }
  }

  async function refreshAll() {
    if (refreshing) return;
    setRefreshing(true);
    await loadBootstrap({ resetUpdates: false });
    setRefreshing(false);
  }

  function onConfigSaved(bootstrap, toastKey) {
    diagnosisEpochRef.current += 1;
    setData(bootstrap);
    setUpdatesData(null);
    setCrashDiagnosis(null);
    setDiagnosingCrash(false);
    setConfigOpen(false);
    switchTab('discover');
    setBootError(null);
    showToast('success', tRef.current(toastKey));
  }

  async function confirmPlan(chosen) {
    setPlanSubmitting(true);
    try {
      const started = await api('/install', {
        method: 'POST',
        body: {
          projectId: chosen.project.id,
          kind: chosen.kind,
          versionId: chosen.version.id,
          withRecommendations: Boolean(chosen.withRecommendations),
          planId: chosen.planId ?? undefined,
        },
      });
      setPlan(null);
      acceptJob(started);
    } catch (error) {
      showToast('error', fill(tRef.current('toast.actionError'), { message: errorText(tRef.current, error) }));
    } finally {
      setPlanSubmitting(false);
    }
  }

  async function submitConfirm() {
    if (!confirm) return;
    setConfirmBusy(true);
    try {
      let started;
      if (confirm.type === 'remove') started = await api('/uninstall', { method: 'POST', body: { entryIds: confirm.ids } });
      else if (confirm.type === 'disable') started = await api('/disable', { method: 'POST', body: { entryIds: confirm.ids } });
      else if (confirm.type === 'rollback') started = await api('/snapshots/restore', { method: 'POST', body: { snapshotId: confirm.snapshotId } });
      else started = await api('/updates/apply', { method: 'POST', body: { entryIds: confirm.ids } });
      setConfirm(null);
      acceptJob(started);
    } catch (error) {
      setConfirm(null);
      showToast('error', fill(tRef.current('toast.actionError'), { message: errorText(tRef.current, error) }));
    } finally {
      setConfirmBusy(false);
    }
  }

  async function importMap(payload) {
    const started = await api('/maps/import', { method: 'POST', body: payload });
    acceptJob(started);
    return true;
  }

  async function adoptExisting() {
    if (adopting || jobBusy) return;
    setAdopting(true);
    try {
      const result = await api('/adopt', { method: 'POST', body: {} });
      await loadBootstrap({ resetUpdates: true });
      const message = fill(tRef.current('installed.adoptDone'), {
        adopted: result.adopted.length,
        local: result.local?.length ?? result.unrecognized?.length ?? 0,
      });
      showToast(result.adopted.length > 0 ? 'success' : 'info', result.truncated
        ? `${message} ${tRef.current('installed.adoptTruncated')}`
        : message);
    } catch (error) {
      showToast('error', fill(tRef.current('toast.actionError'), { message: errorText(tRef.current, error) }));
    } finally {
      setAdopting(false);
    }
  }

  async function matchAllSources() {
    if (sourceMatching) return;
    setSourceMatching(true);
    try {
      const result = await api('/sources/preview', { method: 'POST', body: {} });
      setSourceMatchResult(result);
      if ((result.matchedCount ?? 0) === 0) showToast('info', tRef.current('sourceMatch.noMatch'));
    } catch (error) {
      showToast('error', fill(tRef.current('toast.actionError'), { message: errorText(tRef.current, error) }));
    } finally {
      setSourceMatching(false);
    }
  }

  async function applySourceMatches(matches) {
    if (!Array.isArray(matches) || matches.length === 0 || sourceMatchApplying) return;
    setSourceMatchApplying(true);
    try {
      const result = await api('/sources/apply', { method: 'POST', body: { matches } });
      setSourceMatchResult(null);
      await loadBootstrap({ resetUpdates: true });
      const applied = result.applied?.length ?? 0;
      const skipped = result.skipped?.length ?? 0;
      showToast(skipped > 0 ? 'warning' : 'success', skipped > 0
        ? fill(tRef.current('sourceMatch.appliedWithSkipped'), { applied, skipped })
        : fill(tRef.current('sourceMatch.applied'), { n: applied }));
    } catch (error) {
      showToast('error', fill(tRef.current('toast.actionError'), { message: errorText(tRef.current, error) }));
    } finally {
      setSourceMatchApplying(false);
    }
  }

  async function copyBackupPath(value) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const input = document.createElement('textarea');
        input.value = String(value ?? '');
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(input);
        if (!copied) throw new Error('Clipboard unavailable');
      }
      showToast('success', tRef.current('job.pathCopied'));
    } catch (error) {
      showToast('error', fill(tRef.current('toast.actionError'), { message: errorText(tRef.current, error) }));
    }
  }

  function requestRemove(entry) {
    setConfirm({
      type: 'remove',
      ids: [entry.id],
      title: tRef.current('installed.confirmRemoveTitle'),
      body: fill(tRef.current('installed.confirmRemoveBody'), { title: entry.title }),
      confirmLabel: tRef.current('installed.confirmRemove'),
      tone: 'danger',
    });
  }

  function requestDisable(entry) {
    setConfirm({
      type: 'disable',
      ids: [entry.id],
      title: tRef.current('installed.confirmDisableTitle'),
      body: fill(tRef.current('installed.confirmDisableBody'), { title: entry.title }),
      confirmLabel: tRef.current('installed.confirmDisable'),
      tone: 'accent',
    });
  }

  async function enableMod(entry) {
    try {
      const started = await api('/enable', { method: 'POST', body: { entryIds: [entry.id] } });
      acceptJob(started);
    } catch (error) {
      showToast('error', fill(tRef.current('toast.actionError'), { message: errorText(tRef.current, error) }));
    }
  }

  function requestRollback(snapshot) {
    setConfirm({
      type: 'rollback',
      ids: [],
      snapshotId: snapshot.id,
      title: tRef.current('snapshots.confirmTitle'),
      body: fill(tRef.current('snapshots.confirmBody'), { label: snapshot.label || tRef.current('snapshots.fallbackLabel') }),
      confirmLabel: tRef.current('snapshots.confirm'),
      tone: 'danger',
    });
  }

  function requestUpdate(ids) {
    const selected = ids.length > 0 ? ids : (updatesData?.updates?.map((item) => item.entryId) ?? []);
    if (selected.length === 0) {
      showToast('info', tRef.current('updates.noneSelected'));
      return;
    }
    const selectedSet = new Set(selected);
    const lines = (updatesData?.updates ?? [])
      .filter((item) => selectedSet.has(item.entryId))
      .map((item) => {
        const transition = `${item.packTitle ? `${item.packTitle} / ` : ''}${item.title}: ${item.currentVersionNumber ?? '—'} → ${item.newVersionNumber ?? item.newVersionName ?? ''}`;
        return item.kind === 'modpack' ? `${transition} — ${tRef.current('updates.packImpact')}` : transition;
      });
    setConfirm({
      type: 'update',
      ids: selected,
      title: tRef.current('updates.confirmTitle'),
      body: fill(tRef.current('updates.confirmBody'), { n: selected.length }),
      confirmLabel: tRef.current('updates.confirm'),
      tone: 'accent',
      lines,
    });
  }

  if (bootLoading && !data) {
    return (
      <BootShell>
        <div className="pcl-bootBrand"><BrandMark size={28} /><span>BLOCK WORKSHOP</span></div>
        <Spinner label={t('common.loading')} />
        <p>{t('common.loading')}</p>
      </BootShell>
    );
  }

  if (bootError && !data) {
    return (
      <BootShell>
        <div className="pcl-bootBrand"><BrandMark size={28} /><span>BLOCK WORKSHOP</span></div>
        <p className="pcl-bootError">{errorText(t, bootError)}</p>
        <button type="button" className="pcl-button pcl-button--ink" onClick={() => void loadBootstrap({ initial: true })}>{t('common.retry')}</button>
      </BootShell>
    );
  }

  if (!data) return null;
  const target = data.target;
  const installed = data.installed ?? [];
  const hasUpdateBadge = (updatesData?.updates?.length ?? 0) > 0;
  const updateCount = updatesData?.updates?.length ?? 0;

  return (
    <div className="pcl-root" ref={rootRef}>
      <div className="pcl-texture" aria-hidden="true" />
      <div className="pcl-shell">
        <TopLine t={t} refreshing={refreshing} onRefresh={() => void refreshAll()} onConfig={() => setConfigOpen(true)} />
        {tab === 'discover' ? (
        <section className="pcl-hero" aria-labelledby="pcl-hero-title">
          <div className="pcl-heroCopy">
            <p className="pcl-kicker"><span className="pcl-kickerDash" aria-hidden="true" />{t('hero.eyebrow')}</p>
            <h1 className="pcl-heroTitle" id="pcl-hero-title">
              <span>{t('hero.titleA')}</span>
              <em>{t('hero.titleB')}</em>
            </h1>
            <p className="pcl-heroSub">{t('hero.subtitle')}</p>
            <div className="pcl-proofRow">
              <span><Icon name="shield" size={14} />{t('hero.badge.modrinth')}</span>
              <span><Icon name="shield" size={14} />{t('hero.badge.hash')}</span>
              <span><Icon name="shield" size={14} />{t('hero.badge.backup')}</span>
            </div>
            {!target.valid ? (
              <button type="button" className="pcl-onboardCard" onClick={() => setConfigOpen(true)}>
                <span className="pcl-onboardGlyph"><Icon name="folder" size={20} /></span>
                <span className="pcl-onboardCopy">
                  <strong>{target.configured ? t('onboarding.connectedDirectory') : t('onboarding.notFound')}</strong>
                  <small>{t('onboarding.searchHint')}</small>
                </span>
                <span className="pcl-onboardCta">{t('onboarding.cta')} <Icon name="arrow" size={16} /></span>
              </button>
            ) : null}
          </div>
          <TargetCard t={t} target={target} onConfig={() => setConfigOpen(true)} />
        </section>
        ) : (
          <CompactTargetBar t={t} target={target} onConfig={() => setConfigOpen(true)} />
        )}

        <div className="pcl-navRow">
          <div
            ref={tabsRef}
            className={`pcl-tabs ${tabIndicator.ready ? 'has-indicator' : ''}`}
            role="tablist"
            aria-label={t('nav.label')}
            onKeyDown={(event) => handleTabArrowKeys(event, TAB_ORDER, tab, switchTab)}
          >
            {[
              ['discover', 'tabs.discover', null],
              ['installed', 'tabs.installed', installed.length],
              ['updates', 'tabs.updates', hasUpdateBadge ? updateCount : null],
              ['studio', 'tabs.studio', null],
              ['downloads', 'tabs.downloads', jobBusy ? 1 : null],
            ].map(([id, labelKey, count]) => (
              <button
                type="button"
                role="tab"
                key={id}
                id={`pcl-tab-${id}`}
                aria-controls={`pcl-panel-${id}`}
                aria-selected={tab === id}
                tabIndex={tab === id ? 0 : -1}
                className={`pcl-tab ${tab === id ? 'is-active' : ''}`}
                onClick={() => switchTab(id)}
              >
                {t(labelKey)}
                {count !== null && count !== undefined ? <span className="pcl-tabCount">{count}</span> : null}
              </button>
            ))}
            {tabIndicator.ready ? (
              <span
                className={`pcl-tabIndicator ${tabMotionActive ? 'is-animated' : ''}`}
                style={{ transform: `translateX(${tabIndicator.left}px)`, width: `${tabIndicator.width}px` }}
                aria-hidden="true"
              />
            ) : null}
          </div>
          {tab !== 'updates' ? (
            <button
              type="button"
              className={`pcl-checkBtn ${hasUpdateBadge ? 'has-badge' : ''}`}
              disabled={!target.valid || checking || jobBusy}
              onClick={() => void checkUpdates(true)}
            >
              {checking ? <Spinner /> : <Icon name="refresh" size={16} />}
              <span>{checking ? t('updates.checking') : t('top.check')}</span>
              {hasUpdateBadge ? <span className="pcl-countBubble">{updateCount}</span> : null}
            </button>
          ) : null}
        </div>

        <div key={tab} className={`pcl-tabPanel ${tabMotionActive ? `is-tab-entering is-dir-${tabDirection}` : ''}`} id={`pcl-panel-${tab}`} role="tabpanel" aria-labelledby={`pcl-tab-${tab}`}>
        {tab === 'discover' ? (
          <DiscoverView
            t={t}
            lang={lang}
            target={target}
            kind={kind}
            onKindChange={setKind}
            query={query}
            onQueryChange={submitQuery}
            sort={sort}
            onSortChange={setSort}
            search={search}
            onRetry={() => setSearchNonce((value) => value + 1)}
            onLoadMore={() => void loadMore()}
            onOpenProject={setDetailTarget}
            installed={installed}
            sources={data.sources ?? []}
            sourceFilter={sourceFilter}
            onSourceFilterChange={setSourceFilter}
            aiAvailable={Boolean(data.ai?.available)}
            aiBusy={aiBusy}
            onAiSearch={(text) => void runAiSearch(text)}
            appVersion={data.app.version}
            onImportMap={importMap}
            onRequestRemove={requestRemove}
            jobBusy={jobBusy}
          />
        ) : null}
        {tab === 'installed' ? (
          <InstalledView
            t={t}
            lang={lang}
            installed={installed}
            inventory={data.inventory}
            target={target}
            onRemove={requestRemove}
            onDisable={requestDisable}
            onEnable={(entry) => void enableMod(entry)}
            onEditGitHub={setGithubTarget}
            onAiMatchSource={(entry) => { setGithubAutoMatch(true); setGithubTarget(entry); }}
            onMatchAllSources={() => void matchAllSources()}
            matchingSources={sourceMatching}
            onGoDiscover={() => { switchTab('discover'); setKind('mod'); }}
            busy={jobBusy || adopting}
            adopting={adopting}
            onAdopt={() => void adoptExisting()}
          />
        ) : null}
        {tab === 'updates' ? (
          <UpdatesView
            t={t}
            lang={lang}
            target={target}
            updatesData={updatesData}
            checking={checking}
            onCheck={() => void checkUpdates(false)}
            onRequestApply={requestUpdate}
            onRestoreSnapshot={requestRollback}
            snapshots={data.snapshots ?? []}
            crashDiagnosis={crashDiagnosis}
            diagnosingCrash={diagnosingCrash}
            onDiagnoseCrash={() => void runCrashDiagnosis()}
            busy={jobBusy}
          />
        ) : null}
        {tab === 'studio' ? (
          <StudioView
            t={t}
            lang={lang}
            target={target}
            aiAvailable={Boolean(data.ai?.available)}
            busy={jobBusy}
            onStartJob={(started) => {
              setJob(started);
              if (started?.id) void refreshJobsList();
            }}
            onToast={showToast}
          />
        ) : null}
        {tab === 'downloads' ? (
          <DownloadsView
            t={t}
            lang={lang}
            jobs={jobsList}
            loading={jobsLoading}
            clearing={jobsClearing}
            onRefresh={() => void refreshJobsList()}
            onClear={() => void clearFinishedJobs()}
          />
        ) : null}
        </div>

        <footer className="pcl-footer">
          <span>{t('footer.note')}</span>
          <span className="pcl-footerVersion">{fill(t('footer.version'), { version: data.app.version })}</span>
        </footer>
      </div>

      {configOpen ? (
        <ConfigDialog t={t} settings={data.settings} installations={data.installations ?? []} sources={data.sources ?? []} onClose={() => setConfigOpen(false)} onSaved={onConfigSaved} />
      ) : null}
      {detailTarget ? (
        <DetailDialog
          t={t}
          lang={lang}
          target={target}
          projectId={detailTarget.projectId}
          kind={detailTarget.kind}
          seed={detailTarget.seed}
          installedEntry={installed.find((entry) => entry.projectId === detailTarget.projectId) ?? null}
          aiAvailable={Boolean(data.ai?.available)}
          onJobStarted={(started) => { setDetailTarget(null); acceptJob(started); }}
          onClose={() => setDetailTarget(null)}
          onPlan={(chosen) => { setPlan(chosen); setDetailTarget(null); }}
          onOpenAddon={(next) => setDetailTarget(next)}
        />
      ) : null}
      {plan ? <PlanDialog t={t} lang={lang} plan={plan} onClose={() => setPlan(null)} onConfirm={(chosen) => void confirmPlan(chosen)} submitting={planSubmitting} /> : null}
      {githubTarget ? (
        <GitHubBindingDialog
          t={t}
          entry={githubTarget}
          autoAiMatch={githubAutoMatch}
          onClose={() => { setGithubAutoMatch(false); setGithubTarget(null); }}
          onSaved={(mode, result) => void handleGitHubSaved(mode, result)}
        />
      ) : null}
      {sourceMatchResult ? (
        <SourceMatchDialog
          t={t}
          lang={lang}
          result={sourceMatchResult}
          onClose={() => setSourceMatchResult(null)}
          onApply={(matches) => void applySourceMatches(matches)}
          applying={sourceMatchApplying}
        />
      ) : null}
      {confirm ? (
        <ConfirmDialog
          t={t}
          title={confirm.title}
          body={confirm.body}
          confirmLabel={confirm.confirmLabel}
          tone={confirm.tone}
          lines={confirm.lines ?? []}
          onCancel={() => setConfirm(null)}
          onConfirm={() => void submitConfirm()}
          busy={confirmBusy}
        />
      ) : null}
      <JobDock job={job} t={t} onDismiss={() => setJob(null)} onCopyPath={(value) => void copyBackupPath(value)} />
      <Toast toast={toast} t={t} onDismiss={dismissToast} />
    </div>
  );
}

function SidebarGlyph({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true" focusable="false">
      <path d="M18 6.4 29.1 12 18 17.6 6.9 12Z" fill="currentColor" opacity=".92" />
      <path d="M7.5 13.5 17.2 18v12.6L7.5 26.1Z" fill="currentColor" opacity=".62" />
      <path d="M28.5 13.5 18.8 18v12.6l9.7-4.5Z" fill="currentColor" opacity=".42" />
    </svg>
  );
}

/** Client plugin factory: registers dictionaries, theme-aware styles, and two slots. */
export function createPlugin() {
  return {
    name: 'dsh-pclbox',
    inject: ['slots', 'locale'],
    apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, 'zh', zh), 'dsh-pclbox: zh dictionary');
      ctx.effect(() => ctx.locale.register(NS, 'en', en), 'dsh-pclbox: en dictionary');
      ctx.effect(() => {
        let style = document.getElementById(STYLE_ID);
        if (!style) {
          style = document.createElement('style');
          style.id = STYLE_ID;
          document.head.appendChild(style);
        }
        style.textContent = cssText;
        return () => style?.remove();
      }, 'dsh-pclbox: stylesheet');

      function Panel() {
        const [, setRevision] = React.useState(0);
        React.useEffect(() => ctx.locale.subscribe(() => setRevision((value) => value + 1)), []);
        const active = ctx.locale.getLocale().active ?? 'en';
        const t = ctx.locale.bind(NS);
        const lang = String(active).toLowerCase().startsWith('zh') ? 'zh' : 'en';
        return <WorkshopApp t={t} lang={lang} />;
      }

      ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: 'pclbox' }, Panel));
      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: 'pclbox',
        order: 12,
        label: () => ctx.locale.bind(NS)('nav.label'),
      }, SidebarGlyph));
    },
  };
}
