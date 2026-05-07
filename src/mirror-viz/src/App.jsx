import React, { useState, useEffect } from 'react';
import { RAW_DATA } from './data';
import BubbleMatrix from './components/BubbleMatrix';
import SankeyFlow from './components/SankeyFlow';
import NetworkGraph from './components/NetworkGraph';
import ConstraintAnalysis from './components/ConstraintAnalysis';
import GovernanceHeatmap from './components/GovernanceHeatmap';
import ResearchProgrammes from './components/ResearchProgrammes';
import SummaryBar from './components/SummaryBar';

const VIEWS = [
  { key: 'bubble', label: 'Bubble Matrix' },
  { key: 'sankey', label: 'Sankey Flow' },
  { key: 'network', label: 'Network Graph' },
  { key: 'constraint', label: 'Constraint Analysis' },
  { key: 'heatmap', label: 'Chapter \u00d7 Risk Heatmap' },
  { key: 'programmes', label: 'Research Programmes' },
];

const SUBTITLES = {
  bubble: '\u25cb = Recommended   \u25a0 = Not recommended   |   Colour = DURC risk category   |   Solid outline = High Priority   Dashed outline = Low Priority',
  sankey: 'Flow: Chapter \u2192 Risk Category \u2192 Recommendation',
  network: 'Nodes coloured by chapter. Edges = explicit cross-references. Clusters outlined. Solid outline = High Priority rec. Dashed = Low Priority rec.',
  constraint: 'Gaps grouped by primary experimental limitation. Solid outline = High Priority rec. Dashed = Low Priority rec. Colour = DURC risk.',
  heatmap: 'Count of evidence gaps per chapter \u00d7 risk category. Mini bars show recommendation breakdown.',
  programmes: '',
};

export default function App() {
  const [view, setView] = useState('bubble');
  const [hoverId, setHoverId] = useState(null);
  const [isDark, setIsDark] = useState(false);

  const hovered = hoverId ? RAW_DATA.find(d => d.id === hoverId) : null;

  useEffect(() => { document.body.style.background = isDark ? '#1a1b2e' : '#fff'; }, [isDark]);

  const t = isDark
    ? { bg: '#1a1b2e', card: '#22243a', cardBorder: '#333650', text: '#d8d8e8', textMuted: '#8888a0', textFaint: '#555568', heading: '#eee', tabBg: '#252840', tabBorder: '#333650', tabActive: '#3498db', hoverCard: '#252840', hoverBorder: '#3a3d55' }
    : { bg: '#fff', card: '#fff', cardBorder: '#e0e0e0', text: '#333', textMuted: '#777', textFaint: '#bbb', heading: '#1a1a2e', tabBg: '#f5f5f5', tabBorder: '#ddd', tabActive: '#3498db', hoverCard: '#f8f9fa', hoverBorder: '#ddd' };

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', background: t.bg, color: t.text, minHeight: '100vh', padding: '24px 32px' }}>
      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, margin: '0 0 4px', color: t.heading }}>
            Mirror Life Evidence Gaps
          </h1>
          <p style={{ fontSize: 13, color: t.textMuted, margin: '0 0 14px' }}>
            Consolidated by the <a href="https://www.longtermresilience.org/" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>Centre for Long-Term Resilience</a> from the <em><a href="https://stacks.stanford.edu/file/druid:cv716pj4036/Technical%20Report%20on%20Mirror%20Bacteria%20Feasibility%20and%20Risks.pdf" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>Technical Report on Mirror Bacteria: Feasibility and Risks</a></em> (2024)
          </p>
        </div>
        <button
          onClick={() => setIsDark(d => !d)}
          style={{
            padding: '6px 14px', fontSize: 12, fontWeight: 600, cursor: 'pointer',
            border: `1px solid ${t.tabBorder}`, borderRadius: 6,
            background: isDark ? '#222' : '#f0f0f0', color: t.text,
          }}
        >
          {isDark ? '\u2600\ufe0f Light' : '\u{1f319} Dark'}
        </button>
      </div>

      <SummaryBar data={RAW_DATA} isDark={isDark} showRecLegend={view === 'sankey'} />

      {/* Tab bar */}
      <div style={{ display: 'flex', gap: 0, margin: '14px 0 0', borderBottom: `1px solid ${t.tabBorder}` }}>
        {VIEWS.map(v => (
          <button
            key={v.key}
            onClick={() => { setView(v.key); setHoverId(null); }}
            style={{
              padding: '8px 18px',
              fontSize: 13,
              fontWeight: view === v.key ? 700 : 400,
              color: view === v.key ? (isDark ? '#fff' : '#1a1a2e') : t.textMuted,
              background: view === v.key ? (isDark ? '#1a1a2e' : '#f0f4f8') : 'transparent',
              border: view === v.key ? `1px solid ${t.tabBorder}` : '1px solid transparent',
              borderBottom: view === v.key ? `1px solid ${t.bg}` : '1px solid transparent',
              borderRadius: view === v.key ? '6px 6px 0 0' : 0,
              marginBottom: -1,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* Subtitle */}
      {SUBTITLES[view] && (
        <p style={{ fontSize: 11, color: t.textMuted, margin: '12px 0 4px', fontStyle: view === 'bubble' ? 'normal' : 'normal' }}>
          {SUBTITLES[view]}
        </p>
      )}

      {/* Active visualisation + hover card side by side */}
      <div style={{ display: 'flex', gap: 20, padding: '12px 0', minHeight: 400, alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {view === 'bubble' && <BubbleMatrix data={RAW_DATA} hoverId={hoverId} setHoverId={setHoverId} isDark={isDark} />}
          {view === 'sankey' && <SankeyFlow data={RAW_DATA} isDark={isDark} />}
          {view === 'network' && <NetworkGraph data={RAW_DATA} hoverId={hoverId} setHoverId={setHoverId} isDark={isDark} />}
          {view === 'constraint' && <ConstraintAnalysis data={RAW_DATA} hoverId={hoverId} setHoverId={setHoverId} isDark={isDark} />}
          {view === 'heatmap' && <GovernanceHeatmap data={RAW_DATA} isDark={isDark} />}
          {view === 'programmes' && <ResearchProgrammes data={RAW_DATA} isDark={isDark} />}
        </div>

        {/* Hover detail card — right side */}
        {hovered && (
          <div style={{
            width: 280, flexShrink: 0, padding: 14, background: t.hoverCard, borderRadius: 8,
            border: `1px solid ${t.hoverBorder}`, fontSize: 13, lineHeight: 1.5,
            position: 'sticky', top: 20,
          }}>
            <div style={{ fontWeight: 700, marginBottom: 4, color: t.heading }}>
              #{hovered.id}: {hovered.question}
            </div>
            <div style={{ fontSize: 11, color: t.textMuted, lineHeight: 1.7 }}>
              {hovered.ch}, p.{hovered.pg}<br />
              Research: {hovered.resVal}<br />
              Governance: {hovered.govVal}<br />
              Risk: {hovered.risk}<br />
              Rec: {hovered.recDetail}<br />
              Constraint: {hovered.limType}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
