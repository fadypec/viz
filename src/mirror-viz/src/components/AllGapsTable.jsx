import React, { useMemo, useState } from 'react';
import { CHAPTERS } from '../data';
import { RISK, RISK_KEYS, REC, REC_KEYS, chapterName } from '../theme';
import { RiskKey, OutlineKey } from './GapMarker';

const riskLabel = k => (k === 'NA' ? 'NA: no rating' : `${RISK[k].label}: ${RISK[k].name}`);

// Every gap as text: the full list behind all the charts, with a search box and filters.
export default function AllGapsTable({ data }) {
  const [query, setQuery] = useState('');
  const [chapter, setChapter] = useState('');
  const [risk, setRisk] = useState('');
  const [rec, setRec] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter(d => {
      if (chapter && d.ch !== chapter) return false;
      if (risk && d.risk !== risk) return false;
      if (rec && d.recDetail !== rec) return false;
      if (!q) return true;
      const haystack = [
        `#${d.id}`, `gap ${d.id}`, d.question, d.ch, chapterName(d.ch), `p.${d.pg}`, `p ${d.pg}`,
        d.resVal, d.govVal, riskLabel(d.risk), REC[d.recDetail].label, d.limType,
        ...(d.links || []).map(id => `cross-refers to gap ${id}`),
      ].join(' ').toLowerCase();
      return haystack.includes(q);
    });
  }, [data, query, chapter, risk, rec]);

  const filtered = query.trim() || chapter || risk || rec;
  const reset = () => { setQuery(''); setChapter(''); setRisk(''); setRec(''); };

  return (
    <div className="all-gaps">
      <form className="filters" role="search" aria-label="Filter the gaps" onSubmit={e => e.preventDefault()}>
        <div className="field field--grow">
          <label htmlFor="gap-search">Search the gaps</label>
          <input id="gap-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="For example: phage, TLR4, p.112" autoComplete="off" />
        </div>
        <div className="field">
          <label htmlFor="gap-chapter">Chapter</label>
          <select id="gap-chapter" value={chapter} onChange={e => setChapter(e.target.value)}>
            <option value="">All chapters</option>
            {CHAPTERS.map(ch => <option key={ch} value={ch}>{ch}: {chapterName(ch)}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="gap-risk">Risk category</label>
          <select id="gap-risk" value={risk} onChange={e => setRisk(e.target.value)}>
            <option value="">All categories</option>
            {RISK_KEYS.map(k => <option key={k} value={k}>{riskLabel(k)}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="gap-rec">Recommendation</label>
          <select id="gap-rec" value={rec} onChange={e => setRec(e.target.value)}>
            <option value="">All</option>
            {REC_KEYS.map(k => <option key={k} value={k}>{REC[k].label}</option>)}
          </select>
        </div>
      </form>

      <p className="result-count">
        <span aria-live="polite">Showing {rows.length} of {data.length} gaps.</span>{' '}
        {filtered && <button type="button" className="text-button" onClick={reset}>Clear search and filters</button>}
      </p>

      <div className="table-wrap" tabIndex={0} role="region" aria-label="All evidence gaps">
        {/* The explicit roles keep this a table for screen readers when the narrow layout
            (app.css) stacks each row's cells. */}
        <table className="data gaps-table" role="table">
          <caption className="visually-hidden">
            The evidence gaps, with chapter and page in the Technical Report, research value, governance value, risk category, recommendation, constraint and any cross-reference
          </caption>
          <thead role="rowgroup">
            <tr role="row">
              <th role="columnheader" scope="col" className="num">No.</th>
              <th role="columnheader" scope="col">Chapter</th>
              <th role="columnheader" scope="col" className="num">Page</th>
              <th role="columnheader" scope="col">Question</th>
              <th role="columnheader" scope="col">Research value</th>
              <th role="columnheader" scope="col">Governance value</th>
              <th role="columnheader" scope="col">Risk category</th>
              <th role="columnheader" scope="col">Recommendation</th>
              <th role="columnheader" scope="col">Constraint</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {rows.map(d => (
              <tr role="row" key={d.id} id={`gap-${d.id}`}>
                <th role="rowheader" scope="row" className="num gap-no" data-label="Gap">{d.id}</th>
                <td role="cell" className="chapter-cell" data-label="Chapter">{d.ch}<span className="td-sub">{chapterName(d.ch)}</span></td>
                <td role="cell" className="num" data-label="Page">{d.pg}</td>
                <td role="cell" className="gap-question" data-label="Question">
                  {d.question}
                  {d.links && d.links.length > 0 && (
                    <span className="td-sub">Cross-refers to {d.links.map(id => `gap ${id}`).join(', ')}</span>
                  )}
                </td>
                <td role="cell" data-label="Research value">{d.resVal}</td>
                <td role="cell" data-label="Governance value">{d.govVal}</td>
                <td role="cell" className="risk-cell" data-label="Risk category">
                  <span className="key-item"><RiskKey risk={d.risk} />{d.risk}</span>
                  <span className="td-sub">{RISK[d.risk].name}</span>
                </td>
                <td role="cell" data-label="Recommendation"><span className="key-item"><OutlineKey rec={d.recDetail} />{REC[d.recDetail].short}</span></td>
                <td role="cell" className="constraint-cell" data-label="Constraint">{d.limType}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr role="row"><td role="cell" colSpan={9} className="no-rows">No gaps match the search and filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
