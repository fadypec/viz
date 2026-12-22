import React, { useMemo } from 'react';
import {
  CATEGORY_KEYS, SOURCE_KEYS, TOTAL_AGENTS,
  categoryColor, categoryLabel, categoryPhrase, agentsPhrase, countMatrix,
} from '../theme';
import SingleListNote from './SingleListNote';

// Category-by-source-list table of counts. Every non-zero count is a button that filters the
// agent table. The table always shows every category and list (it follows the search box but not
// the two menus), so it stays a stable way of choosing a cell.
export default function CountsTable({ data, searchTerm, category, source, onSelect }) {
  const m = useMemo(() => countMatrix(data), [data]);

  const cellButton = (n, cat, src, label) => {
    if (!n) return <span className="count-zero">0</span>;
    const current = category === cat && source === src && !(cat === 'all' && src === 'all');
    return (
      <button
        type="button"
        className="count-button"
        aria-label={`${label}. Show in the agent table.`}
        aria-current={current ? 'true' : undefined}
        onClick={() => onSelect(cat, src)}
      >
        <span className="count-number">{n}</span>
        {cat !== 'all' && src !== 'all' && (
          <span
            className="count-bar"
            aria-hidden="true"
            style={{ width: `${Math.max(2, (n / m.maxCell) * 100)}%`, background: categoryColor(cat) }}
          />
        )}
      </button>
    );
  };

  return (
    <div>
      <h2 id="title-counts" tabIndex={-1}>Counts by category and source list</h2>
      <p className="lede">
        {searchTerm
          ? `${agentsPhrase(m.total)} of ${TOTAL_AGENTS} match “${searchTerm}”. `
          : `All ${agentsPhrase(TOTAL_AGENTS)}. `}
        Select a count to see those agents in the agent table. Bars compare the counts
        and are coloured by category.
      </p>

      <p className="scroll-hint">Scroll the table sideways to see every list.</p>

      <div className="table-scroll" role="region" aria-labelledby="title-counts" tabIndex={0}>
        <table className="data-table counts-table">
          <thead>
            <tr>
              <th scope="col">Category</th>
              {SOURCE_KEYS.map((s) => (
                <th scope="col" key={s} className={source === s ? 'is-active' : undefined}>{s}</th>
              ))}
              <th scope="col">All lists</th>
            </tr>
          </thead>
          <tbody>
            {CATEGORY_KEYS.map((c) => (
              <tr key={c} className={category === c ? 'is-active' : undefined}>
                <th scope="row">
                  <span className="swatch" aria-hidden="true" style={{ background: categoryColor(c) }} />
                  {categoryLabel(c)}
                </th>
                {SOURCE_KEYS.map((s) => (
                  <td key={s} className={source === s ? 'is-active' : undefined}>
                    {cellButton(m.cells[c][s] || 0, c, s, `${categoryPhrase(c, m.cells[c][s] || 0)} on ${s}`)}
                  </td>
                ))}
                <td className="is-total">
                  {cellButton(m.byCategory[c], c, 'all', `${categoryPhrase(c, m.byCategory[c])} across all lists`)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">All categories</th>
              {SOURCE_KEYS.map((s) => (
                <td key={s} className={source === s ? 'is-total is-active' : 'is-total'}>
                  {cellButton(m.bySource[s], 'all', s, `${agentsPhrase(m.bySource[s])} on ${s}`)}
                </td>
              ))}
              <td className="is-total">
                {cellButton(m.total, 'all', 'all', `${agentsPhrase(m.total)} in total`)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <SingleListNote />
    </div>
  );
}
