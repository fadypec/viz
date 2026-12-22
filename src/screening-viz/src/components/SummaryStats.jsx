import React, { useMemo } from 'react';
import {
  CATEGORY_KEYS, SOURCES, TOTAL_AGENTS,
  categoryColor, categoryLabel, agentsPhrase, countMatrix,
} from '../theme';
import SingleListNote from './SingleListNote';

export default function SummaryStats({ data, filtersActive }) {
  const m = useMemo(() => countMatrix(data), [data]);
  const categoriesShown = CATEGORY_KEYS.filter((c) => m.byCategory[c] > 0).length;
  const listsShown = SOURCES.filter((s) => m.bySource[s.key] > 0).length;

  return (
    <div>
      <h2 id="title-summary" tabIndex={-1}>Summary</h2>
      <p className="lede">
        {filtersActive
          ? `${agentsPhrase(m.total)} of ${TOTAL_AGENTS} match the current search and filters. The figures below count those agents only.`
          : `All ${agentsPhrase(TOTAL_AGENTS)}.`}
      </p>

      <dl className="tiles">
        <div className="tile">
          <dt>{filtersActive ? 'Agents shown' : 'Agents'}</dt>
          <dd>{m.total}</dd>
        </div>
        <div className="tile">
          <dt>Source lists</dt>
          <dd>{listsShown}</dd>
        </div>
        <div className="tile">
          <dt>Categories</dt>
          <dd>{categoriesShown}</dd>
        </div>
      </dl>

      <div className="summary-grid">
        <section aria-labelledby="summary-category">
          <h3 id="summary-category">By category</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Category</th>
                <th scope="col" className="num">Agents</th>
              </tr>
            </thead>
            <tbody>
              {CATEGORY_KEYS.map((c) => (
                <tr key={c}>
                  <th scope="row">
                    <span className="swatch" aria-hidden="true" style={{ background: categoryColor(c) }} />
                    {categoryLabel(c)}
                  </th>
                  <td className="num">{m.byCategory[c]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section aria-labelledby="summary-source">
          <h3 id="summary-source">By source list</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Source list</th>
                <th scope="col">Full name</th>
                <th scope="col" className="num">Agents</th>
              </tr>
            </thead>
            <tbody>
              {SOURCES.map((s) => (
                <tr key={s.key}>
                  <th scope="row">{s.key}</th>
                  <td>{s.fullName}</td>
                  <td className="num">{m.bySource[s.key]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <SingleListNote />
    </div>
  );
}
