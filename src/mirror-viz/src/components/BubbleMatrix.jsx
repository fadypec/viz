import React, { useMemo } from 'react';
import { RISK_KEYS, VALUE_LEVELS } from '../theme';
import { plural, useElementWidth, useRovingGaps } from '../utils';
import { ChartMarker } from './GapMarker';
import DataDetails, { GapNumbers, KeyboardHint } from './DataDetails';

// Two fixed designs: the 670px reading column, and a narrow one for phones
// in which the markers keep a usable size instead of shrinking with the chart.
const LAYOUTS = {
  wide: { W: 670, left: 62, right: 4, top: 28, bottom: 50, cellH: 132, pitch: 30, ticks: { Low: 'LOW', Medium: 'MEDIUM', High: 'HIGH' } },
  narrow: { W: 320, left: 44, right: 2, top: 28, bottom: 50, cellH: 150, pitch: 28, ticks: { Low: 'LOW', Medium: 'MED', High: 'HIGH' } },
};

const ROWS = [...VALUE_LEVELS].reverse(); // High at the top
const COLS = VALUE_LEVELS;

export default function BubbleMatrix({ data, ui }) {
  const [wrapRef, width] = useElementWidth();
  const L = width != null && width < 520 ? LAYOUTS.narrow : LAYOUTS.wide;

  const rated = useMemo(() => data.filter(d => d.resVal !== 'NA' && d.govVal !== 'NA'), [data]);
  const unrated = data.length - rated.length;

  const { cells, placed, H, plot } = useMemo(() => {
    const cellW = (L.W - L.left - L.right) / 3;
    const plotBox = { x: L.left, y: L.top, w: cellW * 3, h: L.cellH * 3 };
    const perRow = Math.max(1, Math.floor((cellW - 4) / L.pitch));
    const cellList = [];
    const points = [];
    ROWS.forEach((gov, ri) => {
      COLS.forEach((res, ci) => {
        const items = rated
          .filter(d => d.resVal === res && d.govVal === gov)
          .sort((a, b) => RISK_KEYS.indexOf(a.risk) - RISK_KEYS.indexOf(b.risk) || a.id - b.id);
        const x0 = L.left + ci * cellW;
        const y0 = L.top + ri * L.cellH;
        cellList.push({ gov, res, items, x: x0, y: y0, w: cellW, h: L.cellH });
        const rows = Math.ceil(items.length / perRow);
        const areaTop = y0 + 22;
        const areaH = L.cellH - 26;
        const startY = areaTop + (areaH - rows * L.pitch) / 2 + L.pitch / 2;
        items.forEach((d, i) => {
          const r = Math.floor(i / perRow);
          const inRow = Math.min(perRow, items.length - r * perRow);
          const startX = x0 + (cellW - inRow * L.pitch) / 2 + L.pitch / 2;
          points.push({ d, x: startX + (i % perRow) * L.pitch, y: startY + r * L.pitch });
        });
      });
    });
    return { cells: cellList, placed: points, H: L.top + L.cellH * 3 + L.bottom, plot: plotBox };
  }, [rated, L]);

  const ids = useMemo(() => placed.map(p => p.d.id), [placed]);
  const roving = useRovingGaps(ids);

  const highHigh = cells.find(c => c.gov === 'High' && c.res === 'High');
  const label = `${rated.length} of ${data.length} evidence gaps placed by research answer quality (left to right) and governance value (bottom to top). `
    + `${plural(highHigh.items.length, 'gap')} fall in the high-value zone, where both are high. `
    + `${plural(unrated, 'gap')} with no rating ${unrated === 1 ? 'is' : 'are'} not shown.`;

  return (
    <div ref={wrapRef}>
      <svg
        ref={roving.ref}
        className={L.W !== 670 ? 'chart chart--narrow' : 'chart'}
        viewBox={`0 0 ${L.W} ${H}`}
        role="group"
        aria-label={label}
        onKeyDown={roving.onKeyDown}
        style={{ maxWidth: L.W === 670 ? 760 : 420 }}
      >
        <g aria-hidden="true">
          {/* High-value zone */}
          <rect className="zone" x={highHigh.x} y={highHigh.y} width={highHigh.w} height={highHigh.h} />
          <text x={plot.x + plot.w} y={16} textAnchor="end">HIGH-VALUE ZONE ↓</text>
          <text x={0} y={16}>↑ GOVERNANCE VALUE</text>

          {/* Cell dividers and axes */}
          {[1, 2].map(i => (
            <line key={`v${i}`} className="grid-line" x1={plot.x + (plot.w / 3) * i} y1={plot.y} x2={plot.x + (plot.w / 3) * i} y2={plot.y + plot.h} />
          ))}
          {[1, 2].map(i => (
            <line key={`h${i}`} className="grid-line" x1={plot.x} y1={plot.y + L.cellH * i} x2={plot.x + plot.w} y2={plot.y + L.cellH * i} />
          ))}
          <line className="axis-line" x1={plot.x} y1={plot.y} x2={plot.x} y2={plot.y + plot.h} />
          <line className="axis-line" x1={plot.x} y1={plot.y + plot.h} x2={plot.x + plot.w} y2={plot.y + plot.h} />

          {/* Tick labels */}
          {COLS.map((res, i) => (
            <text key={res} x={plot.x + (plot.w / 3) * (i + 0.5)} y={plot.y + plot.h + 18} textAnchor="middle">{L.ticks[res]}</text>
          ))}
          {ROWS.map((gov, i) => (
            <text key={gov} x={plot.x - 8} y={plot.y + L.cellH * (i + 0.5) + 4} textAnchor="end">{L.ticks[gov]}</text>
          ))}
          <text x={plot.x + plot.w / 2} y={plot.y + plot.h + 42} textAnchor="middle">RESEARCH ANSWER QUALITY →</text>

          {/* Count in each cell */}
          {cells.map(c => (
            <text key={`${c.gov}-${c.res}`} className="quiet" x={c.x + 6} y={c.y + 16}>
              {c.items.length} {c.items.length === 1 ? 'GAP' : 'GAPS'}
            </text>
          ))}
        </g>

        {placed.map(p => (
          <ChartMarker key={p.d.id} d={p.d} x={p.x} y={p.y} ui={ui} tabStop={roving.tabStopId === p.d.id} onRove={roving.setRovingId} />
        ))}
      </svg>

      <p className="chart-note">
        n = {rated.length} shown; {unrated} of the {data.length} gaps have no rating and are left out.
      </p>
      <KeyboardHint />

      <DataDetails>
        <table className="data">
          <caption>Gap numbers by governance value (rows) and research answer quality (columns)</caption>
          <thead>
            <tr>
              <th scope="col">Governance value</th>
              {COLS.map(res => <th key={res} scope="col">Research: {res}</th>)}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(gov => (
              <tr key={gov}>
                <th scope="row">{gov}</th>
                {COLS.map(res => {
                  const c = cells.find(x => x.gov === gov && x.res === res);
                  const sorted = [...c.items].sort((a, b) => a.id - b.id);
                  return (
                    <td key={res}>
                      <strong>{c.items.length}</strong>
                      {c.items.length > 0 && <>: <GapNumbers items={sorted} /></>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </DataDetails>
    </div>
  );
}
