import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RAW_DATA } from './data';
import { describeGap } from './utils';
import BubbleMatrix from './components/BubbleMatrix';
import SankeyFlow from './components/SankeyFlow';
import NetworkGraph from './components/NetworkGraph';
import ConstraintAnalysis from './components/ConstraintAnalysis';
import GovernanceHeatmap from './components/GovernanceHeatmap';
import ResearchProgrammes, { PROGRAMME_COUNT, PROGRAMME_GAP_COUNT } from './components/ResearchProgrammes';
import AllGapsTable from './components/AllGapsTable';
import SummaryBar from './components/SummaryBar';
import GapCard from './components/GapCard';

const REPORT_URL = 'https://stacks.stanford.edu/file/druid:cv716pj4036/Technical%20Report%20on%20Mirror%20Bacteria%20Feasibility%20and%20Risks.pdf';
const CLTR_URL = 'https://www.longtermresilience.org/';

const VIEWS = [
  {
    key: 'bubble', label: 'Bubble matrix', card: true,
    title: 'Gaps by research answer quality and governance value',
    note: 'Each marker is one gap, placed in the cell for its two ratings. The order of markers inside a cell has no meaning.',
  },
  {
    key: 'sankey', label: 'Sankey flow', card: false,
    title: 'From chapter to risk category to recommendation',
    note: 'How the gaps in each chapter divide between the three risk categories, and how each category divides between recommended and not recommended.',
  },
  {
    key: 'network', label: 'Network graph', card: true,
    title: 'Gaps by chapter, with their cross-references',
    note: 'Each marker is one gap, grouped with the others from its chapter.',
  },
  {
    key: 'constraint', label: 'Constraint analysis', card: true,
    title: 'Evidence gaps by experimental constraint',
    note: 'Gaps grouped by their primary experimental limitation, largest group first.',
  },
  {
    key: 'heatmap', label: 'Chapter \u00d7 risk heatmap', card: false,
    title: 'Chapter by risk category, with the recommendation breakdown',
    note: 'Count of evidence gaps in each chapter and risk category.',
  },
  {
    key: 'programmes', label: 'Research programmes', card: false,
    title: 'Recommended research organised by lab programme',
    note: `How the ${PROGRAMME_GAP_COUNT} recommended evidence gaps cluster into ${PROGRAMME_COUNT} methodological programmes. A gap can sit under more than one programme.`,
  },
  {
    key: 'table', label: 'All gaps', card: false,
    title: `All ${RAW_DATA.length} evidence gaps`,
    note: 'Every gap in full, with its chapter and page in the Technical Report and the ratings used in the charts.',
  },
];

const viewFromHash = () => {
  const key = typeof window !== 'undefined' ? window.location.hash.replace('#', '') : '';
  return VIEWS.some(v => v.key === key) ? key : null;
};

function ExternalLink({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}<span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}

function Citation({ lower = false }) {
  return (
    <>
      {lower ? 'consolidated' : 'Consolidated'} by the <ExternalLink href={CLTR_URL}>Centre for Long-Term Resilience</ExternalLink> from
      the <em><ExternalLink href={REPORT_URL}>Technical Report on Mirror Bacteria: Feasibility and Risks</ExternalLink></em> (2024)
    </>
  );
}

// On narrow windows the detail card sits over the bottom of the window. After it has
// grown to show the focused gap, scroll so the focused marker is not hidden under it.
function keepClearOfCard(el) {
  requestAnimationFrame(() => {
    const card = document.querySelector('.gap-card');
    if (!card || !el.isConnected) return;
    const c = card.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const overlaps = r.bottom > c.top && r.top < c.bottom && r.right > c.left && r.left < c.right;
    if (overlaps && c.top > window.innerHeight / 3) window.scrollBy(0, r.bottom - c.top + 16);
  });
}

export default function App() {
  const [view, setView] = useState(() => viewFromHash() || 'bubble');
  const [hoverId, setHoverId] = useState(null);
  const [focusId, setFocusId] = useState(null);
  const [pinnedId, setPinnedId] = useState(null);
  const tabRefs = useRef({});

  const current = VIEWS.find(v => v.key === view);
  const shownId = hoverId ?? focusId ?? pinnedId;
  const shown = shownId != null ? RAW_DATA.find(d => d.id === shownId) : null;

  const selectView = useCallback(key => {
    setView(key);
    setHoverId(null);
    setFocusId(null);
    setPinnedId(null);
    if (window.history && window.history.replaceState) window.history.replaceState(null, '', `#${key}`);
  }, []);

  // A link such as /mirrorgaps/#network opens that tab.
  useEffect(() => {
    const onHash = () => { const key = viewFromHash(); if (key) setView(key); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Escape releases a pinned gap.
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') setPinnedId(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // What every marker needs to behave as a button that shows the detail card:
  // the card follows the pointer and keyboard focus, and a click or Enter pins it.
  const ui = useMemo(() => ({
    shownId,
    pinnedId,
    bind: (d, { native = false } = {}) => {
      const toggle = () => setPinnedId(p => (p === d.id ? null : d.id));
      const props = {
        'data-gap': d.id,
        'aria-label': describeGap(d),
        'aria-pressed': pinnedId === d.id,
        onMouseEnter: () => setHoverId(d.id),
        onMouseLeave: () => setHoverId(h => (h === d.id ? null : h)),
        onFocus: e => {
          if (!e.currentTarget.matches(':focus-visible')) return;
          setFocusId(d.id);
          keepClearOfCard(e.currentTarget);
        },
        onBlur: () => setFocusId(f => (f === d.id ? null : f)),
        onClick: toggle,
      };
      if (!native) {
        props.role = 'button';
        props.onKeyDown = e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
        };
      }
      return props;
    },
  }), [shownId, pinnedId]);

  const onTabKeyDown = e => {
    const i = VIEWS.findIndex(v => v.key === view);
    let j = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % VIEWS.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + VIEWS.length) % VIEWS.length;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = VIEWS.length - 1;
    if (j == null) return;
    e.preventDefault();
    const key = VIEWS[j].key;
    selectView(key);
    const el = tabRefs.current[key];
    if (el) el.focus();
  };

  return (
    <>
      <a className="cltr-skip" href="#main">Skip to content</a>

      <header className="site-header">
        <div className="site-header-inner">
          <a className="site-logo" href={CLTR_URL}>
            <img src="/brand/cltr-logo-navy.svg" alt="The Centre for Long-Term Resilience" width="168" height="40" />
          </a>
          <a href="/">All visualisations</a>
        </div>
      </header>

      <div className="page">
        <div className="intro">
          <p className="cltr-tag">Biosecurity · Data visualisation</p>
          <h1>Mirror life <em>evidence gaps</em></h1>
          <p className="subtitle">
            {RAW_DATA.length} evidence gaps, <Citation lower />.
          </p>
        </div>

        <main id="main" tabIndex={-1}>
          <p className="about">
            The research value, governance value, risk category, recommendation and constraint shown for each gap
            are CLTR’s own assessments. Page numbers refer to the Technical Report. The full list is in
            the <button type="button" className="text-button" onClick={() => selectView('table')}>All gaps</button> table.
          </p>

          <SummaryBar data={RAW_DATA} />

          <div className="tabs" role="tablist" aria-label="Views of the evidence gaps" onKeyDown={onTabKeyDown}>
            {VIEWS.map(v => (
              <button
                key={v.key}
                ref={el => { tabRefs.current[v.key] = el; }}
                type="button"
                role="tab"
                id={`tab-${v.key}`}
                className="tab"
                aria-selected={view === v.key}
                aria-controls={view === v.key ? `panel-${v.key}` : undefined}
                tabIndex={view === v.key ? 0 : -1}
                onClick={() => selectView(v.key)}
              >
                {v.label}
              </button>
            ))}
          </div>

          <section className="panel" role="tabpanel" id={`panel-${view}`} aria-labelledby={`tab-${view}`} tabIndex={0}>
            <h2>{current.title}</h2>
            <p className="panel-note">{current.note}</p>

            <div className={current.card ? 'view view--with-card' : 'view'}>
              <div className="view-main">
                {view === 'bubble' && <BubbleMatrix data={RAW_DATA} ui={ui} />}
                {view === 'sankey' && <SankeyFlow data={RAW_DATA} />}
                {view === 'network' && <NetworkGraph data={RAW_DATA} ui={ui} />}
                {view === 'constraint' && <ConstraintAnalysis data={RAW_DATA} ui={ui} />}
                {view === 'heatmap' && <GovernanceHeatmap data={RAW_DATA} />}
                {view === 'programmes' && <ResearchProgrammes data={RAW_DATA} />}
                {view === 'table' && <AllGapsTable data={RAW_DATA} />}
              </div>
              {current.card && (
                <GapCard gap={shown} pinned={shown != null && pinnedId === shown.id} onUnpin={() => setPinnedId(null)} />
              )}
            </div>
          </section>
        </main>

        <footer className="site-footer">
          <p>A project of the <ExternalLink href={CLTR_URL}>Centre for Long-Term Resilience</ExternalLink>.</p>
          <p><Citation />.</p>
          <p>Visualisation by <a href="https://www.fady.phd">Dr Paul-Enguerrand Fady</a>.</p>
        </footer>
      </div>
    </>
  );
}
