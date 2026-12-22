import React from 'react';
import { CHAPTERS } from '../data';
import { RISK, REC, REC_KEYS, chapterName } from '../theme';
import { RecSwatch, RiskKey } from './GapMarker';

const RISKS = ['Cat 1', 'Cat 2', 'Cat 3'];

export default function GovernanceHeatmap({ data }) {
  const cell = (ch, risk) => data.filter(d => d.ch === ch && d.risk === risk);
  const maxCount = Math.max(...CHAPTERS.flatMap(ch => RISKS.map(r => cell(ch, r).length)));
  const unrated = data.filter(d => d.risk === 'NA').length;

  return (
    <div className="heatmap">
      <p className="key-row" aria-hidden="true">
        <span className="key-title">Bar in each cell</span>
        {REC_KEYS.map(k => (
          <span key={k} className="key-item"><RecSwatch rec={k} />{REC[k].label}</span>
        ))}
      </p>

      <div className="table-wrap" tabIndex={0} role="region" aria-label="Number of gaps by chapter and risk category">
        {/* The explicit roles keep this a table for screen readers when the narrow layout
            (app.css) puts each chapter name above its three cells. */}
        <table className="data heat-table" role="table">
          <caption className="visually-hidden">
            Number of evidence gaps in each chapter and risk category, with how many are recommended
          </caption>
          <thead role="rowgroup">
            <tr role="row">
              <th role="columnheader" scope="col">Chapter</th>
              {RISKS.map(r => (
                <th role="columnheader" key={r} scope="col">
                  <span className="key-item"><RiskKey risk={r} />{RISK[r].label}</span>
                  <span className="th-sub">{RISK[r].name}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {CHAPTERS.map(ch => (
              <tr role="row" key={ch}>
                <th role="rowheader" scope="row">{ch}: {chapterName(ch)}</th>
                {RISKS.map(risk => {
                  const items = cell(ch, risk);
                  const count = items.length;
                  if (count === 0) return <td role="cell" key={risk} className="heat-cell heat-cell--empty"><span className="heat-count">0</span></td>;
                  const byRec = Object.fromEntries(REC_KEYS.map(k => [k, items.filter(d => d.recDetail === k).length]));
                  const high = byRec['Yes - High Priority'], low = byRec['Yes - Low Priority'];
                  // Capped at 70% so navy text keeps at least 4.5:1 on every risk colour, red included.
                  const shade = Math.round(16 + (count / maxCount) * 54);
                  return (
                    <td
                      role="cell"
                      key={risk}
                      className="heat-cell"
                      style={{ background: `color-mix(in srgb, ${RISK[risk].fill} ${shade}%, var(--cream))` }}
                    >
                      <span className="heat-count">{count}</span>
                      <span className="heat-bar" aria-hidden="true">
                        {REC_KEYS.map(k => byRec[k] > 0 && (
                          <span key={k} style={{ width: `${(byRec[k] / count) * 100}%`, background: REC[k].fill }} />
                        ))}
                      </span>
                      <span className="heat-rec">
                        {high + low === 0 ? 'None recommended' : [high ? `${high} high priority` : null, low ? `${low} low priority` : null].filter(Boolean).join(', ')}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="chart-note">
        Within a column, a darker cell holds more gaps (the largest cell holds {maxCount}). {unrated} of the {data.length} gaps have no risk category and are left out.
      </p>
    </div>
  );
}
