import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { RAW_DATA } from './data';
import { searchAgents } from './utils';
import {
  CATEGORY_KEYS, SOURCES, SOURCE_KEYS, SOURCE_LINKS, TOTAL_AGENTS,
  categoryLabel, agentsPhrase, joinList, countMatrix,
} from './theme';

import CountsTable from './components/CountsTable';
import SourceLists from './components/SourceLists';
import AgentTable from './components/AgentTable';
import SummaryStats from './components/SummaryStats';

const TABS = [
  { id: 'counts', label: 'Counts by category' },
  { id: 'lists', label: 'Agents by source list' },
  { id: 'agents', label: 'Agent table' },
  { id: 'summary', label: 'Summary' },
];

const FULL_COUNTS = countMatrix(RAW_DATA);

function tabFromHash() {
  const id = window.location.hash.replace('#', '');
  return TABS.some((t) => t.id === id) ? id : 'counts';
}

export default function App() {
  const [tab, setTab] = useState(tabFromHash);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const tabRefs = useRef({});
  const focusPanelTitle = useRef(false);

  // Agents matching the search box only (the counts table uses this, so it keeps its full shape).
  const searchedData = useMemo(() => searchAgents(RAW_DATA, searchTerm), [searchTerm]);

  // Agents matching the search box and both menus.
  const filteredData = useMemo(() => searchedData.filter((d) =>
    (categoryFilter === 'all' || d.category === categoryFilter) &&
    (sourceFilter === 'all' || d.regulationShort === sourceFilter)
  ), [searchedData, categoryFilter, sourceFilter]);

  const filtersActive = searchTerm.trim() !== '' || categoryFilter !== 'all' || sourceFilter !== 'all';

  const selectTab = useCallback((id) => {
    setTab(id);
    window.history.replaceState(null, '', `#${id}`);
  }, []);

  useEffect(() => {
    const onHash = () => setTab(tabFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // After a count is chosen in the counts table, move focus to the agent table heading.
  useEffect(() => {
    if (focusPanelTitle.current) {
      focusPanelTitle.current = false;
      const title = document.getElementById(`title-${tab}`);
      if (title) title.focus();
    }
  }, [tab, categoryFilter, sourceFilter]);

  const onTabKeyDown = (e) => {
    const i = TABS.findIndex((t) => t.id === tab);
    let next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % TABS.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    if (next === null) return;
    e.preventDefault();
    selectTab(TABS[next].id);
    tabRefs.current[TABS[next].id]?.focus();
  };

  const showInAgentTable = (category, source) => {
    setCategoryFilter(category);
    setSourceFilter(source);
    focusPanelTitle.current = true;
    selectTab('agents');
  };

  const clearFilters = () => {
    setSearchTerm('');
    setCategoryFilter('all');
    setSourceFilter('all');
  };

  const sourceNames = joinList(SOURCE_KEYS);
  const currentVersions = SOURCES.filter((s) => SOURCE_LINKS[s.key]);

  return (
    <>
      <a className="cltr-skip" href="#main">Skip to content</a>

      <header>
        <div className="site-strip">
          <div className="wrap site-strip-inner">
            <a className="logo-link" href="https://www.longtermresilience.org/">
              <img src="/brand/cltr-logo-navy.svg" alt="The Centre for Long-Term Resilience" width="168" height="40" />
            </a>
            <a href="/">All visualisations</a>
          </div>
        </div>
        <div className="wrap intro">
          <p className="cltr-tag">Biosecurity · Data explorer</p>
          <h1>
            Biological agents and toxins listed under <em>four UK regulatory frameworks</em>
          </h1>
          <p className="subtitle">
            Search and filter {TOTAL_AGENTS} agents collated by the Centre for Long-Term Resilience
            from {sourceNames}. This is a CLTR compilation made to support UK screening guidance
            implementation. It is not the official guidance.
          </p>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <div className="wrap">
          <form className="controls" role="search" aria-label="Filter agents" onSubmit={(e) => e.preventDefault()}>
            <div className="field field-search">
              <label htmlFor="agent-search">Search agents</label>
              <input
                id="agent-search"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Name, category or list"
                autoComplete="off"
              />
            </div>

            <div className="field">
              <label htmlFor="category-filter">Category</label>
              <select
                id="category-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All categories</option>
                {CATEGORY_KEYS.map((c) => (
                  <option key={c} value={c}>{categoryLabel(c)} ({FULL_COUNTS.byCategory[c]})</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="source-filter">Source list</label>
              <select
                id="source-filter"
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
              >
                <option value="all">All source lists</option>
                {SOURCES.map((s) => (
                  <option key={s.key} value={s.key}>{s.key} ({s.count})</option>
                ))}
              </select>
            </div>

            <div className="controls-status">
              <p role="status" aria-live="polite" aria-atomic="true">
                Showing <strong>{filteredData.length}</strong> of {agentsPhrase(TOTAL_AGENTS)}
              </p>
              {filtersActive && (
                <button type="button" className="button-quiet" onClick={clearFilters}>
                  Clear search and filters
                </button>
              )}
            </div>
          </form>

          <div className="tabs" role="tablist" aria-label="Views of the data" onKeyDown={onTabKeyDown}>
            {TABS.map((t) => (
              <button
                key={t.id}
                ref={(el) => { tabRefs.current[t.id] = el; }}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                className="tab"
                aria-selected={tab === t.id}
                aria-controls={`panel-${t.id}`}
                tabIndex={tab === t.id ? 0 : -1}
                onClick={() => selectTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {TABS.map((t) => (
            <section
              key={t.id}
              role="tabpanel"
              id={`panel-${t.id}`}
              aria-labelledby={`tab-${t.id}`}
              className="panel"
              tabIndex={0}
              hidden={tab !== t.id}
            >
              {tab === t.id && t.id === 'counts' && (
                <CountsTable
                  data={searchedData}
                  searchTerm={searchTerm.trim()}
                  category={categoryFilter}
                  source={sourceFilter}
                  onSelect={showInAgentTable}
                />
              )}
              {tab === t.id && t.id === 'lists' && (
                <SourceLists data={filteredData} filtersActive={filtersActive} />
              )}
              {tab === t.id && t.id === 'agents' && (
                <AgentTable data={filteredData} />
              )}
              {tab === t.id && t.id === 'summary' && (
                <SummaryStats data={filteredData} filtersActive={filtersActive} />
              )}
            </section>
          ))}
        </div>
      </main>

      <footer className="site-footer">
        <div className="wrap">
          <p>
            A project of <a href="https://www.longtermresilience.org/">the Centre for Long-Term Resilience</a>.
            Collated by CLTR to support UK screening guidance implementation.
            Visualisation by <a href="https://www.fady.phd">Dr Paul-Enguerrand Fady</a>.
          </p>
          <p>Sources, with the edition or year recorded in the dataset:</p>
          <ul>
            {SOURCES.map((s) => (
              <li key={s.key}>{s.fullName}: {agentsPhrase(s.count)}</li>
            ))}
          </ul>
          <p>
            These lists are amended from time to time, so the current versions can differ from the
            editions used here.
            {currentVersions.length > 0 && ' For the current text, see '}
            {currentVersions.map((s, i) => (
              <React.Fragment key={s.key}>
                {i > 0 && (i === currentVersions.length - 1 ? ' and ' : ', ')}
                <a href={SOURCE_LINKS[s.key].url}>{SOURCE_LINKS[s.key].label}</a>
              </React.Fragment>
            ))}
            {currentVersions.length > 0 && '.'}
          </p>
        </div>
      </footer>
    </>
  );
}
