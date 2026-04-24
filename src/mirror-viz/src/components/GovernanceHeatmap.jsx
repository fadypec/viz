import React from 'react';
import { CHAPTERS, CH_FULL, RISK_COLORS, REC_COLORS } from '../data';

const riskCols = ['Cat 1', 'Cat 2', 'Cat 3'];
const RISK_NAMES = { 'Cat 1': 'Dual-Use High Risk', 'Cat 2': 'Epistemic Risk', 'Cat 3': 'Dual-Use Low Risk' };

export default function GovernanceHeatmap({ data, isDark }) {
  const labelColor = isDark ? '#ccc' : '#444';
  const emptyColor = isDark ? '#555' : '#ccc';
  const cellBg = isDark ? '#252840' : '#fafafa';

  // Find max count for opacity scaling
  let maxCount = 0;
  CHAPTERS.forEach(ch => {
    riskCols.forEach(r => {
      const c = data.filter(d => d.ch === ch && d.risk === r).length;
      if (c > maxCount) maxCount = c;
    });
  });

  return (
    <div style={{ maxWidth: 700 }}>
      <h3 style={{ fontSize: 15, fontWeight: 700, textAlign: 'center', margin: '0 0 20px', color: isDark ? '#fff' : '#1a1a2e' }}>
        Chapter &times; Risk Category &mdash; Recommendation Breakdown
      </h3>

      <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 6 }}>
        <thead>
          <tr>
            <th style={{ width: 160 }} />
            {riskCols.map(r => (
              <th key={r} style={{ fontSize: 12, fontWeight: 600, color: RISK_COLORS[r], textAlign: 'center', padding: '0 4px 8px' }}>
                {RISK_NAMES[r]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {CHAPTERS.map(ch => {
            const chName = (CH_FULL[ch] || ch).replace('\n', ' ');
            return (
              <tr key={ch}>
                <td style={{ fontSize: 12, fontWeight: 600, color: labelColor, textAlign: 'right', paddingRight: 10, verticalAlign: 'middle' }}>
                  {chName}
                </td>
                {riskCols.map(risk => {
                  const items = data.filter(d => d.ch === ch && d.risk === risk);
                  const count = items.length;

                  if (count === 0) {
                    return (
                      <td key={risk} style={{
                        textAlign: 'center', verticalAlign: 'middle',
                        background: cellBg, borderRadius: 6, padding: 12,
                        fontSize: 16, color: emptyColor,
                      }}>
                        &mdash;
                      </td>
                    );
                  }

                  const highP = items.filter(d => d.recDetail === 'Yes - High Priority').length;
                  const lowP = items.filter(d => d.recDetail === 'Yes - Low Priority').length;
                  const totalRec = highP + lowP;
                  const opacity = 0.15 + (count / maxCount) * 0.55;

                  return (
                    <td key={risk} style={{
                      textAlign: 'center', verticalAlign: 'middle',
                      background: `${RISK_COLORS[risk]}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`,
                      borderRadius: 6, padding: '10px 8px', minWidth: 80,
                    }}>
                      <div style={{ fontSize: 22, fontWeight: 800, color: isDark ? '#fff' : '#333', marginBottom: 4 }}>
                        {count}
                      </div>
                      {/* Mini stacked bar */}
                      <div style={{ height: 6, borderRadius: 3, overflow: 'hidden', display: 'flex', marginBottom: 3, background: `${RISK_COLORS[risk]}44` }}>
                        {highP > 0 && <div style={{ width: `${(highP / count) * 100}%`, background: REC_COLORS['Yes - High Priority'] }} />}
                        {lowP > 0 && <div style={{ width: `${(lowP / count) * 100}%`, background: REC_COLORS['Yes - Low Priority'] }} />}
                        {(count - totalRec) > 0 && <div style={{ width: `${((count - totalRec) / count) * 100}%`, background: REC_COLORS['No'], opacity: 0.4 }} />}
                      </div>
                      {totalRec > 0 && (
                        <div style={{ fontSize: 10, color: isDark ? '#aaa' : '#666' }}>
                          {totalRec} rec'd
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
