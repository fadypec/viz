import React from 'react';
import { RISK_COLORS } from '../data';

const RISK_ORDER = { 'Cat 1': 0, 'Cat 2': 1, 'Cat 3': 2, 'NA': 3 };

export default function ConstraintAnalysis({ data, hoverId, setHoverId, isDark }) {
  // Group by limType, sorted descending by count
  const groups = {};
  data.forEach(d => {
    if (!groups[d.limType]) groups[d.limType] = [];
    groups[d.limType].push(d);
  });
  const sortedTypes = Object.keys(groups).sort((a, b) => groups[b].length - groups[a].length);

  // Sort items within each group by risk category
  sortedTypes.forEach(type => {
    groups[type].sort((a, b) => (RISK_ORDER[a.risk] ?? 3) - (RISK_ORDER[b.risk] ?? 3));
  });

  const labelColor = isDark ? '#ccc' : '#444';
  const countColor = isDark ? '#888' : '#999';
  const borderColor = isDark ? '#333' : '#e8e8e8';

  return (
    <div style={{ maxWidth: 780 }}>
      <h3 style={{ fontSize: 15, fontWeight: 700, textAlign: 'center', margin: '0 0 16px', color: isDark ? '#fff' : '#1a1a2e' }}>
        Evidence Gaps by Experimental Constraint
      </h3>
      {sortedTypes.map(type => (
        <div key={type} style={{
          display: 'flex', alignItems: 'center', padding: '6px 0',
          borderBottom: `1px solid ${borderColor}`,
        }}>
          <div style={{ width: 180, flexShrink: 0, fontSize: 12, fontWeight: 500, color: labelColor, textAlign: 'right', paddingRight: 14 }}>
            {type}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, flex: 1 }}>
            {groups[type].map(d => (
              <div
                key={d.id}
                onMouseEnter={() => setHoverId(d.id)}
                onMouseLeave={() => setHoverId(null)}
                style={{
                  width: 22, height: 22, borderRadius: 4,
                  background: RISK_COLORS[d.risk],
                  border: d.recDetail === 'Yes - High Priority' ? `2.5px solid ${isDark ? '#fff' : '#222'}`
                       : d.recDetail === 'Yes - Low Priority' ? `2.5px dashed ${isDark ? '#fff' : '#222'}`
                       : '1px solid rgba(0,0,0,0.1)',
                  opacity: hoverId == null ? 0.9 : hoverId === d.id ? 1 : 0.3,
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 8, fontWeight: 700, color: '#fff',
                  transition: 'opacity 0.1s',
                }}
              >
                {d.id}
              </div>
            ))}
          </div>
          <div style={{ width: 36, flexShrink: 0, fontSize: 11, color: countColor, textAlign: 'right', paddingLeft: 8 }}>
            ({groups[type].length})
          </div>
        </div>
      ))}
    </div>
  );
}
