import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { VAL_MAP, RISK_COLORS } from '../data';
import { BUBBLE_POSITIONS } from '../utils';

const W = 820, H = 600;
const margin = { top: 30, right: 40, bottom: 55, left: 85 };

export default function BubbleMatrix({ data, hoverId, setHoverId, isDark }) {
  const svgRef = useRef();

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${W} ${H}`);

    const filtered = data.filter(d => d.resVal !== 'NA' && d.govVal !== 'NA');

    const labels = ['Low', 'Medium', 'High'];

    // Point scales — nodes cluster around the point, gridlines pass through it
    const xScale = d3.scalePoint().domain(labels).range([margin.left + 60, W - margin.right - 20]).padding(0.5);
    const yScale = d3.scalePoint().domain(labels).range([H - margin.bottom - 20, margin.top + 20]).padding(0.5);

    const gridColor = isDark ? '#333' : '#ddd';
    const axisColor = isDark ? '#888' : '#999';
    const labelColor = isDark ? '#aaa' : '#666';

    // Dashed crosshair gridlines through each point
    labels.forEach(l => {
      const x = xScale(l);
      svg.append('line')
        .attr('x1', x).attr('y1', margin.top).attr('x2', x).attr('y2', H - margin.bottom)
        .attr('stroke', gridColor).attr('stroke-width', 0.8).attr('stroke-dasharray', '4,3');
    });
    labels.forEach(l => {
      const y = yScale(l);
      svg.append('line')
        .attr('x1', margin.left).attr('y1', y).attr('x2', W - margin.right).attr('y2', y)
        .attr('stroke', gridColor).attr('stroke-width', 0.8).attr('stroke-dasharray', '4,3');
    });

    // High-value zone around the High/High intersection
    const hzPad = 55;
    const hzX = xScale('High') - hzPad;
    const hzY = yScale('High') - hzPad;
    const hzW = hzPad * 2;
    const hzH = hzPad * 2;
    svg.append('rect')
      .attr('x', hzX).attr('y', hzY).attr('width', hzW).attr('height', hzH)
      .attr('fill', isDark ? 'rgba(39,174,96,0.06)' : 'rgba(39,174,96,0.05)')
      .attr('stroke', '#27ae60')
      .attr('stroke-dasharray', '4,3')
      .attr('stroke-width', 1.5)
      .attr('rx', 4);

    svg.append('text')
      .attr('x', hzX + hzW - 4)
      .attr('y', hzY + 14)
      .attr('text-anchor', 'end')
      .attr('font-size', 10)
      .attr('fill', '#27ae60')
      .attr('font-style', 'italic')
      .attr('opacity', 0.7)
      .text('High-value zone');

    // Axis tick labels
    labels.forEach(l => {
      svg.append('text')
        .attr('x', xScale(l))
        .attr('y', H - margin.bottom + 24)
        .attr('text-anchor', 'middle')
        .attr('font-size', 12)
        .attr('fill', labelColor)
        .text(l);
    });
    labels.forEach(l => {
      svg.append('text')
        .attr('x', margin.left - 14)
        .attr('y', yScale(l) + 4)
        .attr('text-anchor', 'end')
        .attr('font-size', 12)
        .attr('fill', labelColor)
        .text(l);
    });

    // Axis titles
    svg.append('text')
      .attr('x', (margin.left + W - margin.right) / 2)
      .attr('y', H - 4)
      .attr('text-anchor', 'middle')
      .attr('font-size', 12)
      .attr('fill', axisColor)
      .text('Research Answer Quality \u2192');

    svg.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -(margin.top + H - margin.bottom) / 2)
      .attr('y', 12)
      .attr('text-anchor', 'middle')
      .attr('font-size', 12)
      .attr('fill', axisColor)
      .text('Governance Value \u2192');

    // Nodes: X = resVal, Y = govVal — jittered around the point
    const nodeG = svg.selectAll('.node').data(filtered, d => d.id).enter().append('g')
      .attr('class', 'node')
      .attr('data-id', d => d.id)
      .attr('transform', d => {
        const bp = BUBBLE_POSITIONS[d.id];
        const cx = xScale(d.resVal) + (bp ? bp.jx : 0);
        const cy = yScale(d.govVal) + (bp ? bp.jy : 0);
        return `translate(${cx},${cy})`;
      })
      .style('cursor', 'pointer')
      .on('mouseenter', (e, d) => setHoverId(d.id))
      .on('mouseleave', () => setHoverId(null));

    nodeG.each(function(d) {
      const g = d3.select(this);
      const s = 10;
      const isHighP = d.recDetail === 'Yes - High Priority';
      const isLowP = d.recDetail === 'Yes - Low Priority';
      const recStroke = (isHighP || isLowP) ? (isDark ? '#fff' : '#222') : (isDark ? '#444' : '#fff');
      const recWidth = (isHighP || isLowP) ? 2.5 : 1.5;
      const recDash = isLowP ? '4,2' : 'none';
      if (d.rec === 'Yes') {
        g.append('circle')
          .attr('r', s)
          .attr('fill', RISK_COLORS[d.risk])
          .attr('stroke', recStroke)
          .attr('stroke-width', recWidth)
          .attr('stroke-dasharray', recDash)
          .attr('opacity', 0.9);
      } else {
        g.append('rect')
          .attr('x', -s).attr('y', -s)
          .attr('width', s * 2).attr('height', s * 2)
          .attr('rx', 2)
          .attr('fill', RISK_COLORS[d.risk])
          .attr('stroke', isDark ? '#444' : '#fff')
          .attr('stroke-width', 1.5)
          .attr('opacity', 0.9);
      }
    });

  }, [data, setHoverId, isDark]);

  // Hover styling update only
  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll('.node').each(function(d) {
      const g = d3.select(this);
      const isHover = d.id === hoverId;
      g.select('circle, rect')
        .attr('opacity', hoverId == null ? 0.9 : isHover ? 1 : 0.2)
        .attr('stroke-width', isHover ? 3 : 1.5)
        .attr('stroke', isHover ? '#333' : '#fff');
    });
    if (hoverId != null) {
      svg.selectAll(`.node[data-id="${hoverId}"]`).raise();
    }
  }, [hoverId]);

  return <svg ref={svgRef} style={{ width: '100%', maxWidth: W, display: 'block' }} />;
}
