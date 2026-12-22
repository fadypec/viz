import React from 'react';
import { RISK, REC } from '../theme';

// The one marker used on every tab.
//   shape + fill  = risk category (diamond / square / circle / hexagon)
//   outline       = recommendation (thick solid / dashed / thin)
//   number        = gap number
// `k` scales the geometry (1 = a 28px marker); outline widths stay as given.
export function MarkerShape({ risk, rec, k = 1, fill }) {
  const r = REC[rec] || REC.No;
  const props = {
    style: { fill: fill || RISK[risk].fill, stroke: r.stroke },
    strokeWidth: r.strokeWidth,
    strokeDasharray: r.dash || undefined,
    strokeLinejoin: 'round',
  };
  const pts = list => list.map(([x, y]) => `${x * k},${y * k}`).join(' ');
  switch (RISK[risk].shape) {
    case 'diamond':
      return <polygon points={pts([[0, -14], [14, 0], [0, 14], [-14, 0]])} {...props} />;
    case 'square':
      return <rect x={-11 * k} y={-11 * k} width={22 * k} height={22 * k} rx={2 * k} {...props} />;
    case 'hexagon':
      return <polygon points={pts([[-14, 0], [-7.5, -11], [7.5, -11], [14, 0], [7.5, 11], [-7.5, 11]])} {...props} />;
    default:
      return <circle r={12 * k} {...props} />;
  }
}

export function MarkerGlyph({ d }) {
  return (
    <>
      <MarkerShape risk={d.risk} rec={d.recDetail} />
      <text className="marker-id" textAnchor="middle" y={4.2} style={{ fill: RISK[d.risk].ink }}>{d.id}</text>
    </>
  );
}

// A marker inside an SVG chart: a focusable button that shows the detail card.
export function ChartMarker({ d, x, y, ui, tabStop, onRove }) {
  const bound = ui.bind(d);
  const cls = ['gap-marker', ui.shownId === d.id ? 'is-shown' : '', ui.pinnedId === d.id ? 'is-pinned' : ''].join(' ').trim();
  return (
    <g
      className={cls}
      transform={`translate(${x},${y})`}
      {...bound}
      tabIndex={tabStop ? 0 : -1}
      onFocus={e => { if (onRove) onRove(d.id); bound.onFocus(e); }}
    >
      <circle className="marker-hit" r={15} />
      <circle className="marker-ring" r={16.5} />
      <MarkerGlyph d={d} />
    </g>
  );
}

// The same marker as an HTML button (used where gaps are laid out as a list).
export function MarkerButton({ d, ui, tabStop, onRove }) {
  const bound = ui.bind(d, { native: true });
  const cls = ['gap-button', ui.shownId === d.id ? 'is-shown' : '', ui.pinnedId === d.id ? 'is-pinned' : ''].join(' ').trim();
  return (
    <button
      type="button"
      className={cls}
      {...bound}
      tabIndex={tabStop ? 0 : -1}
      onFocus={e => { if (onRove) onRove(d.id); bound.onFocus(e); }}
    >
      <svg viewBox="-17 -17 34 34" width="34" height="34" aria-hidden="true" focusable="false">
        <MarkerGlyph d={d} />
      </svg>
    </button>
  );
}

// Small shapes for keys.
export function RiskKey({ risk, size = 10 }) {
  const half = size / 2 + 1;
  return (
    <svg className="key-shape" viewBox={`${-half} ${-half} ${half * 2} ${half * 2}`} width={half * 2} height={half * 2} aria-hidden="true" focusable="false">
      <MarkerShape risk={risk} rec="No" k={size / 28} />
    </svg>
  );
}

export function OutlineKey({ rec }) {
  return (
    <svg className="key-shape" viewBox="-9 -9 18 18" width="18" height="18" aria-hidden="true" focusable="false">
      <MarkerShape risk="Cat 3" rec={rec} k={0.5} fill="var(--white)" />
    </svg>
  );
}

export function RecSwatch({ rec }) {
  return <span className="swatch" style={{ background: REC[rec].fill }} aria-hidden="true" />;
}
