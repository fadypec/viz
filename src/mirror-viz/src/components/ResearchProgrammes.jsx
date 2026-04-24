import React from 'react';
import { RISK_COLORS, REC_COLORS } from '../data';

const PROGRAMMES = [
  { name: 'PRR & Innate Immunity\n(SPR/ITC + cell lines)', ids: [13, 14, 20], color: '#e74c3c' },
  { name: 'Antimirror Drug\nCharacterisation', ids: [8, 36, 37], color: '#e67e22' },
  { name: 'Chirality Toxicology\n(growth inhibition assays)', ids: [4, 5, 33], color: '#f1c40f' },
  { name: 'Immune Binding\n(ELISA/SPR/microarray)', ids: [16, 28], color: '#3498db' },
  { name: 'Countermeasure\nEconomics & Modelling', ids: [35, 37], color: '#2ecc71' },
  { name: 'Membrane & Lysozyme\nDisruption Assays', ids: [15], color: '#9b59b6' },
  { name: 'Environmental Impact\n& Metabolism', ids: [3, 53, 63], color: '#1abc9c' },
  { name: 'CRP / Complement', ids: [17], color: '#e84393' },
];

export default function ResearchProgrammes({ data, isDark }) {
  const byId = {};
  data.forEach(d => { byId[d.id] = d; });

  const totalRec = new Set(PROGRAMMES.flatMap(p => p.ids)).size;

  const cardBg = isDark ? '#252840' : '#fff';
  const cardBorder = isDark ? '#333650' : '#e8e8e8';
  const textColor = isDark ? '#c8c8d8' : '#444';
  const headingColor = isDark ? '#eee' : '#1a1a2e';

  return (
    <div style={{ maxWidth: 860 }}>
      <h3 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 4px', color: headingColor }}>
        Recommended Research Organised by Lab Programme
      </h3>
      <p style={{ fontSize: 12, color: isDark ? '#888' : '#888', margin: '0 0 18px' }}>
        Showing how {totalRec} recommended evidence gaps cluster into {PROGRAMMES.length} methodological programmes
      </p>

      {PROGRAMMES.map((prog, pi) => {
        const nameLines = prog.name.split('\n');
        return (
          <div key={pi} style={{
            display: 'flex', gap: 16, marginBottom: 12, padding: '12px 14px',
            background: isDark ? `${prog.color}12` : `${prog.color}0a`,
            borderRadius: 8,
            borderLeft: `4px solid ${prog.color}`,
          }}>
            <div style={{ width: 140, flexShrink: 0, fontSize: 12, fontWeight: 700, color: prog.color, lineHeight: 1.4 }}>
              {nameLines.map((line, i) => <div key={i}>{line}</div>)}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, flex: 1 }}>
              {prog.ids.map(id => {
                const d = byId[id];
                if (!d) return null;
                const priorityLabel = d.recDetail === 'No' ? 'Not rec.' : d.recDetail.replace('Yes - ', '');
                const priorityColor = REC_COLORS[d.recDetail] || REC_COLORS['No'];
                return (
                  <div key={id} style={{
                    padding: '8px 10px', borderRadius: 6,
                    background: cardBg,
                    border: `1px solid ${cardBorder}`,
                    fontSize: 11, lineHeight: 1.4, maxWidth: 200, minWidth: 150, flex: '1 1 150px',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                      <span style={{ fontWeight: 700, color: headingColor }}>#{d.id}</span>
                      <span style={{
                        fontSize: 9, padding: '1px 6px', borderRadius: 3,
                        background: priorityColor, color: '#fff', fontWeight: 600,
                      }}>
                        {priorityLabel}
                      </span>
                    </div>
                    <div style={{ color: textColor, fontSize: 10 }}>
                      {d.question.length > 70 ? d.question.slice(0, 70) + '\u2026' : d.question}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
