import React, { useMemo, useRef, useState, useLayoutEffect } from 'react';
import { scaleLinear } from 'd3';
import {
  CATEGORY_KEYS, SOURCES, TOTAL_AGENTS,
  categoryColor, categoryLabel, agentsPhrase, countMatrix, joinList,
} from '../theme';
import SingleListNote from './SingleListNote';

const DESIGN_WIDTH = 670;   // the reading column the chart is designed for
const LABEL_W = 78;         // category names
const VALUE_W = 40;         // room for the number at the end of the longest bar
const HEADER_H = 30;        // list name and its total
const ROW_H = 24;
const BAR_H = 14;
const GROUP_GAP = 18;
const AXIS_H = 44;

// Width of the chart's container, so the drawing can be laid out at its real size and the
// text stays at 12px or more on small screens (the SVG still carries a viewBox and scales).
function useWidth(ref) {
  const [width, setWidth] = useState(DESIGN_WIDTH);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => setWidth(Math.max(260, Math.min(DESIGN_WIDTH, Math.round(el.clientWidth))));
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}

// One sentence stating what the chart shows, built from the same counts as the bars.
function describe(m) {
  const lists = SOURCES.map((s) => ({ key: s.key, n: m.bySource[s.key] })).filter((l) => l.n > 0);
  if (lists.length === 0) return 'No agents match the current search and filters.';
  const ranked = [...lists].sort((a, b) => b.n - a.n);
  const topCats = lists.map((l) =>
    CATEGORY_KEYS.reduce((best, c) => ((m.cells[c][l.key] || 0) > (m.cells[best][l.key] || 0) ? c : best), CATEGORY_KEYS[0]));
  const allSame = topCats.every((c) => c === topCats[0]);
  const listsText = joinList(ranked.map((l) => `${l.key} ${l.n}`));
  const topText = allSame
    ? `${categoryLabel(topCats[0])} are the largest category in ${lists.length === 1 ? 'it' : 'every list shown'}.`
    : `The largest category is ${joinList(lists.map((l, i) => `${categoryLabel(topCats[i]).toLowerCase()} in ${l.key}`))}.`;
  return `Bar chart of ${agentsPhrase(m.total)} by source list and category. Agents per list: ${listsText}. ${topText}`;
}

export default function SourceLists({ data, filtersActive }) {
  const wrapRef = useRef(null);
  const width = useWidth(wrapRef);
  const m = useMemo(() => countMatrix(data), [data]);

  const layout = useMemo(() => {
    const groups = [];
    let y = 4;
    SOURCES.forEach((s) => {
      const bars = CATEGORY_KEYS
        .filter((c) => m.cells[c][s.key] > 0)
        .map((c, i) => ({ category: c, n: m.cells[c][s.key], y: y + HEADER_H + i * ROW_H }));
      groups.push({ source: s, total: m.bySource[s.key], y, bars });
      y += HEADER_H + bars.length * ROW_H + GROUP_GAP;
    });
    const plotBottom = y - GROUP_GAP + 6;
    return { groups, plotBottom, height: plotBottom + AXIS_H };
  }, [m]);

  const x0 = LABEL_W;
  const x = scaleLinear().domain([0, Math.max(1, m.maxCell)]).range([x0, width - VALUE_W]);
  const ticks = x.ticks(5).filter(Number.isInteger);

  return (
    <div>
      <h2 id="title-lists" tabIndex={-1}>Agents by source list</h2>
      <p className="lede">
        {filtersActive
          ? `${agentsPhrase(m.total)} of ${TOTAL_AGENTS} match the current search and filters. `
          : `All ${agentsPhrase(TOTAL_AGENTS)}. `}
        Each list is split by category, and all bars share one scale.
      </p>

      <SingleListNote />

      <figure className="chart" ref={wrapRef}>
        {m.total === 0 ? (
          <p className="empty">No agents match the current search and filters.</p>
        ) : (
          <svg
            className="chart-svg"
            viewBox={`0 0 ${width} ${layout.height}`}
            role="img"
            aria-label={describe(m)}
          >
            {layout.groups.filter((g) => g.bars.length > 0).map((g) => ticks.map((t) => (
              <line
                key={`${g.source.key}-${t}`}
                className={t === 0 ? 'axis-line' : 'grid-line'}
                x1={x(t)} x2={x(t)}
                y1={g.bars[0].y - 5} y2={g.bars[g.bars.length - 1].y + BAR_H + 5}
              />
            )))}
            {layout.groups.map((g) => (
              <g key={g.source.key}>
                <text className="group-label" x={0} y={g.y + 18}>
                  {g.source.key}
                  <tspan className="group-total" dx="8">{agentsPhrase(g.total)}</tspan>
                </text>
                {g.bars.map((b) => (
                  <g key={b.category}>
                    <text className="bar-label" x={0} y={b.y + BAR_H / 2} dominantBaseline="central">
                      {categoryLabel(b.category)}
                    </text>
                    <rect
                      className="bar"
                      x={x0} y={b.y}
                      width={Math.max(1, x(b.n) - x0)} height={BAR_H}
                      style={{ fill: categoryColor(b.category) }}
                    />
                    <text className="bar-value" x={x(b.n) + 6} y={b.y + BAR_H / 2} dominantBaseline="central">
                      {b.n}
                    </text>
                  </g>
                ))}
              </g>
            ))}
            {ticks.map((t) => (
              <text key={t} className="tick-label" x={x(t)} y={layout.plotBottom + 16} textAnchor="middle">{t}</text>
            ))}
            <text className="axis-title" x={x0} y={layout.plotBottom + 36}>Number of agents</text>
          </svg>
        )}

        <details className="chart-data">
          <summary>Show data as a table</summary>
          <div className="table-scroll" role="region" aria-label="Agents by source list and category, as a table" tabIndex={0}>
            <table className="data-table small-table">
              <thead>
                <tr>
                  <th scope="col">Source list</th>
                  {CATEGORY_KEYS.map((c) => <th scope="col" key={c} className="num">{categoryLabel(c)}</th>)}
                  <th scope="col" className="num">Total</th>
                </tr>
              </thead>
              <tbody>
                {SOURCES.map((s) => (
                  <tr key={s.key}>
                    <th scope="row">{s.key}</th>
                    {CATEGORY_KEYS.map((c) => <td key={c} className="num">{m.cells[c][s.key] || 0}</td>)}
                    <td className="num is-total">{m.bySource[s.key]}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">All lists</th>
                  {CATEGORY_KEYS.map((c) => <td key={c} className="num is-total">{m.byCategory[c]}</td>)}
                  <td className="num is-total">{m.total}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </details>
      </figure>
    </div>
  );
}
