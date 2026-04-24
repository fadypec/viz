import React from 'react';
import { RISK_COLORS, REC_COLORS } from '../data';

export default function SummaryBar({ data, isDark, showRecLegend }) {
  const total = data.length;
  const riskCounts = {};
  const recCounts = {};
  data.forEach(d => {
    riskCounts[d.risk] = (riskCounts[d.risk] || 0) + 1;
    const rKey = d.rec === 'Yes' ? d.recDetail : 'No';
    recCounts[rKey] = (recCounts[rKey] || 0) + 1;
  });

  const dotStyle = (color, isSquare) => ({
    width: 10, height: 10, borderRadius: isSquare ? 2 : 10,
    background: color, display: 'inline-block', marginRight: 4,
  });

  const item = (label, count, color, isSquare = true) => (
    <span key={label} style={{ display: 'inline-flex', alignItems: 'center', marginRight: 16, fontSize: 13 }}>
      <span style={dotStyle(color, isSquare)} />
      {label}: {count}
    </span>
  );

  const tc = isDark ? '#ccc' : '#444';

  return (
    <div style={{ marginBottom: 4 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 4, marginBottom: 4 }}>
        <span style={{ fontSize: 13, fontWeight: 700, marginRight: 12, color: tc }}>n = {total} evidence gaps</span>
        {item('Cat 1', riskCounts['Cat 1']||0, RISK_COLORS['Cat 1'])}
        {item('Cat 2', riskCounts['Cat 2']||0, RISK_COLORS['Cat 2'])}
        {item('Cat 3', riskCounts['Cat 3']||0, RISK_COLORS['Cat 3'])}
        {item('NA', riskCounts['NA']||0, RISK_COLORS['NA'])}
      </div>
      {showRecLegend && (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 4 }}>
          {item('Yes - High Priority', recCounts['Yes - High Priority']||0, REC_COLORS['Yes - High Priority'], false)}
          {item('Yes - Low Priority', recCounts['Yes - Low Priority']||0, REC_COLORS['Yes - Low Priority'], false)}
          {item('No', recCounts['No']||0, REC_COLORS['No'], false)}
        </div>
      )}
    </div>
  );
}
