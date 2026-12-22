import React, { useMemo } from 'react';
import * as d3 from 'd3';
import { CHAPTERS } from '../data';
import { chapterLines, chapterName } from '../theme';
import { plural, useElementWidth, useRovingGaps } from '../utils';
import { ChartMarker } from './GapMarker';
import DataDetails, { GapNumbers, KeyboardHint } from './DataDetails';

const CHAR_W = 7.2; // advance of the 12px mono face
const LINE_H = 14;

function buildEdges(data) {
  const ids = new Set(data.map(d => d.id));
  const edges = [];
  data.forEach(d => (d.links || []).forEach(t => { if (ids.has(t)) edges.push({ source: d.id, target: t }); }));
  return edges;
}

// Wide layout: a force layout pulled towards one point per chapter. It is run to
// completion before anything is drawn, so nothing ever moves on screen (and there
// is nothing to switch off for people who prefer reduced motion).
function layoutWide(data, edges) {
  const W = 670, H = 690;
  const nodes = data.map(d => ({ ...d }));
  const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
  const targets = {};
  CHAPTERS.forEach((ch, i) => {
    const angle = (i / CHAPTERS.length) * 2 * Math.PI - Math.PI / 2;
    targets[ch] = { x: W / 2 + Math.cos(angle) * 205, y: H / 2 + 8 + Math.sin(angle) * 205 };
  });

  const sim = d3.forceSimulation(nodes)
    .force('charge', d3.forceManyBody().strength(-50))
    .force('collision', d3.forceCollide(17))
    .force('link', d3.forceLink(edges.map(e => ({ source: byId[e.source], target: byId[e.target] }))).distance(40).strength(0.3))
    .force('clusterX', d3.forceX(d => targets[d.ch].x).strength(0.4))
    .force('clusterY', d3.forceY(d => targets[d.ch].y).strength(0.4))
    .stop();
  for (let i = 0; i < 400; i++) sim.tick();

  const pad = 44;
  nodes.forEach(n => {
    n.x = Math.max(pad, Math.min(W - pad, n.x));
    n.y = Math.max(pad + 24, Math.min(H - pad - 24, n.y));
  });

  const hullPad = 27;
  const line = d3.line().curve(d3.curveCatmullRomClosed.alpha(0.5));
  const clusters = CHAPTERS.map(ch => {
    const members = nodes.filter(n => n.ch === ch);
    if (!members.length) return null;
    const cx = d3.mean(members, n => n.x), cy = d3.mean(members, n => n.y);
    const hull = members.length >= 3 ? d3.polygonHull(members.map(n => [n.x, n.y])) : null;
    let path, top, bottom;
    if (hull) {
      const expanded = hull.map(([x, y]) => {
        const dx = x - cx, dy = y - cy;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        return [x + (dx / len) * hullPad, y + (dy / len) * hullPad];
      });
      path = line(expanded);
      top = Math.min(...expanded.map(p => p[1]));
      bottom = Math.max(...expanded.map(p => p[1]));
    } else {
      const xs = members.map(n => n.x), ys = members.map(n => n.y);
      const rx = (Math.max(...xs) - Math.min(...xs)) / 2 + hullPad;
      const ry = (Math.max(...ys) - Math.min(...ys)) / 2 + hullPad;
      path = `M${cx - rx},${cy} a${rx},${ry} 0 1,0 ${rx * 2},0 a${rx},${ry} 0 1,0 ${-rx * 2},0Z`;
      top = cy - ry; bottom = cy + ry;
    }
    // Label above clusters in the top half and below those in the bottom half, kept inside the canvas.
    const lines = chapterLines(ch).map((l, i) => (i === 0 ? `${ch} · ${l}` : l));
    const half = (Math.max(...lines.map(l => l.length)) * CHAR_W) / 2;
    const above = cy < H / 2;
    return {
      ch, path, lines,
      labelX: Math.max(half + 2, Math.min(W - half - 2, cx)),
      labelY: above ? top - 8 - (lines.length - 1) * LINE_H : bottom + 16,
      anchor: 'middle',
    };
  }).filter(Boolean);

  return { W, H, nodes, clusters, byId, curved: false };
}

// Narrow layout: one labelled band per chapter, gaps in rows, so markers keep a
// usable size on a phone.
function layoutNarrow(data) {
  const W = 320, pitchX = 32, pitchY = 38, side = 8;
  const perRow = Math.floor((W - side * 2) / pitchX);
  const nodes = [];
  const clusters = [];
  let y = 0;
  CHAPTERS.forEach(ch => {
    const members = data.filter(d => d.ch === ch);
    if (!members.length) return;
    const rows = Math.ceil(members.length / perRow);
    const labelY = y + 14;
    const top = y + 22;
    const h = rows * pitchY + 6;
    members.forEach((d, i) => {
      nodes.push({ ...d, x: side + pitchX / 2 + (i % perRow) * pitchX, y: top + 3 + pitchY / 2 + Math.floor(i / perRow) * pitchY });
    });
    clusters.push({
      ch, lines: [`${ch} · ${chapterName(ch)}`], labelX: 2, labelY, anchor: 'start',
      path: `M5,${top} H${W - 5} a5,5 0 0 1 5,5 V${top + h - 5} a5,5 0 0 1 -5,5 H5 a5,5 0 0 1 -5,-5 V${top + 5} a5,5 0 0 1 5,-5Z`,
    });
    y = top + h + 14;
  });
  const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
  return { W, H: y - 12, nodes, clusters, byId, curved: true };
}

function edgePath(s, t, curved) {
  if (!curved) return `M${s.x},${s.y}L${t.x},${t.y}`;
  // Arc over the row so a link is not hidden behind the markers between its ends.
  const dx = t.x - s.x, dy = t.y - s.y;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  if (len < 34) return `M${s.x},${s.y}L${t.x},${t.y}`;
  const bulge = Math.min(26, 12 + len * 0.12);
  const sign = dx >= 0 ? 1 : -1;
  const mx = (s.x + t.x) / 2 + (dy / len) * bulge * sign;
  const my = (s.y + t.y) / 2 - (dx / len) * bulge * sign;
  return `M${s.x},${s.y}Q${mx},${my} ${t.x},${t.y}`;
}

export default function NetworkGraph({ data, ui }) {
  const [wrapRef, width] = useElementWidth();
  const narrow = width != null && width < 520;

  const edges = useMemo(() => buildEdges(data), [data]);
  const layout = useMemo(() => (narrow ? layoutNarrow(data) : layoutWide(data, edges)), [data, edges, narrow]);
  const ids = useMemo(() => data.map(d => d.id), [data]);
  const roving = useRovingGaps(ids);

  const linked = new Set(edges.flatMap(e => [e.source, e.target]));
  const counts = CHAPTERS.map(ch => ({ ch, n: data.filter(d => d.ch === ch).length })).sort((a, b) => b.n - a.n);
  const label = `${data.length} evidence gaps grouped into ${CHAPTERS.length} chapters, with lines for the ${edges.length} cross-references between ${linked.size} of them. `
    + `${counts[0].ch} (${chapterName(counts[0].ch)}) has the most gaps, ${counts[0].n}.`;

  return (
    <div ref={wrapRef}>
      <svg
        ref={roving.ref}
        className={narrow ? 'chart chart--narrow' : 'chart'}
        viewBox={`0 0 ${layout.W} ${layout.H}`}
        role="group"
        aria-label={label}
        onKeyDown={roving.onKeyDown}
        style={{ maxWidth: narrow ? 420 : 760 }}
      >
        <g aria-hidden="true">
          {layout.clusters.map(c => <path key={c.ch} className="cluster" d={c.path} />)}
          {edges.map(e => {
            const s = layout.byId[e.source], t = layout.byId[e.target];
            const on = ui.shownId === e.source || ui.shownId === e.target;
            return <path key={`${e.source}-${e.target}`} className={on ? 'edge is-on' : 'edge'} d={edgePath(s, t, layout.curved)} />;
          })}
          {layout.clusters.map(c => c.lines.map((l, i) => (
            <text key={`${c.ch}-${i}`} className="halo" x={c.labelX} y={c.labelY + i * LINE_H} textAnchor={c.anchor}>{l.toUpperCase()}</text>
          )))}
        </g>
        {layout.nodes.map(n => (
          <ChartMarker key={n.id} d={n} x={n.x} y={n.y} ui={ui} tabStop={roving.tabStopId === n.id} onRove={roving.setRovingId} />
        ))}
      </svg>

      <p className="chart-note">
        All {data.length} gaps are shown. Each shaded area is one chapter of the Technical Report; a line joins two gaps where one explicitly cross-refers to the other.
      </p>
      <KeyboardHint />

      <DataDetails>
        <table className="data">
          <caption>Gaps and cross-references by chapter</caption>
          <thead>
            <tr>
              <th scope="col">Chapter</th>
              <th scope="col" className="num">Gaps</th>
              <th scope="col">Gap numbers</th>
              <th scope="col">Cross-references</th>
            </tr>
          </thead>
          <tbody>
            {CHAPTERS.map(ch => {
              const members = data.filter(d => d.ch === ch);
              const refs = edges.filter(e => layout.byId[e.source].ch === ch);
              return (
                <tr key={ch}>
                  <th scope="row">{ch}: {chapterName(ch)}</th>
                  <td className="num">{members.length}</td>
                  <td><GapNumbers items={members} /></td>
                  <td>{refs.length ? refs.map(e => `${e.source} to ${e.target}`).join('; ') : 'None'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="chart-note">{plural(edges.length, 'cross-reference')} in total; each is listed under the chapter of the gap that makes it.</p>
      </DataDetails>
    </div>
  );
}
