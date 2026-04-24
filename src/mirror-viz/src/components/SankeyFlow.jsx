import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { CH_FULL, RISK_FULL, REC_FULL, CH_COLORS, RISK_COLORS, REC_COLORS, CHAPTERS } from '../data';
import { multilineText } from '../utils';

const W = 820, H = 600;

export default function SankeyFlow({ data, isDark }) {
  const svgRef = useRef();

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${W} ${H}`);

    const labelColor = isDark ? '#ccc' : '#333';
    const filtered = data.filter(d => d.risk !== 'NA');

    const chNodes = CHAPTERS.filter(ch => filtered.some(d => d.ch === ch));
    const riskNodes = ['Cat 1', 'Cat 2', 'Cat 3'];
    const recNodes = ['Yes - High Priority', 'Yes - Low Priority', 'No'];

    const colX = [100, W / 2 - 10, W - 160];
    const nodeW = 16;
    const padTop = 30, padBottom = 20;
    const availH = H - padTop - padBottom;

    const chCounts = {};
    chNodes.forEach(ch => { chCounts[ch] = filtered.filter(d => d.ch === ch).length; });
    const riskCounts = {};
    riskNodes.forEach(r => { riskCounts[r] = filtered.filter(d => d.risk === r).length; });
    const recCounts = {};
    recNodes.forEach(r => { recCounts[r] = filtered.filter(d => (r === 'No' ? d.recDetail === 'No' : d.recDetail === r)).length; });

    function layoutCol(keys, counts) {
      const total = keys.reduce((s, k) => s + counts[k], 0);
      const gap = 8;
      const usable = availH - gap * (keys.length - 1);
      let y = padTop;
      const out = {};
      keys.forEach(k => {
        const h = Math.max(10, (counts[k] / total) * usable);
        out[k] = { y, h };
        y += h + gap;
      });
      return out;
    }

    const chLayout = layoutCol(chNodes, chCounts);
    const riskLayout = layoutCol(riskNodes, riskCounts);
    const recLayout = layoutCol(recNodes, recCounts);

    // Column headers
    const headerColor = isDark ? '#aaa' : '#888';
    svg.append('text').attr('x', colX[0] + nodeW / 2).attr('y', 16).attr('text-anchor', 'middle').attr('font-size', 11).attr('fill', headerColor).attr('font-weight', 600).text('Chapter');
    svg.append('text').attr('x', colX[1] + nodeW / 2).attr('y', 16).attr('text-anchor', 'middle').attr('font-size', 11).attr('fill', headerColor).attr('font-weight', 600).text('Risk Category');
    svg.append('text').attr('x', colX[2] + nodeW / 2).attr('y', 16).attr('text-anchor', 'middle').attr('font-size', 11).attr('fill', headerColor).attr('font-weight', 600).text('Recommendation');

    // Track stacking offsets
    const chOffsets = {}; chNodes.forEach(k => chOffsets[k] = 0);
    const riskOffsetsL = {}; riskNodes.forEach(k => riskOffsetsL[k] = 0);
    const riskOffsetsR = {}; riskNodes.forEach(k => riskOffsetsR[k] = 0);
    const recOffsets = {}; recNodes.forEach(k => recOffsets[k] = 0);

    // Chapter → Risk flows
    chNodes.forEach(ch => {
      riskNodes.forEach(risk => {
        const count = filtered.filter(d => d.ch === ch && d.risk === risk).length;
        if (!count) return;
        const sH = (count / chCounts[ch]) * chLayout[ch].h;
        const tH = (count / riskCounts[risk]) * riskLayout[risk].h;
        const sy = chLayout[ch].y + chOffsets[ch];
        const ty = riskLayout[risk].y + riskOffsetsL[risk];
        chOffsets[ch] += sH;
        riskOffsetsL[risk] += tH;

        const path = d3.path();
        const sx = colX[0] + nodeW;
        const tx = colX[1];
        const mx = (sx + tx) / 2;
        path.moveTo(sx, sy);
        path.bezierCurveTo(mx, sy, mx, ty, tx, ty);
        path.lineTo(tx, ty + tH);
        path.bezierCurveTo(mx, ty + tH, mx, sy + sH, sx, sy + sH);
        path.closePath();

        svg.append('path')
          .attr('d', path.toString())
          .attr('fill', RISK_COLORS[risk])
          .attr('opacity', 0.3);
      });
    });

    // Risk → Rec flows
    riskNodes.forEach(risk => {
      recNodes.forEach(rec => {
        const count = filtered.filter(d => d.risk === risk && (rec === 'No' ? d.recDetail === 'No' : d.recDetail === rec)).length;
        if (!count) return;
        const sH = (count / riskCounts[risk]) * riskLayout[risk].h;
        const tH = (count / recCounts[rec]) * recLayout[rec].h;
        const sy = riskLayout[risk].y + riskOffsetsR[risk];
        const ty = recLayout[rec].y + recOffsets[rec];
        riskOffsetsR[risk] += sH;
        recOffsets[rec] += tH;

        const path = d3.path();
        const sx = colX[1] + nodeW;
        const tx = colX[2];
        const mx = (sx + tx) / 2;
        path.moveTo(sx, sy);
        path.bezierCurveTo(mx, sy, mx, ty, tx, ty);
        path.lineTo(tx, ty + tH);
        path.bezierCurveTo(mx, ty + tH, mx, sy + sH, sx, sy + sH);
        path.closePath();

        svg.append('path')
          .attr('d', path.toString())
          .attr('fill', REC_COLORS[rec])
          .attr('opacity', 0.3);
      });
    });

    // Node bars + labels
    chNodes.forEach(ch => {
      svg.append('rect').attr('x', colX[0]).attr('y', chLayout[ch].y).attr('width', nodeW).attr('height', chLayout[ch].h).attr('fill', CH_COLORS(ch)).attr('rx', 3);
      multilineText(svg, colX[0] - 8, chLayout[ch].y + chLayout[ch].h / 2, CH_FULL[ch] || ch, { fontSize: 9, fill: labelColor, anchor: 'end', weight: '600' });
    });
    riskNodes.forEach(r => {
      svg.append('rect').attr('x', colX[1]).attr('y', riskLayout[r].y).attr('width', nodeW).attr('height', riskLayout[r].h).attr('fill', RISK_COLORS[r]).attr('rx', 3);
      multilineText(svg, colX[1] - 8, riskLayout[r].y + riskLayout[r].h / 2, RISK_FULL[r], { fontSize: 9, fill: labelColor, anchor: 'end', weight: '600' });
    });
    recNodes.forEach(r => {
      svg.append('rect').attr('x', colX[2]).attr('y', recLayout[r].y).attr('width', nodeW).attr('height', recLayout[r].h).attr('fill', REC_COLORS[r]).attr('rx', 3);
      multilineText(svg, colX[2] + nodeW + 10, recLayout[r].y + recLayout[r].h / 2, REC_FULL[r], { fontSize: 9, fill: labelColor, anchor: 'start', weight: '600' });
    });

  }, [data, isDark]);

  return <svg ref={svgRef} style={{ width: '100%', maxWidth: W, display: 'block' }} />;
}
