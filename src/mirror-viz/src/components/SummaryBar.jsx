import React from 'react';
import { RISK, RISK_KEYS, REC, REC_KEYS } from '../theme';
import { countBy } from '../utils';
import { RiskKey, OutlineKey } from './GapMarker';

// The key to the markers, with the count of gaps in each group. It is the same on
// every tab: shape and fill show the risk category, the outline shows the recommendation.
export default function SummaryBar({ data }) {
  const riskCounts = countBy(data, d => d.risk);
  const recCounts = countBy(data, d => d.recDetail);

  return (
    <section className="key" aria-label="Key to the markers">
      <div className="key-row">
        <span className="key-title">Risk category: shape and fill</span>
        <ul>
          {RISK_KEYS.map(k => (
            <li key={k} className="key-item">
              <RiskKey risk={k} />
              <span>{k === 'NA' ? 'NA: no rating' : `${RISK[k].label}: ${RISK[k].name}`} ({riskCounts[k] || 0})</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="key-row">
        <span className="key-title">Recommendation: outline</span>
        <ul>
          {REC_KEYS.map(k => (
            <li key={k} className="key-item">
              <OutlineKey rec={k} />
              <span>{REC[k].label} ({recCounts[k] || 0})</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
