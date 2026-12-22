import React, { useMemo } from 'react';
import * as d3 from 'd3';
import { CHAPTERS } from '../data';
import { RISK, REC, REC_KEYS, chapterLines, chapterName } from '../theme';
import { plural, useElementWidth } from '../utils';
import DataDetails from './DataDetails';

// Two fixed designs: the 670px reading column, and a narrow one for phones that
// uses short labels (spelled out under the chart) and larger text (.chart--narrow),
// so the text is still 12px or more when the chart is drawn 288px wide.
// riskW is the width of the middle column; in the narrow design its label sits inside it.
const LAYOUTS = {
  wide: { W: 670, H: 540, colX: [168, 333, 498], riskW: 14, short: false, charW: 7.2, lineH: 14 },
  narrow: { W: 320, H: 600, colX: [40, 100, 236], riskW: 88, short: true, charW: 8.1, lineH: 16 },
};
const RISKS = ['Cat 1', 'Cat 2', 'Cat 3'];
const NODE_W = 14;
const PAD_TOP = 28, PAD_BOTTOM = 6, GAP = 8;

const REC_SHORT = { 'Yes - High Priority': 'HIGH', 'Yes - Low Priority': 'LOW', 'No': 'NO' };
const REC_LINES = {
  'Yes - High Priority': ['RECOMMENDED,', 'HIGH PRIORITY'],
  'Yes - Low Priority': ['RECOMMENDED,', 'LOW PRIORITY'],
  'No': ['NOT RECOMMENDED'],
};

function layoutColumn(keys, counts, H) {
  const total = keys.reduce((s, k) => s + counts[k], 0);
  const usable = H - PAD_TOP - PAD_BOTTOM - GAP * (keys.length - 1);
  let y = PAD_TOP;
  const out = {};
  keys.forEach(k => {
    const h = Math.max(10, (counts[k] / total) * usable);
    out[k] = { y, h };
    y += h + GAP;
  });
  return out;
}

function ribbon(sx, sy, sH, tx, ty, tH) {
  const p = d3.path();
  const mx = (sx + tx) / 2;
  p.moveTo(sx, sy);
  p.bezierCurveTo(mx, sy, mx, ty, tx, ty);
  p.lineTo(tx, ty + tH);
  p.bezierCurveTo(mx, ty + tH, mx, sy + sH, sx, sy + sH);
  p.closePath();
  return p.toString();
}

// Lines of a label, centred vertically on `cy`. `backed` puts a cream panel behind
// a label that sits on top of the bands.
function Label({ x, cy, lines, anchor, backed, lineH = 14, charW = 7.2 }) {
  const y0 = cy - ((lines.length - 1) * lineH) / 2 + 4;
  const w = Math.max(...lines.map(l => l.length)) * charW + 8;
  return (
    <>
      {backed && (
        <rect className="label-back" x={anchor === 'end' ? x - w + 4 : x - 4} y={y0 - 12} width={w} height={lines.length * lineH + 3} rx={2} />
      )}
      {lines.map((line, i) => (
        <text key={i} x={x} y={y0 + i * lineH} textAnchor={anchor}>{line.toUpperCase()}</text>
      ))}
    </>
  );
}

// The count goes on the last line of a label.
const withCount = (lines, count) => lines.map((l, i) => (i === lines.length - 1 ? `${l} · ${count}` : l));

export default function SankeyFlow({ data }) {
  const [wrapRef, width] = useElementWidth();
  const L = width != null && width < 520 ? LAYOUTS.narrow : LAYOUTS.wide;
  const { W, H, colX: COL_X, riskW: RISK_W } = L;

  const model = useMemo(() => {
    const rated = data.filter(d => d.risk !== 'NA');
    const chapters = CHAPTERS.filter(ch => rated.some(d => d.ch === ch));
    const n = pred => rated.filter(pred).length;

    const chCounts = Object.fromEntries(chapters.map(ch => [ch, n(d => d.ch === ch)]));
    const riskCounts = Object.fromEntries(RISKS.map(r => [r, n(d => d.risk === r)]));
    const recCounts = Object.fromEntries(REC_KEYS.map(r => [r, n(d => d.recDetail === r)]));
    const chRisk = Object.fromEntries(chapters.map(ch => [ch, Object.fromEntries(RISKS.map(r => [r, n(d => d.ch === ch && d.risk === r)]))]));
    const riskRec = Object.fromEntries(RISKS.map(r => [r, Object.fromEntries(REC_KEYS.map(k => [k, n(d => d.risk === r && d.recDetail === k)]))]));

    const chLayout = layoutColumn(chapters, chCounts, H);
    const riskLayout = layoutColumn(RISKS, riskCounts, H);
    const recLayout = layoutColumn(REC_KEYS, recCounts, H);

    const flows = [];
    const chOff = {}, riskOffL = {}, riskOffR = {}, recOff = {};
    chapters.forEach(ch => {
      RISKS.forEach(risk => {
        const count = chRisk[ch][risk];
        if (!count) return;
        const sH = (count / chCounts[ch]) * chLayout[ch].h;
        const tH = (count / riskCounts[risk]) * riskLayout[risk].h;
        const sy = chLayout[ch].y + (chOff[ch] || 0);
        const ty = riskLayout[risk].y + (riskOffL[risk] || 0);
        chOff[ch] = (chOff[ch] || 0) + sH;
        riskOffL[risk] = (riskOffL[risk] || 0) + tH;
        flows.push({ key: `${ch}>${risk}`, risk, d: ribbon(COL_X[0] + NODE_W, sy, sH, COL_X[1], ty, tH) });
      });
    });
    RISKS.forEach(risk => {
      REC_KEYS.forEach(rec => {
        const count = riskRec[risk][rec];
        if (!count) return;
        const sH = (count / riskCounts[risk]) * riskLayout[risk].h;
        const tH = (count / recCounts[rec]) * recLayout[rec].h;
        const sy = riskLayout[risk].y + (riskOffR[risk] || 0);
        const ty = recLayout[rec].y + (recOff[rec] || 0);
        riskOffR[risk] = (riskOffR[risk] || 0) + sH;
        recOff[rec] = (recOff[rec] || 0) + tH;
        flows.push({ key: `${risk}>${rec}`, risk, d: ribbon(COL_X[1] + RISK_W, sy, sH, COL_X[2], ty, tH) });
      });
    });

    return { rated, chapters, chCounts, riskCounts, recCounts, chRisk, riskRec, chLayout, riskLayout, recLayout, flows };
  }, [data, H, COL_X, RISK_W]);

  const { rated, chapters, chCounts, riskCounts, recCounts, chRisk, riskRec, chLayout, riskLayout, recLayout, flows } = model;
  const unrated = data.length - rated.length;
  const recTotal = recCounts['Yes - High Priority'] + recCounts['Yes - Low Priority'];

  const riskSentences = RISKS.map(r => {
    const rec = riskRec[r]['Yes - High Priority'] + riskRec[r]['Yes - Low Priority'];
    return `${RISK[r].label} (${RISK[r].name}) has ${plural(riskCounts[r], 'gap')}, ${rec === 0 ? 'none' : rec} recommended`;
  }).join('; ');
  const label = `Flow of ${rated.length} rated evidence gaps from ${chapters.length} chapters, through 3 risk categories, to a recommendation. `
    + `${riskSentences}. In total ${recTotal} are recommended (${recCounts['Yes - High Priority']} high priority, ${recCounts['Yes - Low Priority']} low priority) `
    + `and ${recCounts.No} are not. The counts are in the table below the chart.`;

  return (
    <div ref={wrapRef}>
      <svg className={L.short ? 'chart chart--narrow' : 'chart'} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} style={{ maxWidth: L.short ? 420 : 760 }}>
        {L.short ? (
          <>
            <text className="quiet" x={0} y={13}>CHAPTER</text>
            <text className="quiet" x={COL_X[1] + RISK_W / 2} y={13} textAnchor="middle">RISK</text>
            <text className="quiet" x={W} y={13} textAnchor="end">RECOMMENDATION</text>
          </>
        ) : (
          <>
            <text className="quiet" x={COL_X[0] + NODE_W} y={12} textAnchor="end">CHAPTER</text>
            <text className="quiet" x={COL_X[1] + NODE_W} y={12} textAnchor="end">RISK CATEGORY</text>
            <text className="quiet" x={COL_X[2]} y={12} textAnchor="start">RECOMMENDATION</text>
          </>
        )}

        {flows.map(f => <path key={f.key} className="flow" d={f.d} style={{ fill: RISK[f.risk].fill }} />)}

        {chapters.map(ch => (
          <g key={ch}>
            <rect className="node node--plain" x={COL_X[0]} y={chLayout[ch].y} width={NODE_W} height={chLayout[ch].h} />
            <Label x={COL_X[0] - 5} cy={chLayout[ch].y + chLayout[ch].h / 2} lines={L.short ? [ch, String(chCounts[ch])] : withCount(chapterLines(ch), chCounts[ch])} anchor="end" lineH={L.lineH} charW={L.charW} />
          </g>
        ))}
        {RISKS.map(r => (
          <g key={r}>
            <rect className="node" x={COL_X[1]} y={riskLayout[r].y} width={RISK_W} height={riskLayout[r].h} style={{ fill: RISK[r].fill }} />
            {L.short ? (
              // Inside the block, in the text colour chosen for that fill (theme.js).
              <text x={COL_X[1] + RISK_W / 2} y={riskLayout[r].y + riskLayout[r].h / 2 + 5} textAnchor="middle" style={{ fill: RISK[r].ink }}>
                {`${RISK[r].label} · ${riskCounts[r]}`.toUpperCase()}
              </text>
            ) : (
              <Label x={COL_X[1] - 8} cy={riskLayout[r].y + riskLayout[r].h / 2} lines={[`${RISK[r].label} · ${riskCounts[r]}`, RISK[r].name]} anchor="end" backed />
            )}
          </g>
        ))}
        {REC_KEYS.map(r => (
          <g key={r}>
            <rect className="node" x={COL_X[2]} y={recLayout[r].y} width={NODE_W} height={recLayout[r].h} style={{ fill: REC[r].fill }} />
            <Label x={COL_X[2] + NODE_W + 6} cy={recLayout[r].y + recLayout[r].h / 2} lines={L.short ? [REC_SHORT[r], String(recCounts[r])] : withCount(REC_LINES[r], recCounts[r])} anchor="start" lineH={L.lineH} charW={L.charW} />
          </g>
        ))}
      </svg>

      <p className="chart-note">
        n = {rated.length} shown; {unrated} of the {data.length} gaps have no risk category and are left out.
        Bands keep the colour of their risk category from left to right; the number {L.short ? 'with' : 'after'} each label is its count of gaps.
      </p>

      {L.short && (
        <p className="chart-note">
          Chapters: {chapters.map(ch => `${ch} ${chapterName(ch)}`).join('; ')}.
          Risk categories: {RISKS.map(r => `${RISK[r].label} ${RISK[r].name}`).join('; ')}.
          Recommendation: High and Low are recommended gaps of high and low priority; No is not recommended.
        </p>
      )}

      <DataDetails summary="Show the counts as tables">
        <table className="data">
          <caption>Gaps by chapter and risk category</caption>
          <thead>
            <tr>
              <th scope="col">Chapter</th>
              {RISKS.map(r => <th key={r} scope="col" className="num">{RISK[r].label}: {RISK[r].name}</th>)}
              <th scope="col" className="num">Total</th>
            </tr>
          </thead>
          <tbody>
            {chapters.map(ch => (
              <tr key={ch}>
                <th scope="row">{ch}: {chapterName(ch)}</th>
                {RISKS.map(r => <td key={r} className="num">{chRisk[ch][r]}</td>)}
                <td className="num">{chCounts[ch]}</td>
              </tr>
            ))}
            <tr className="total-row">
              <th scope="row">All chapters</th>
              {RISKS.map(r => <td key={r} className="num">{riskCounts[r]}</td>)}
              <td className="num">{rated.length}</td>
            </tr>
          </tbody>
        </table>

        <table className="data">
          <caption>Gaps by risk category and recommendation</caption>
          <thead>
            <tr>
              <th scope="col">Risk category</th>
              {REC_KEYS.map(k => <th key={k} scope="col" className="num">{REC[k].label}</th>)}
              <th scope="col" className="num">Total</th>
            </tr>
          </thead>
          <tbody>
            {RISKS.map(r => (
              <tr key={r}>
                <th scope="row">{RISK[r].label}: {RISK[r].name}</th>
                {REC_KEYS.map(k => <td key={k} className="num">{riskRec[r][k]}</td>)}
                <td className="num">{riskCounts[r]}</td>
              </tr>
            ))}
            <tr className="total-row">
              <th scope="row">All categories</th>
              {REC_KEYS.map(k => <td key={k} className="num">{recCounts[k]}</td>)}
              <td className="num">{rated.length}</td>
            </tr>
          </tbody>
        </table>
      </DataDetails>
    </div>
  );
}
