import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { REGULATION_COLORS } from '../data';

export default function RegulationOverlaps({ data, hoverId, setHoverId }) {
  const svgRef = useRef();

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = 1200;
    const height = 600;
    const margin = { top: 60, right: 50, bottom: 60, left: 50 };

    svg.attr('width', width).attr('height', height);

    // Group agents by name to find overlaps
    const agentMap = new Map();
    data.forEach(d => {
      if (!agentMap.has(d.agent)) {
        agentMap.set(d.agent, []);
      }
      agentMap.get(d.agent).push(d.regulationShort);
    });

    // Create overlap data
    const regulations = [...new Set(data.map(d => d.regulationShort))].sort();
    const overlapData = [];

    // Single regulations (no overlaps)
    regulations.forEach(reg => {
      const singleCount = Array.from(agentMap.entries())
        .filter(([agent, regs]) => regs.length === 1 && regs[0] === reg)
        .length;

      if (singleCount > 0) {
        overlapData.push({
          regulations: [reg],
          count: singleCount,
          label: reg,
          type: 'single'
        });
      }
    });

    // Pairwise overlaps
    for (let i = 0; i < regulations.length; i++) {
      for (let j = i + 1; j < regulations.length; j++) {
        const reg1 = regulations[i];
        const reg2 = regulations[j];

        const overlapCount = Array.from(agentMap.entries())
          .filter(([agent, regs]) =>
            regs.length === 2 &&
            regs.includes(reg1) &&
            regs.includes(reg2)
          )
          .length;

        if (overlapCount > 0) {
          overlapData.push({
            regulations: [reg1, reg2],
            count: overlapCount,
            label: `${reg1} ∩ ${reg2}`,
            type: 'pair'
          });
        }
      }
    }

    // Three-way overlap (if applicable)
    if (regulations.length >= 3) {
      const tripleCount = Array.from(agentMap.entries())
        .filter(([agent, regs]) => regs.length === 3)
        .length;

      if (tripleCount > 0) {
        overlapData.push({
          regulations: regulations,
          count: tripleCount,
          label: 'All Three',
          type: 'triple'
        });
      }
    }

    // Create scales
    const xScale = d3.scaleBand()
      .domain(overlapData.map(d => d.label))
      .range([margin.left, width - margin.right])
      .padding(0.2);

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(overlapData, d => d.count)])
      .range([height - margin.bottom, margin.top])
      .nice();

    // Add title
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', 30)
      .attr('text-anchor', 'middle')
      .attr('font-size', '18px')
      .attr('font-weight', '700')
      .attr('fill', '#2c3e50')
      .text('Agent Overlaps Between Regulations');

    // Add axes
    svg.append('g')
      .attr('transform', `translate(0, ${height - margin.bottom})`)
      .call(d3.axisBottom(xScale))
      .selectAll('text')
      .attr('font-size', '11px')
      .attr('fill', '#666');

    svg.append('g')
      .attr('transform', `translate(${margin.left}, 0)`)
      .call(d3.axisLeft(yScale))
      .selectAll('text')
      .attr('font-size', '11px')
      .attr('fill', '#666');

    // Add y-axis label
    svg.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -(height / 2))
      .attr('y', 20)
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .attr('font-weight', '600')
      .attr('fill', '#666')
      .text('Number of Agents');

    // Color function based on overlap type
    const getBarColor = (d) => {
      if (d.type === 'single') {
        return REGULATION_COLORS[d.regulations[0]];
      } else if (d.type === 'pair') {
        // Blend colors for overlap
        return '#8e44ad';
      } else {
        return '#34495e';
      }
    };

    // Draw bars
    const bars = svg.append('g')
      .attr('class', 'bars')
      .selectAll('.bar')
      .data(overlapData)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', d => xScale(d.label))
      .attr('y', d => yScale(d.count))
      .attr('width', xScale.bandwidth())
      .attr('height', d => yScale(0) - yScale(d.count))
      .attr('fill', getBarColor)
      .attr('stroke', '#fff')
      .attr('stroke-width', 1)
      .attr('opacity', 0.8)
      .style('cursor', 'pointer')
      .on('mouseover', function(event, d) {
        d3.select(this).attr('opacity', 1);
        // Show tooltip or detail
      })
      .on('mouseout', function(event, d) {
        d3.select(this).attr('opacity', 0.8);
      });

    // Add count labels on bars
    svg.append('g')
      .attr('class', 'bar-labels')
      .selectAll('.bar-label')
      .data(overlapData)
      .enter()
      .append('text')
      .attr('class', 'bar-label')
      .attr('x', d => xScale(d.label) + xScale.bandwidth() / 2)
      .attr('y', d => yScale(d.count) - 5)
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .attr('font-weight', '600')
      .attr('fill', '#2c3e50')
      .text(d => d.count);

    // Add regulation legend
    const legend = svg.append('g')
      .attr('class', 'regulation-legend')
      .attr('transform', `translate(${width - 200}, ${margin.top + 20})`);

    legend.append('text')
      .attr('x', 0)
      .attr('y', -10)
      .attr('font-size', '12px')
      .attr('font-weight', '600')
      .attr('fill', '#2c3e50')
      .text('Regulations');

    const legendItems = legend.selectAll('.legend-item')
      .data(regulations)
      .enter()
      .append('g')
      .attr('class', 'legend-item')
      .attr('transform', (d, i) => `translate(0, ${i * 20})`);

    legendItems.append('rect')
      .attr('x', 0)
      .attr('y', -8)
      .attr('width', 12)
      .attr('height', 12)
      .attr('fill', d => REGULATION_COLORS[d]);

    legendItems.append('text')
      .attr('x', 18)
      .attr('y', 0)
      .attr('font-size', '10px')
      .attr('alignment-baseline', 'middle')
      .attr('fill', '#333')
      .text(d => d);

    // Add explanation text
    svg.append('text')
      .attr('x', margin.left)
      .attr('y', height - 20)
      .attr('font-size', '10px')
      .attr('fill', '#666')
      .text('Agents may appear in multiple regulations. Overlaps show how many agents are covered by specific regulation combinations.');

  }, [data]);

  return (
    <div style={{ textAlign: 'center' }}>
      <svg ref={svgRef}></svg>
    </div>
  );
}