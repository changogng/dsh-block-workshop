import React from 'react';
import { Icon, KindIcon } from './icons.jsx';
import { EmptyState, ErrorPanel, Pill, ProjectIcon, SkeletonCards, Spinner, handleTabArrowKeys } from './components.jsx';
import {
  api,
  channelLabel,
  formatBytes,
  formatDate,
  formatNumber,
  kindLabel,
  loaderLabel,
} from './api.js';
import { errorText, fill } from './i18n.js';

const KINDS = ['mod', 'shader', 'resourcepack', 'modpack', 'world'];
const SORTS = ['relevance', 'downloads', 'follows', 'newest', 'updated'];

function CategoryTabs({ t, value, onChange }) {
  return (
    <div
      className="pcl-kindGrid"
      role="tablist"
      aria-label={t('tabs.discover')}
      onKeyDown={(event) => handleTabArrowKeys(event, KINDS, value, onChange)}
    >
      {KINDS.map((kind) => (
        <button
          type="button"
          role="tab"
          id={`pcl-kind-tab-${kind}`}
          aria-controls="pcl-kind-panel"
          aria-selected={value === kind}
          tabIndex={value === kind ? 0 : -1}
          key={kind}
          className={`pcl-kindCard pcl-kind-${kind} ${value === kind ? 'is-active' : ''}`}
          onClick={() => onChange(kind)}
        >
          <span className="pcl-kindGlyph"><KindIcon kind={kind} size={22} /></span>
          <span className="pcl-kindCopy">
            <span className="pcl-kindName">{t(`kind.${kind}`)}</span>
            <span className="pcl-kindHint">{t(`kind.${kind}.hint`)}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

/** Strips raw Markdown syntax from update changelogs so release notes read cleanly in cards. */
function formatChangelogPreview(raw) {
  return String(raw ?? '')
    .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/gu, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/gu, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/gu, '$1')
    .replace(/<[^>]+>/gu, '')
    .replace(/```[^\n]*\n?/gu, '')
    .replace(/`([^`]+)`/gu, '$1')
    .replace(/\*\*([^*\n]+)\*\*/gu, '$1')
    .replace(/__([^_\n]+)__/gu, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gmu, '')
    .replace(/^\s*>\s?/gmu, '')
    .replace(/^\s*[-*_]{3,}\s*$/gmu, '')
    .replace(/^\s*[-*+]\s+/gmu, '• ')
    .replace(/\n{2,}/gu, '\n')
    .trim();
}

function ResultCard({ t, hit, installedEntry = null, onOpen, index = 0 }) {
  const categories = hit.categories?.slice(0, 3) ?? [];
  const hitSources = hit.sources?.length
    ? hit.sources
    : [{ id: hit.source ?? 'modrinth', label: hit.sourceLabel ?? 'Modrinth', via: hit.sourceVia ?? null }];
  return (
    <article className={`pcl-card pcl-kind-${hit.projectType ?? 'mod'}`} style={{ '--pcl-stagger': Math.min(index, 10) }}>
      <div className="pcl-cardTop">
        <ProjectIcon title={hit.title} iconUrl={hit.iconUrl} kind={hit.projectType ?? 'mod'} />
        <div className="pcl-cardHeading">
          <button type="button" className="pcl-cardTitle" onClick={() => onOpen(hit)} aria-label={fill(t('card.detailFor'), { title: hit.title })}>
            {hit.title}
          </button>
          <span className="pcl-cardAuthor">{fill(t('detail.by'), { author: hit.author || '—' })}</span>
        </div>
      </div>
      <p className="pcl-cardDesc">{hit.description}</p>
      <div className="pcl-tagRow">
        {installedEntry ? (
          <span className="pcl-installedTag">
            <Icon name="check" size={12} />
            {t('card.installed')}{installedEntry.versionNumber ? ` · ${installedEntry.versionNumber}` : ''}
          </span>
        ) : null}
        {hitSources.map((source) => (
          <span
            className={`pcl-sourceTag pcl-sourceTag--${source.id}`}
            key={source.id}
            title={source.via ? fill(t('card.sourceVia'), { source: source.label, via: source.via }) : source.label}
          >
            <i aria-hidden="true" />{source.label}{source.via ? ` · ${source.via}` : ''}
          </span>
        ))}
        {categories.map((category) => <span className="pcl-tag" key={category}>{category}</span>)}
      </div>
      <div className="pcl-cardFooter">
        <div className="pcl-cardStats">
          <span title={t('card.downloads')}><Icon name="download" size={14} />{formatNumber(hit.downloads)}</span>
          <span title={t('card.follows')}><Icon name="spark" size={14} />{formatNumber(hit.follows)}</span>
        </div>
        <button type="button" className="pcl-cardAction" onClick={() => onOpen(hit)}>
          {t('card.view')} <Icon name="arrow" size={15} />
        </button>
      </div>
    </article>
  );
}

function SearchForm({ t, draft, onDraft, submitted, onSubmitted, sort, onSort, onClear }) {
  return (
    <form
      className="pcl-searchBar"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmitted(draft.trim());
      }}
    >
      <label className="pcl-searchField">
        <span className="pcl-srOnly">{t('search.placeholder')}</span>
        <Icon name="search" size={19} />
        <input
          value={draft}
          onChange={(event) => onDraft(event.target.value)}
          placeholder={t('search.placeholder')}
          autoComplete="off"
          spellCheck="false"
          enterKeyHint="search"
        />
        {draft ? (
          <button type="button" className="pcl-searchClear" onClick={() => { onDraft(''); onClear(); }} aria-label={t('search.clear')}>
            <Icon name="close" size={14} />
          </button>
        ) : null}
      </label>
      <button type="submit" className="pcl-button pcl-button--ink pcl-searchSubmit">
        {t('search.submit')}
      </button>
      <label className="pcl-sortSelect">
        <span>{t('search.sortLabel')}</span>
        <select value={sort} onChange={(event) => onSort(event.target.value)} aria-label={t('search.sortLabel')}>
          {SORTS.map((sortKey) => <option key={sortKey} value={sortKey}>{t(`sort.${sortKey}`)}</option>)}
        </select>
        <Icon name="chevron" size={14} />
      </label>
    </form>
  );
}

function DiscoverView({
  t,
  lang,
  target,
  kind,
  onKindChange,
  query,
  onQueryChange,
  sort,
  onSortChange,
  search,
  onRetry,
  onLoadMore,
  onOpenProject,
  installed,
  sources = [],
  sourceFilter = 'all',
  onSourceFilterChange,
  aiAvailable = false,
  aiBusy = false,
  onAiSearch,
  onJobStarted,
  appVersion = '1.1.0',
  onImportMap,
  onRequestRemove,
  jobBusy,
}) {
  const [draft, setDraft] = React.useState(query);
  const [aiDraft, setAiDraft] = React.useState('');
  React.useEffect(() => setDraft(query), [query]);
  const installedByProject = React.useMemo(
    () => new Map(installed.filter((entry) => entry.projectId).map((entry) => [entry.projectId, entry])),
    [installed],
  );
  const matchingSources = sources.filter((source) => source.enabled !== false && (!source.kinds?.length || source.kinds.includes(kind)));
  const showSourceRow = matchingSources.length > 1;

  function submitAi(event) {
    event.preventDefault();
    const value = aiDraft.trim();
    if (!value) return;
    onAiSearch?.(value);
  }

  if (kind === 'world') {
    return (
      <section className="pcl-section" aria-labelledby="pcl-world-heading">
        <CategoryTabs t={t} value={kind} onChange={onKindChange} />
        <div id="pcl-kind-panel" role="tabpanel" aria-labelledby={`pcl-kind-tab-${kind}`} className="pcl-kindPanel">
          <WorldImportPanel
            t={t}
            target={target}
            installed={installed.filter((entry) => entry.kind === 'world')}
            onImport={onImportMap}
            onRequestRemove={onRequestRemove}
            jobBusy={jobBusy}
          />
        </div>
      </section>
    );
  }

  const loading = search.loading && search.hits.length === 0;
  const filterLine = target.valid
    ? fill(t('search.filterActive'), { mc: target.minecraftVersion, loader: loaderLabel(target.loader) })
    : t('search.filterNone');

  return (
    <section className="pcl-section" aria-label={t('tabs.discover')}>
      <CategoryTabs t={t} value={kind} onChange={onKindChange} />
      <div id="pcl-kind-panel" role="tabpanel" aria-labelledby={`pcl-kind-tab-${kind}`} className="pcl-kindPanel">
      {showSourceRow ? (
        <div className="pcl-sourceRow" role="group" aria-label={t('sources.filter')}>
          <span className="pcl-sourceRowLabel">{t('sources.label')}</span>
          <button type="button" className={`pcl-sourcePill ${sourceFilter === 'all' ? 'is-active' : ''}`} aria-pressed={sourceFilter === 'all'} onClick={() => onSourceFilterChange?.('all')}>
            {t('sources.all')}
          </button>
          {matchingSources.map((source) => (
            <button
              type="button"
              key={source.id}
              className={`pcl-sourcePill pcl-sourcePill--${source.id} ${sourceFilter === source.id ? 'is-active' : ''}`}
              aria-pressed={sourceFilter === source.id}
              onClick={() => onSourceFilterChange?.(source.id)}
              title={source.via ? `${source.label} · ${source.via}` : source.label}
            >
              {source.label}
              {source.via ? <span className="pcl-sourceVia">{source.via}</span> : null}
            </button>
          ))}
        </div>
      ) : null}
      <SearchForm
        t={t}
        draft={draft}
        onDraft={setDraft}
        submitted={query}
        onSubmitted={onQueryChange}
        sort={sort}
        onSort={onSortChange}
        onClear={() => onQueryChange('')}
      />
      <div className={`pcl-aiPanel ${aiAvailable ? 'is-ready' : 'is-local'}`}>
        <div className="pcl-aiHead">
          <span className="pcl-aiGlyph" aria-hidden="true"><Icon name="spark" size={16} /></span>
          <div className="pcl-aiHeadCopy">
            <strong>{t('ai.title')}</strong>
            <small>{aiAvailable ? t('ai.ready') : t('ai.offline')}</small>
          </div>
          <span className="pcl-aiStatus">{aiAvailable ? t('ai.online') : t('ai.localOnly')}</span>
        </div>
        <form className="pcl-aiForm" onSubmit={submitAi}>
          <label className="pcl-aiField">
            <span className="pcl-srOnly">{t('ai.placeholder')}</span>
            <Icon name="spark" size={15} />
            <input
              value={aiDraft}
              onChange={(event) => setAiDraft(event.target.value)}
              placeholder={t('ai.placeholder')}
              disabled={!aiAvailable || aiBusy}
              maxLength={500}
              autoComplete="off"
            />
          </label>
          <button type="submit" className="pcl-button pcl-button--ink pcl-button--sm" disabled={!aiAvailable || aiBusy || !aiDraft.trim()}>
            {aiBusy ? <Spinner /> : <Icon name="spark" size={15} />}
            {aiBusy ? t('ai.searching') : t('ai.search')}
          </button>
        </form>
        <p className="pcl-aiNote">{aiAvailable ? t('ai.privacy') : t('ai.offlineNote')}</p>
      </div>
      {kind === 'mod' ? (
        <AddonSearchPanel
          t={t}
          lang={lang}
          target={target}
          installed={installed}
          aiAvailable={aiAvailable}
          onOpenProject={onOpenProject}
          onJobStarted={onJobStarted}
        />
      ) : null}
      {search.queryPlan && (search.queryPlan.aiMode !== 'off' || search.queryPlan.summaryZh || search.queryPlan.summaryEn) ? (
        <div className={`pcl-aiInterpret is-${search.queryPlan.aiMode ?? 'off'}`}>
          <div className="pcl-aiInterpretHead">
            <span className="pcl-aiBadge">
              <Icon name="spark" size={12} />
              {search.queryPlan.aiMode === 'llm'
                ? t('ai.interpreted')
                : search.queryPlan.aiMode === 'local-alias'
                  ? t('ai.localIndex')
                  : t('ai.heuristic')}
            </span>
            <p>
              {lang === 'zh'
                ? (search.queryPlan.summaryZh || t('ai.interpretedFallback'))
                : (search.queryPlan.summaryEn || t('ai.interpretedFallback'))}
            </p>
          </div>
          {search.queryPlan.keywords?.length ? (
            <div className="pcl-aiKeywords">
              {search.queryPlan.keywords.map((keyword, index) => <code key={`${keyword}-${index}`}>{keyword || '—'}</code>)}
            </div>
          ) : null}
          {search.queryPlan.aiError ? <p className="pcl-aiError">{fill(t('ai.fallback'), { message: search.queryPlan.aiError })}</p> : null}
        </div>
      ) : null}
      {search.sourceErrors?.length > 0 ? (
        <div className="pcl-callout pcl-callout--warn pcl-sourceError" role="status">
          <Icon name="warning" size={17} />
          <div>
            <strong>{t('sources.partialTitle')}</strong>
            <p>{search.sourceErrors.map((item) => `${sources.find((source) => source.id === item.source)?.label ?? item.source}: ${item.message}`).join('；')}</p>
          </div>
        </div>
      ) : null}
      <div className="pcl-resultsMeta">
        <p className="pcl-filterLine">
          <span className={`pcl-liveDot ${target.valid ? 'is-on' : ''}`} aria-hidden="true" />
          {filterLine}
        </p>
        {!search.loading && !search.error && search.total > 0 ? (
          <p className="pcl-resultCount">{fill(t('search.results'), { total: search.total })}</p>
        ) : null}
      </div>
      {loading ? (
        <div aria-label={t('search.loading')}><SkeletonCards count={6} /></div>
      ) : search.error ? (
        <ErrorPanel title={t('search.errorTitle')} message={search.error} retryLabel={t('common.retry')} onRetry={onRetry} />
      ) : search.hits.length === 0 ? (
        <EmptyState title={t('search.emptyTitle')} body={t('search.emptyBody')} label={t('search.emptyTitle')} />
      ) : (
        <>
          <div className="pcl-cardGrid" aria-busy={search.loading}>
            {search.hits.map((hit, index) => (
              <ResultCard
                key={hit.id}
                index={index}
                t={t}
                hit={hit}
                installedEntry={installedByProject.get(hit.id) ?? null}
                onOpen={(item) => onOpenProject({ projectId: item.id, kind: item.projectType ?? kind, seed: item })}
              />
            ))}
          </div>
          <div className="pcl-loadMoreRow">
            {search.hasMore ? (
              <button type="button" className="pcl-button pcl-button--outline" onClick={onLoadMore} disabled={search.loading}>
                {search.loading ? <Spinner label={t('search.loadMoreLoading')} /> : <Icon name="chevron" size={16} />}
                {search.loading ? t('search.loadMoreLoading') : t('search.loadMore')}
              </button>
            ) : <span className="pcl-endMark">{fill(t('footer.version'), { version: appVersion })}</span>}
          </div>
        </>
      )}
      </div>
    </section>
  );
}

function AddonSearchPanel({ t, lang, target, installed, aiAvailable, onOpenProject, onJobStarted }) {
  const [draft, setDraft] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [result, setResult] = React.useState(null);
  const [selected, setSelected] = React.useState(() => new Set());
  const [installing, setInstalling] = React.useState(false);
  const [confirming, setConfirming] = React.useState(false);

  const quickMods = React.useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const entry of installed ?? []) {
      if (entry.kind !== 'mod') continue;
      const name = String(entry.title ?? '').trim();
      if (!name) continue;
      const keyName = name.toLowerCase();
      if (seen.has(keyName)) continue;
      seen.add(keyName);
      list.push(name);
      if (list.length >= 8) break;
    }
    return list;
  }, [installed]);

  React.useEffect(() => {
    setResult(null);
    setSelected(new Set());
    setError(null);
    setConfirming(false);
    setBusy(false);
  }, [target?.gameDir, target?.versionId]);

  async function runSearch(rawText) {
    const value = String(rawText ?? '').trim();
    if (!value || busy || !aiAvailable) return;
    setBusy(true);
    setError(null);
    setConfirming(false);
    setResult(null);
    setSelected(new Set());
    try {
      const data = await api('/addons/search', { method: 'POST', body: { query: value } });
      setResult(data);
    } catch (cause) {
      setError(errorText(t, cause));
    } finally {
      setBusy(false);
    }
  }

  async function installSelected() {
    if (!result?.searchId || selected.size === 0 || installing) return;
    setInstalling(true);
    setError(null);
    try {
      const started = await api('/addons/install', {
        method: 'POST',
        body: { searchId: result.searchId, projectIds: [...selected] },
      });
      onJobStarted?.(started);
      setResult(null);
      setSelected(new Set());
      setConfirming(false);
    } catch (cause) {
      setError(errorText(t, cause));
      setConfirming(false);
    } finally {
      setInstalling(false);
    }
  }

  function toggle(id) {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className={`pcl-aiPanel pcl-addonPanel ${aiAvailable ? 'is-ready' : 'is-local'}`}>
      <div className="pcl-aiHead">
        <span className="pcl-aiGlyph" aria-hidden="true"><Icon name="spark" size={16} /></span>
        <div className="pcl-aiHeadCopy">
          <strong>{t('ai.addonTitle')}</strong>
          <small>{aiAvailable ? t('ai.addonSubtitle') : t('ai.addonOffline')}</small>
        </div>
        <span className="pcl-aiStatus">{aiAvailable ? t('ai.online') : t('ai.localOnly')}</span>
      </div>
      <form className="pcl-aiForm" onSubmit={(event) => { event.preventDefault(); void runSearch(draft); }}>
        <label className="pcl-aiField">
          <span className="pcl-srOnly">{t('ai.addonPlaceholder')}</span>
          <Icon name="search" size={15} />
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={t('ai.addonPlaceholder')}
            disabled={!aiAvailable || busy}
            maxLength={300}
            autoComplete="off"
          />
        </label>
        <button type="submit" className="pcl-button pcl-button--ink pcl-button--sm" disabled={!aiAvailable || busy || !draft.trim()}>
          {busy ? <Spinner /> : <Icon name="spark" size={15} />}
          {busy ? t('ai.addonSearching') : t('ai.addonButton')}
        </button>
      </form>
      {aiAvailable && quickMods.length > 0 ? (
        <div className="pcl-addonQuick">
          <span>{t('ai.addonQuick')}</span>
          {quickMods.map((name) => (
            <button
              key={name}
              type="button"
              className="pcl-addonChip"
              disabled={busy}
              onClick={() => {
                const text = fill(t('ai.addonQuickSuffix'), { name });
                setDraft(text);
                void runSearch(text);
              }}
            >
              {name}
            </button>
          ))}
        </div>
      ) : null}
      {error ? <p className="pcl-aiError" role="alert">{fill(t('ai.addonError'), { message: error })}</p> : null}
      {busy ? <div aria-label={t('ai.addonSearching')}><SkeletonCards count={3} /></div> : null}
      {!busy && result ? (
        <div className="pcl-addonResults">
          <div className="pcl-addonResultHead">
            <strong>{fill(t('ai.addonFound'), { name: result.baseMod?.name ?? '', n: result.addons?.length ?? 0 })}</strong>
            <p>{fill(t('ai.addonSummary'), { summary: result.summaryZh ?? '' })}</p>
          </div>
          {result.searchQueries?.length ? (
            <div className="pcl-aiKeywords">
              <span className="pcl-addonQuickLabel">{t('ai.addonQueries')}</span>
              {result.searchQueries.map((keyword) => <code key={keyword}>{keyword}</code>)}
            </div>
          ) : null}
          {result.planError ? <p className="pcl-aiError">{fill(t('ai.addonPlanError'), { message: result.planError })}</p> : null}
          {result.summarizeError ? <p className="pcl-aiError">{fill(t('ai.addonSummarizeError'), { message: result.summarizeError })}</p> : null}
          {result.searchErrors?.length ? <p className="pcl-aiError">{fill(t('ai.addonSearchErrors'), { n: result.searchErrors.length })}</p> : null}
          {(result.addons?.length ?? 0) === 0 ? (
            <EmptyState title={t('ai.addonNoResult')} body={t('ai.addonSafety')} label={t('ai.addonTitle')} />
          ) : (
            <>
              <div className="pcl-addonToolbar">
                <span>{fill(t('ai.addonSelected'), { n: selected.size })}</span>
                <div>
                  <button type="button" className="pcl-button pcl-button--subtle pcl-button--sm" onClick={() => setSelected(new Set(result.addons.map((item) => item.id)))}>{t('ai.addonSelectAll')}</button>
                  <button type="button" className="pcl-button pcl-button--subtle pcl-button--sm" onClick={() => setSelected(new Set())}>{t('ai.addonClear')}</button>
                </div>
              </div>
              <div className="pcl-addonGrid">
                {result.addons.map((addon) => {
                  const checked = selected.has(addon.id);
                  const openDetail = () => onOpenProject?.({ projectId: addon.id, kind: 'mod', seed: { ...addon, projectType: 'mod' } });
                  return (
                    <article key={addon.id} className={`pcl-addonCard ${checked ? 'is-checked' : ''}`}>
                      <div className="pcl-addonCardTop">
                        <label className="pcl-addonCheck">
                          <input type="checkbox" checked={checked} onChange={() => toggle(addon.id)} aria-label={addon.title} />
                          <ProjectIcon title={addon.title} iconUrl={addon.iconUrl} kind="mod" />
                        </label>
                        <div className="pcl-addonCardHeading">
                          <button type="button" className="pcl-cardTitle" onClick={openDetail}>{addon.title}</button>
                          <small>{fill(t('detail.by'), { author: addon.author || '—' })} · <Icon name="download" size={11} /> {formatNumber(addon.downloads)}</small>
                        </div>
                      </div>
                      <div className="pcl-addonBadges">
                        <Pill tone="success"><Icon name="check" size={12} /> {fill(t('ai.addonCompatible'), { mc: result.minecraftVersion, loader: loaderLabel(result.loader) })}</Pill>
                        {addon.versionNumber ? <Pill tone="neutral">{fill(t('ai.addonVersion'), { version: addon.versionNumber })}</Pill> : null}
                        {addon.sourceLabel ? <span className="pcl-tag">{addon.sourceLabel}</span> : null}
                      </div>
                      <div className="pcl-addonBlock">
                        <strong>{t('ai.addonTakeaway')}</strong>
                        <p>{addon.summaryZh}</p>
                      </div>
                      {addon.highlightsZh?.length ? (
                        <div className="pcl-addonBlock">
                          <strong>{t('ai.addonHighlights')}</strong>
                          <ul className="pcl-addonList">{addon.highlightsZh.map((line, idx) => <li key={idx}>{line}</li>)}</ul>
                        </div>
                      ) : null}
                      <div className="pcl-addonBlock">
                        <strong>{t('ai.addonCompat')}</strong>
                        <p>{addon.compatibilityNoteZh}</p>
                      </div>
                      <div className="pcl-addonDeps">
                        {addon.requires?.length
                          ? fill(t('ai.addonDepends'), { deps: addon.requires.map((dep) => dep.title).join('、') })
                          : t('ai.addonNoDepends')}
                      </div>
                      <div className="pcl-addonCardFooter">
                        <button type="button" className="pcl-cardAction" onClick={openDetail}>
                          {t('ai.addonDetail')} <Icon name="arrow" size={15} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
              {confirming ? (
                <div className="pcl-addonConfirm" role="alertdialog" aria-label={fill(t('ai.addonConfirmTitle'), { n: selected.size })}>
                  <strong>{fill(t('ai.addonConfirmTitle'), { n: selected.size })}</strong>
                  <p>{fill(t('ai.addonConfirmBody'), { mc: result.minecraftVersion, loader: loaderLabel(result.loader) })}</p>
                  <div className="pcl-addonToolbar">
                    <button type="button" className="pcl-button pcl-button--ink pcl-button--sm" disabled={installing} onClick={() => void installSelected()}>
                      {installing ? <Spinner /> : <Icon name="download" size={14} />}{t('ai.addonConfirm')}
                    </button>
                    <button type="button" className="pcl-button pcl-button--subtle pcl-button--sm" disabled={installing} onClick={() => setConfirming(false)}>{t('ai.addonCancel')}</button>
                  </div>
                </div>
              ) : (
                <div className="pcl-addonToolbar pcl-addonToolbar--bottom">
                  <span>{fill(t('ai.addonSelected'), { n: selected.size })}</span>
                  <button type="button" className="pcl-button pcl-button--ink pcl-button--sm" disabled={selected.size === 0} onClick={() => setConfirming(true)}>
                    <Icon name="download" size={15} />{fill(t('ai.addonInstall'), { n: selected.size })}
                  </button>
                </div>
              )}
              <p className="pcl-aiNote">{t('ai.addonSafety')}</p>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}

function WorldImportPanel({ t, target, installed, onImport, onRequestRemove, jobBusy }) {
  const [mode, setMode] = React.useState('url');
  const [url, setUrl] = React.useState('');
  const [path, setPath] = React.useState('');
  const [name, setName] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState(null);

  async function submit(event) {
    event.preventDefault();
    setError(null);
    const payload = { name: name.trim() || undefined };
    if (mode === 'url') {
      if (!url.trim()) {
        setError(t('world.urlRequired'));
        return;
      }
      payload.url = url.trim();
    } else {
      if (!path.trim()) {
        setError(t('world.pathRequired'));
        return;
      }
      payload.localPath = path.trim();
    }
    setBusy(true);
    try {
      const started = await onImport(payload);
      if (started) {
        setUrl('');
        setPath('');
        setName('');
      }
    } catch (cause) {
      setError(errorText(t, cause));
    } finally {
      setBusy(false);
    }
  }

  const disabled = busy || jobBusy || !target.configured;
  return (
    <div className="pcl-worldLayout">
      <div className="pcl-worldIntro">
        <p className="pcl-microEyebrow">{t('world.eyebrow')}</p>
        <h2 className="pcl-panelTitle" id="pcl-world-heading">{t('world.title')}</h2>
        <p className="pcl-panelLead">{t('world.body')}</p>
        <ul className="pcl-ruleList">
          <li><span><Icon name="check" size={14} /></span>{t('world.rule1')}</li>
          <li><span><Icon name="check" size={14} /></span>{t('world.rule2')}</li>
          <li><span><Icon name="check" size={14} /></span>{t('world.rule3')}</li>
        </ul>
        <div className="pcl-note pcl-note--safe">
          <span className="pcl-noteIcon"><Icon name="shield" size={18} /></span>
          <div>
            <strong>{t('world.noteTitle')}</strong>
            <p>{t('world.noteBody')}</p>
          </div>
        </div>
      </div>
      <div className="pcl-worldSide">
        <form className="pcl-formCard" onSubmit={submit}>
          <div className="pcl-segmented" role="tablist" aria-label={t('world.import')}>
            <button type="button" role="tab" aria-selected={mode === 'url'} className={mode === 'url' ? 'is-active' : ''} onClick={() => setMode('url')}>
              <Icon name="download" size={16} />{t('world.tabUrl')}
            </button>
            <button type="button" role="tab" aria-selected={mode === 'local'} className={mode === 'local' ? 'is-active' : ''} onClick={() => setMode('local')}>
              <Icon name="folder" size={16} />{t('world.tabLocal')}
            </button>
          </div>
          {mode === 'url' ? (
            <label className="pcl-field">
              <span className="pcl-fieldLabel">{t('world.urlLabel')}</span>
              <input type="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder={t('world.urlPlaceholder')} autoComplete="off" spellCheck="false" />
            </label>
          ) : (
            <label className="pcl-field">
              <span className="pcl-fieldLabel">{t('world.pathLabel')}</span>
              <input type="text" value={path} onChange={(event) => setPath(event.target.value)} placeholder={t('world.pathPlaceholder')} autoComplete="off" spellCheck="false" />
            </label>
          )}
          <label className="pcl-field">
            <span className="pcl-fieldLabel">{t('world.nameLabel')}</span>
            <input type="text" value={name} onChange={(event) => setName(event.target.value)} placeholder={t('world.namePlaceholder')} maxLength={80} autoComplete="off" />
          </label>
          {error ? <p className="pcl-inlineError" role="alert">{error}</p> : null}
          {!target.configured ? <p className="pcl-inlineHint">{t('common.needTarget')}</p> : null}
          <button type="submit" className="pcl-button pcl-button--ink pcl-submitWide" disabled={disabled}>
            {busy ? <Spinner /> : <Icon name="upload" size={17} />}
            {busy ? t('world.importing') : t('world.import')}
          </button>
          <p className="pcl-formFootnote">{t('world.updateNote')}</p>
        </form>
        <div className="pcl-worldInstalled">
          <div className="pcl-subhead">
            <h3>{t('world.installedTitle')}</h3>
            <span className="pcl-countBadge">{installed.length}</span>
          </div>
          {installed.length === 0 ? <p className="pcl-quietText">{t('world.none')}</p> : (
            <ul className="pcl-compactList">
              {installed.map((entry) => (
                <li key={entry.id}>
                  <span className="pcl-compactGlyph pcl-kind-world"><Icon name="map" size={16} /></span>
                  <span className="pcl-compactCopy"><strong>{entry.title}</strong><small>{entry.relativePath}</small></span>
                  <button type="button" className="pcl-iconButton pcl-iconButton--danger" onClick={() => onRequestRemove(entry)} aria-label={t('installed.remove')} disabled={jobBusy}>
                    <Icon name="trash" size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

const INVENTORY_KEYS = [
  ['mods', 'mod', 'mods'],
  ['shaders', 'shader', 'shaderpacks'],
  ['resourcepacks', 'resourcepack', 'resourcepacks'],
  ['worlds', 'world', 'worlds'],
];

function InstalledView({ t, lang, installed, inventory, target, onRemove, onEditGitHub, onGoDiscover, busy, adopting, onAdopt }) {
  const [filter, setFilter] = React.useState('all');
  const filtered = filter === 'all' ? installed : installed.filter((entry) => entry.kind === filter);
  const kindsPresent = KINDS.filter((kind) => kind !== 'world' || installed.some((entry) => entry.kind === 'world') || target.valid);
  const totalFiles = INVENTORY_KEYS.reduce((sum, [key]) => sum + (inventory?.[key]?.total ?? 0), 0);
  const trackedFiles = INVENTORY_KEYS.reduce((sum, [key]) => sum + (inventory?.[key]?.tracked ?? 0), 0);
  const packCount = installed.filter((entry) => entry.kind === 'modpack').length;
  return (
    <section className="pcl-section" aria-labelledby="pcl-installed-heading">
      <div className="pcl-panelHead">
        <div>
          <p className="pcl-microEyebrow">{t('installed.eyebrow')}</p>
          <h2 className="pcl-panelTitle" id="pcl-installed-heading">{t('installed.title')}</h2>
          <p className="pcl-panelLead">{fill(t('installed.summary'), { count: installed.length })}</p>
        </div>
        <div className="pcl-panelHeadActions">
          {target.valid ? (
            <button type="button" className="pcl-button pcl-button--outline" onClick={onAdopt} disabled={busy || adopting} title={t('installed.adoptHint')}>
              {adopting ? <Spinner /> : <Icon name="search" size={16} />}
              {adopting ? t('installed.adopting') : t('installed.adopt')}
            </button>
          ) : null}
          <button type="button" className="pcl-button pcl-button--outline" onClick={onGoDiscover}>
            <Icon name="cube" size={16} />{t('installed.emptyCta')}
          </button>
        </div>
      </div>
      {target.valid ? (
        <div className="pcl-inventory">
          {INVENTORY_KEYS.map(([key, kind, dir]) => {
            const counts = inventory?.[key] ?? { total: 0, tracked: 0 };
            return (
              <div className="pcl-inventoryCell" key={key}>
                <span className={`pcl-inventoryGlyph pcl-kind-${kind}`}><KindIcon kind={kind} size={18} /></span>
                <span className="pcl-inventoryCopy">
                  <strong>{t(`kind.${kind}`)}</strong>
                  <small>{dir}/</small>
                </span>
                <span className="pcl-inventoryNum">{counts.tracked}<em>/{counts.total}</em></span>
              </div>
            );
          })}
        </div>
      ) : null}
      <div className="pcl-filterPills" role="group" aria-label={t('tabs.installed')}>
        <button type="button" className={filter === 'all' ? 'is-active' : ''} onClick={() => setFilter('all')}>{t('installed.filterAll')} <span>{installed.length}</span></button>
        {kindsPresent.map((kind) => (
          <button type="button" key={kind} className={filter === kind ? 'is-active' : ''} onClick={() => setFilter(kind)}>
            {t(`kind.${kind}`)} <span>{installed.filter((entry) => entry.kind === kind).length}</span>
          </button>
        ))}
      </div>
      {installed.length === 0 ? (
        <EmptyState title={t('installed.emptyTitle')} body={t('installed.emptyBody')} label={t('installed.emptyTitle')}>
          <button type="button" className="pcl-button pcl-button--ink" onClick={onGoDiscover}>{t('installed.emptyCta')}</button>
        </EmptyState>
      ) : filtered.length === 0 ? (
        <p className="pcl-quietText pcl-quietText--center">{t('installed.emptyBody')}</p>
      ) : (
        <div className="pcl-installList">
          {filtered.map((entry, index) => {
            const version = entry.versionNumber ?? entry.versionName;
            const source = entry.source === 'url' ? t('installed.sourceUrl') : entry.source === 'local' ? t('installed.sourceLocal') : entry.source === 'curseforge' ? t('installed.sourceCurseForge') : t('installed.sourceModrinth');
            return (
              <article className={`pcl-installRow pcl-kind-${entry.kind} ${!entry.exists ? 'is-missing' : ''}`} key={entry.id} style={{ '--pcl-stagger': Math.min(index, 10) }}>
                <span className="pcl-installGlyph"><KindIcon kind={entry.kind} size={20} /></span>
                <div className="pcl-installMain">
                  <div className="pcl-installTitleLine">
                    <span className="pcl-installTitle">{entry.title}</span>
                    <Pill tone="neutral">{kindLabel(t, entry.kind)}</Pill>
                    {entry.externalSource?.type === 'github-release' ? (
                      <Pill tone="success">{fill(t('installed.githubBound'), { repo: `${entry.externalSource.owner}/${entry.externalSource.repo}` })}</Pill>
                    ) : null}
                    {!entry.exists ? <Pill tone="danger">{t('installed.missing')}</Pill> : null}
                  </div>
                  <div className="pcl-installMeta">
                    {version ? <span>{fill(t('installed.versionLabel'), { version })}</span> : null}
                    <span>{source}</span>
                    {entry.updatedAt ? <span>{fill(t('installed.installedAt'), { date: formatDate(entry.updatedAt, lang) })}</span> : null}
                    {entry.fileSize ? <span>{formatBytes(entry.fileSize)}</span> : null}
                  </div>
                  <code className="pcl-pathCode">{entry.relativePath}</code>
                </div>
                <div className="pcl-installActions">
                  {entry.kind === 'mod' && entry.source === 'local' && onEditGitHub ? (
                    <button type="button" className="pcl-button pcl-button--outline pcl-button--sm" onClick={() => onEditGitHub(entry)} disabled={busy}>
                      <Icon name="sliders" size={14} />{entry.externalSource ? t('installed.githubEdit') : t('installed.githubSource')}
                    </button>
                  ) : null}
                  <button type="button" className="pcl-button pcl-button--dangerQuiet" onClick={() => onRemove(entry)} disabled={busy}>
                    <Icon name="trash" size={15} />{t('installed.remove')}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {target.valid && inventory ? (
        <p className="pcl-inventoryNote">
          <Icon name="info" size={15} />
          {fill(t('installed.inventory'), { total: totalFiles, tracked: trackedFiles })}
          {packCount > 0 ? ` ${fill(t('installed.inventoryPacks'), { count: packCount })}` : ''}
        </p>
      ) : null}
    </section>
  );
}

function updateReasonText(t, reason) {
  const value = String(reason ?? '');
  if (value.startsWith('http-')) return `${t('updateReason.http')} (${value.slice(5)})`;
  const key = `updateReason.${value}`;
  const translated = t(key);
  return translated !== key ? translated : (value || '—');
}

function updateWarningText(t, warning) {
  const key = `warning.${warning.code}`;
  const translated = t(key);
  return translated !== key ? translated : (warning.message ?? warning.code ?? '');
}

function UpdatesView({ t, lang, target, updatesData, checking, onCheck, onRequestApply, onRestoreSnapshot, snapshots = [], crashDiagnosis = null, diagnosingCrash = false, onDiagnoseCrash, busy }) {
  const [selected, setSelected] = React.useState(() => new Set(updatesData?.updates?.map((item) => item.entryId) ?? []));
  const updateIdsKey = (updatesData?.updates ?? []).map((item) => item.entryId).join(',');
  React.useEffect(() => {
    setSelected(new Set(updatesData?.updates?.map((item) => item.entryId) ?? []));
  }, [updatesData?.checkedAt, updateIdsKey]);
  const updates = updatesData?.updates ?? [];
  const allSelected = updates.length > 0 && updates.every((item) => selected.has(item.entryId));
  function toggle(id) {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(updates.map((item) => item.entryId)));
  }
  const pendingCount = updates.filter((item) => selected.has(item.entryId)).length;
  const skipped = updatesData?.skipped ?? [];
  const warnings = updatesData?.warnings ?? [];
  const unresolvedChecks = skipped.length + warnings.length;
  const uncertain = unresolvedChecks > 0;
  return (
    <section className="pcl-section" aria-labelledby="pcl-updates-heading">
      <div className="pcl-panelHead">
        <div>
          <p className="pcl-microEyebrow">{t('updates.eyebrow')}</p>
          <h2 className="pcl-panelTitle" id="pcl-updates-heading">{t('updates.title')}</h2>
          <p className="pcl-panelLead">{t('updates.body')}</p>
          <p className="pcl-panelLead">{t('updates.cacheHint')}</p>
        </div>
        <button type="button" className="pcl-button pcl-button--ink" onClick={onCheck} disabled={checking || busy || !target.valid}>
          {checking ? <Spinner /> : <Icon name="refresh" size={16} />}
          {checking ? t('updates.checking') : t('updates.check')}
        </button>
      </div>
      {updatesData?.packScans?.length > 0 ? (
        <div className="pcl-packScans" aria-label={t('updates.packScansLabel')}>
          <span className="pcl-packScansLabel">{t('updates.packScansLabel')}</span>
          {updatesData.packScans.map((scan) => (
            <span className="pcl-packScanChip" key={scan.entryId} title={scan.title}>
              <strong>{scan.title}</strong>
              {fill(t('updates.packScanCounts'), { identified: scan.identified, total: scan.scanned, updates: scan.updates })}
            </span>
          ))}
        </div>
      ) : null}
      {!target.valid ? (
        <div className="pcl-callout pcl-callout--warn"><Icon name="info" size={18} /><span>{t('updates.noTarget')}</span></div>
      ) : null}
      {checking && !updatesData ? (
        <div className="pcl-checking" aria-busy="true">
          <div className="pcl-checkingHead"><Spinner label={t('updates.checking')} /><span>{t('updates.checking')}</span></div>
          <div className="pcl-updateSkeletonList" aria-hidden="true">
            {[0, 1, 2].map((index) => (
              <div className="pcl-updateSkeleton" key={index} style={{ '--pcl-stagger': index }}>
                <span className="pcl-skeleton pcl-updateSkelCheck" />
                <div className="pcl-updateSkelBody">
                  <span className="pcl-skeleton pcl-updateSkelTitle" />
                  <span className="pcl-skeleton pcl-updateSkelMeta" />
                  <span className="pcl-skeleton pcl-updateSkelLine" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : !updatesData ? (
        <EmptyState title={t('updates.needCheck')} label={t('updates.check')} />
      ) : updates.length === 0 ? (
        <>
          <div className={`pcl-updatesHeadline ${uncertain ? 'is-uncertain' : ''}`}>
            <span className="pcl-bigTick"><Icon name={uncertain ? 'info' : 'check'} size={24} /></span>
            <div>
              <h3>{uncertain ? t('updates.noneCheckedTitle') : t('updates.noneTitle')}</h3>
              <p>{uncertain ? t('updates.noneCheckedBody') : t('updates.noneBody')}</p>
              <small>{fill(t('updates.lastChecked'), { date: formatDate(updatesData.checkedAt, lang) })}</small>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="pcl-updatesBar">
            <div>
              <strong>{fill(t('updates.available'), { n: updates.length })}</strong>
              <small>{fill(t('updates.lastChecked'), { date: formatDate(updatesData.checkedAt, lang) })}</small>
            </div>
            <button type="button" className="pcl-button pcl-button--quiet" onClick={toggleAll} disabled={busy}>{allSelected ? t('updates.clearAll') : t('updates.selectAll')}</button>
          </div>
          <div className="pcl-updateList">
            {updates.map((item, index) => {
              const checked = selected.has(item.entryId);
              const cleanChangelog = item.changelog ? formatChangelogPreview(item.changelog) : '';
              return (
                <label className={`pcl-updateRow pcl-kind-${item.kind} ${checked ? 'is-selected' : ''}`} key={item.entryId} style={{ '--pcl-stagger': Math.min(index, 10) }}>
                  <input type="checkbox" checked={checked} onChange={() => toggle(item.entryId)} />
                  <span className="pcl-checkBox" aria-hidden="true"><Icon name="check" size={13} /></span>
                  <span className="pcl-updateMain">
                    <span className="pcl-updateTitleLine">
                      <strong>{item.title}</strong>
                      <Pill tone="neutral">{kindLabel(t, item.kind)}</Pill>
                      {item.packTitle ? <Pill tone="neutral">{fill(t('updates.inPack'), { title: item.packTitle })}</Pill> : null}
                      {item.source === 'github' ? <Pill tone="neutral">GitHub</Pill> : null}
                      <Pill tone={item.versionType === 'release' ? 'success' : 'warn'}>{channelLabel(t, item.versionType)}</Pill>
                    </span>
                    <span className="pcl-versionSwap">
                      <span>{item.currentVersionNumber ?? '—'}</span>
                      <Icon name="arrow" size={15} />
                      <strong>{item.newVersionNumber ?? item.newVersionName}</strong>
                    </span>
                    {cleanChangelog ? <p className="pcl-changelog">{cleanChangelog}</p> : <p className="pcl-changelog is-empty">{t('updates.changelogEmpty')}</p>}
                  </span>
                </label>
              );
            })}
          </div>
          <div className="pcl-updatesFooter">
            <span>{pendingCount}/{updates.length}</span>
            <button
              type="button"
              className="pcl-button pcl-button--ink"
              disabled={pendingCount === 0 || busy}
              onClick={() => onRequestApply(updates.filter((item) => selected.has(item.entryId)).map((item) => item.entryId))}
            >
              <Icon name="download" size={16} />{fill(t('updates.applySelected'), { n: pendingCount })}
            </button>
          </div>
        </>
      )}
      {updatesData && unresolvedChecks > 0 ? (
        <section className="pcl-skippedBox" aria-label={t('updates.skippedTitle')}>
          <h3><Icon name="info" size={15} />{t('updates.skippedTitle')}</h3>
          <ul>
            {skipped.map((item, index) => (
              <li key={`${item.entryId ?? index}-skip`}>
                <strong>{item.title ?? item.entryId ?? '—'}</strong>
                <span>{updateReasonText(t, item.reason)}</span>
              </li>
            ))}
            {warnings.map((warning, index) => (
              <li key={`${warning.entryId ?? index}-warning`}>
                <strong>{warning.title ?? t('updates.checkFailed')}</strong>
                <span>{updateWarningText(t, warning)}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section className="pcl-crashBox" aria-labelledby="pcl-crash-heading">
        <div className="pcl-crashHead">
          <div>
            <h3 id="pcl-crash-heading"><Icon name="warning" size={15} />{t('crash.title')}</h3>
            <p>{t('crash.body')}</p>
          </div>
          <div className="pcl-crashHeadActions">
            <Pill tone="neutral">{t('crash.readOnlyBadge')}</Pill>
            <button
              type="button"
              className="pcl-button pcl-button--outline"
              disabled={!target.valid || diagnosingCrash || busy}
              onClick={() => onDiagnoseCrash?.()}
            >
              {diagnosingCrash ? <Spinner /> : <Icon name="search" size={15} />}
              {diagnosingCrash ? t('crash.running') : t('crash.action')}
            </button>
          </div>
        </div>
        {crashDiagnosis ? (
          <div className="pcl-crashResult">
            {crashDiagnosis.reason === 'no-update-snapshot' ? (
              <p className="pcl-quietText">{t('crash.noSnapshot')}</p>
            ) : !crashDiagnosis.found ? (
              <p className="pcl-quietText">{fill(t('crash.noFindings'), { count: crashDiagnosis.reportsChecked?.length ?? 0 })}</p>
            ) : (
              <>
                <p className="pcl-crashSummary">
                  {fill(t('crash.findingsSummary'), {
                    count: crashDiagnosis.findings?.length ?? 0,
                    reports: crashDiagnosis.reportsChecked?.length ?? 0,
                  })}
                </p>
                <ul className="pcl-crashFindings">
                  {(crashDiagnosis.findings ?? []).map((finding, idx) => (
                    <li className="pcl-crashFinding" key={`${finding.file}-${finding.line}-${idx}`}>
                      <div className="pcl-crashFindingTop">
                        <Pill tone={finding.confidence === 'high' ? 'danger' : 'warn'}>
                          {t(`crash.confidence.${finding.confidence || 'medium'}`)}
                        </Pill>
                        <Pill tone="neutral">{t(`crash.kind.${finding.kind || 'mixin-conflict'}`)}</Pill>
                        {finding.culpritModId ? (
                          <strong>{fill(t('crash.culprit'), { mod: finding.culpritModId })}</strong>
                        ) : null}
                        <span className="pcl-crashLoc">{fill(t('crash.location'), { file: finding.file, line: finding.line })}</span>
                      </div>
                      {finding.excerpt ? <code className="pcl-crashExcerpt">{finding.excerpt}</code> : null}
                      {finding.relatedUpdates?.length > 0 ? (
                        <small className="pcl-crashRelated">
                          {fill(t('crash.relatedUpdates'), {
                            mods: finding.relatedUpdates.map((u) => (u.version ? `${u.title} (${u.version})` : u.title)).join(', '),
                          })}
                        </small>
                      ) : null}
                    </li>
                  ))}
                </ul>
                {crashDiagnosis.recommendedRollbackSnapshotId ? (
                  <div className="pcl-callout pcl-callout--warn" role="status">
                    <Icon name="info" size={16} />
                    <span>{fill(t('crash.rollbackHint'), { id: crashDiagnosis.recommendedRollbackSnapshotId })}</span>
                  </div>
                ) : null}
              </>
            )}
          </div>
        ) : null}
      </section>
      <section className="pcl-snapshotsBox" aria-labelledby="pcl-snapshots-heading">
        <div className="pcl-snapshotsHead">
          <div>
            <h3 id="pcl-snapshots-heading"><Icon name="shield" size={15} />{t('snapshots.title')}</h3>
            <p>{t('snapshots.body')}</p>
          </div>
          <small>{t('updates.snapshotNote')}</small>
        </div>
        {snapshots.length === 0 ? (
          <p className="pcl-quietText">{t('snapshots.none')}</p>
        ) : (
          <ul className="pcl-snapshotList">
            {snapshots.map((snapshot) => (
              <li key={snapshot.id}>
                <span className="pcl-snapshotCopy">
                  <strong>{snapshot.label || t('snapshots.fallbackLabel')}</strong>
                  <small>{formatDate(snapshot.createdAt, lang)} · {fill(t('snapshots.meta'), { entries: snapshot.entryCount, files: snapshot.fileCount, size: formatBytes(snapshot.bytes) })}</small>
                </span>
                <button type="button" className="pcl-button pcl-button--outline" disabled={busy} onClick={() => onRestoreSnapshot(snapshot)}>
                  <Icon name="refresh" size={15} />{t('snapshots.rollback')}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}

export { CategoryTabs, DiscoverView, WorldImportPanel, InstalledView, UpdatesView };

function DownloadsView({ t, lang, jobs = [], loading = false, clearing = false, onRefresh, onClear }) {
  const activeCount = jobs.filter((job) => job.status === 'running' || job.status === 'queued').length;
  const doneCount = jobs.filter((job) => job.status === 'done').length;
  const errorCount = jobs.filter((job) => job.status === 'error').length;
  const hasFinished = doneCount + errorCount > 0;
  const stats = [
    ['active', activeCount, t('downloads.statActive')],
    ['done', doneCount, t('downloads.statDone')],
    ['error', errorCount, t('downloads.statFailed')],
    ['total', jobs.length, t('downloads.statTotal')],
  ];
  return (
    <section className="pcl-section" aria-labelledby="pcl-downloads-heading">
      <div className="pcl-panelHead">
        <div>
          <p className="pcl-microEyebrow">{t('downloads.eyebrow')}</p>
          <h2 className="pcl-panelTitle" id="pcl-downloads-heading">{t('downloads.title')}</h2>
          <p className="pcl-panelLead">{t('downloads.body')}</p>
        </div>
        <div className="pcl-panelHeadActions">
          <button type="button" className="pcl-button pcl-button--outline" onClick={onRefresh} disabled={loading}>
            {loading ? <Spinner /> : <Icon name="refresh" size={16} />}{t('downloads.refresh')}
          </button>
          <button type="button" className="pcl-button pcl-button--quiet" onClick={onClear} disabled={clearing || !hasFinished}>
            {t('downloads.clear')}
          </button>
        </div>
      </div>
      <div className="pcl-downloadStats">
        {stats.map(([keyName, value, label]) => (
          <div className={`pcl-downloadStat is-${keyName}`} key={keyName}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      {jobs.length === 0 ? (
        <EmptyState title={t('downloads.emptyTitle')} body={t('downloads.emptyBody')} label={t('downloads.emptyTitle')}>
          {loading ? <Spinner label={t('common.loading')} /> : null}
        </EmptyState>
      ) : (
        <div className="pcl-downloadList">
          {jobs.map((job, index) => {
            const progress = job.progress ?? {};
            const total = Number(progress.total) || 0;
            const current = Number(progress.current) || 0;
            const totalBytes = Number(progress.totalBytes) || 0;
            const bytes = Number(progress.bytes) || 0;
            const isDone = job.status === 'done';
            const isError = job.status === 'error';
            const isRunning = job.status === 'running' || job.status === 'queued';
            const phaseKey = progress.phaseKey ?? job.status;
            const byBytes = phaseKey === 'downloading' && totalBytes > 0;
            const rawPercent = byBytes ? (bytes / totalBytes) * 100 : total > 0 ? (current / total) * 100 : null;
            const percent = isDone ? 100 : rawPercent === null ? null : Math.max(0, Math.min(100, Math.round(rawPercent)));
            const phase = t(`job.phase.${phaseKey}`);
            const typeLabel = t(`job.type.${job.type}`);
            const activeItems = Array.isArray(progress.activeItems) ? progress.activeItems.filter(Boolean) : [];
            const itemText = activeItems.length > 1
              ? fill(t('job.parallel'), { count: activeItems.length, items: activeItems.slice(0, 2).join('、') })
              : progress.item ?? job.message ?? job.label;
            const processed = job.result?.installed?.length ?? job.result?.updated?.length ?? job.result?.removed?.length ?? null;
            const backupDir = job.result?.backupDir ?? progress.backupDir ?? null;
            const fallbackItems = Array.isArray(job.result?.updated) ? job.result.updated.filter((u) => u?.usedFallback) : [];
            const limitReached = Boolean(job.result?.solverStats?.limitReached);
            return (
              <article className={`pcl-downloadCard is-${job.status}`} key={job.id} style={{ '--pcl-stagger': Math.min(index, 10) }}>
                <div className="pcl-downloadHead">
                  <span className={`pcl-downloadGlyph is-${job.status}`} aria-hidden="true">
                    <Icon name={isError ? 'warning' : isDone ? 'check' : 'download'} size={17} />
                  </span>
                  <div className="pcl-downloadTitle">
                    <div>
                      <strong>{typeLabel}</strong>
                      <span className={`pcl-downloadStatus is-${job.status}`}>{t(`downloads.status.${job.status}`)}</span>
                    </div>
                    <small>{fill(t('downloads.currentItem'), { item: itemText })} · {formatDate(job.createdAt, lang)}</small>
                  </div>
                  {isRunning ? <Spinner /> : null}
                </div>
                <div
                  className={`pcl-progress ${percent === null && job.status === 'running' ? 'is-indeterminate' : ''} ${isError ? 'is-error' : ''}`}
                  role="progressbar"
                  aria-label={phase}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percent ?? undefined}
                >
                  <span style={percent === null ? undefined : { width: `${percent}%` }} />
                </div>
                <div className="pcl-downloadMeta">
                  <span>{phase}</span>
                  {total > 0 ? <span>{fill(t('job.progress'), { current: Math.min(current, total), total })}</span> : null}
                  {totalBytes > 0 ? <span>{formatBytes(bytes)} / {formatBytes(totalBytes)}</span> : (bytes > 0 ? <span>{formatBytes(bytes)}</span> : null)}
                  {percent !== null ? <span>{percent}%</span> : null}
                </div>
                {isError ? <p className="pcl-downloadError" role="alert"><Icon name="warning" size={14} />{job.error?.message ?? job.message}</p> : null}
                {!isError && processed !== null ? (
                  <p className="pcl-downloadResult">{fill(t('downloads.resultCount'), { count: processed })}</p>
                ) : null}
                {!isError && fallbackItems.length > 0 ? (
                  <p className="pcl-downloadFallback">
                    {fill(t('downloads.fallbackVersion'), {
                      items: fallbackItems.map((u) => (u.selectedVersionNumber ? `${u.title} (${u.selectedVersionNumber})` : u.title)).join('、'),
                    })}
                  </p>
                ) : null}
                {!isError && limitReached ? (
                  <p className="pcl-downloadLimitNote">
                    <Icon name="warning" size={13} />
                    {t('downloads.solverLimitReached')}
                  </p>
                ) : null}
                {backupDir ? <code className="pcl-downloadBackup" title={backupDir}>{backupDir}</code> : null}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export { DownloadsView };
