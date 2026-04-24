import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { CATEGORY_COLORS, REGULATION_COLORS } from '../data';
import { BUBBLE_POSITIONS } from '../utils';

export default function CategoryMatrix({ data, hoverId, setHoverId }) {
  const svgRef = useRef();

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = 1200;
    const height = 700;
    const margin = { top: 80, right: 150, bottom: 80, left: 150 };

    svg.attr('width', width).attr('height', height);

    // Get unique categories and regulations
    const categories = [...new Set(data.map(d => d.category))].sort();
    const regulations = [...new Set(data.map(d => d.regulationShort))].sort();

    // Create scales
    const xScale = d3.scaleBand()
      .domain(regulations)
      .range([margin.left, width - margin.right])
      .padding(0.1);

    const yScale = d3.scaleBand()
      .domain(categories)
      .range([margin.top, height - margin.bottom])
      .padding(0.1);

    // Create grid lines
    svg.append('g')
      .attr('class', 'grid-lines')
      .selectAll('.grid-line-x')
      .data(regulations)
      .enter()
      .append('line')
      .attr('class', 'grid-line-x')
      .attr('x1', d => xScale(d) + xScale.bandwidth() / 2)
      .attr('x2', d => xScale(d) + xScale.bandwidth() / 2)
      .attr('y1', margin.top)
      .attr('y2', height - margin.bottom)
      .attr('stroke', '#f0f0f0')
      .attr('stroke-width', 1);

    svg.append('g')
      .attr('class', 'grid-lines')
      .selectAll('.grid-line-y')
      .data(categories)
      .enter()
      .append('line')
      .attr('class', 'grid-line-y')
      .attr('x1', margin.left)
      .attr('x2', width - margin.right)
      .attr('y1', d => yScale(d) + yScale.bandwidth() / 2)
      .attr('y2', d => yScale(d) + yScale.bandwidth() / 2)
      .attr('stroke', '#f0f0f0')
      .attr('stroke-width', 1);

    // Add axis labels
    svg.append('g')
      .attr('class', 'x-axis')
      .selectAll('.x-label')
      .data(regulations)
      .enter()
      .append('text')
      .attr('class', 'x-label')
      .attr('x', d => xScale(d) + xScale.bandwidth() / 2)
      .attr('y', margin.top - 20)
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .attr('font-weight', '600')
      .attr('fill', d => REGULATION_COLORS[d])
      .text(d => d);

    svg.append('g')
      .attr('class', 'y-axis')
      .selectAll('.y-label')
      .data(categories)
      .enter()
      .append('text')
      .attr('class', 'y-label')
      .attr('x', margin.left - 20)
      .attr('y', d => yScale(d) + yScale.bandwidth() / 2)
      .attr('text-anchor', 'end')
      .attr('alignment-baseline', 'middle')
      .attr('font-size', '12px')
      .attr('font-weight', '600')
      .attr('fill', d => CATEGORY_COLORS[d])
      .text(d => d);

    // Add title
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', 30)
      .attr('text-anchor', 'middle')
      .attr('font-size', '18px')
      .attr('font-weight', '700')
      .attr('fill', '#2c3e50')
      .text('Biological Agents by Category and Regulation');

    // Draw data points
    const circles = svg.append('g')
      .attr('class', 'data-points')
      .selectAll('.agent-circle')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'agent-circle')
      .attr('cx', d => {
        const baseX = xScale(d.regulationShort) + xScale.bandwidth() / 2;
        const jitter = BUBBLE_POSITIONS[d.id]?.jx || 0;
        return baseX + jitter;
      })
      .attr('cy', d => {
        const baseY = yScale(d.category) + yScale.bandwidth() / 2;
        const jitter = BUBBLE_POSITIONS[d.id]?.jy || 0;
        return baseY + jitter;
      })
      .attr('r', 4)
      .attr('fill', d => CATEGORY_COLORS[d.category])
      .attr('stroke', '#fff')
      .attr('stroke-width', 1)
      .attr('opacity', 0.8)
      .style('cursor', 'pointer')
      .on('mouseover', function(event, d) {
        setHoverId(d.id);
      })
      .on('mouseout', function() {
        // Don't clear hover immediately to allow for detail card interaction
      });

    // Add count labels in each cell
    const cellData = [];
    categories.forEach(category => {
      regulations.forEach(regulation => {
        const count = data.filter(d => d.category === category && d.regulationShort === regulation).length;
        if (count > 0) {
          cellData.push({ category, regulation, count });
        }
      });
    });

    svg.append('g')
      .attr('class', 'cell-counts')
      .selectAll('.cell-count')
      .data(cellData)
      .enter()
      .append('text')
      .attr('class', 'cell-count')
      .attr('x', d => xScale(d.regulation) + xScale.bandwidth() / 2)
      .attr('y', d => yScale(d.category) + yScale.bandwidth() - 10)
      .attr('text-anchor', 'middle')
      .attr('font-size', '10px')
      .attr('font-weight', '600')
      .attr('fill', '#666')
      .text(d => d.count);

    // Add legend
    const legend = svg.append('g')
      .attr('class', 'legend')
      .attr('transform', `translate(${width - 140}, ${margin.top})`);

    legend.append('text')
      .attr('x', 0)
      .attr('y', -10)
      .attr('font-size', '12px')
      .attr('font-weight', '600')
      .attr('fill', '#2c3e50')
      .text('Categories');

    const legendItems = legend.selectAll('.legend-item')
      .data(categories)
      .enter()
      .append('g')
      .attr('class', 'legend-item')
      .attr('transform', (d, i) => `translate(0, ${i * 20})`);

    legendItems.append('circle')
      .attr('cx', 8)
      .attr('cy', 0)
      .attr('r', 4)
      .attr('fill', d => CATEGORY_COLORS[d]);

    legendItems.append('text')
      .attr('x', 18)
      .attr('y', 4)
      .attr('font-size', '10px')
      .attr('fill', '#333')
      .text(d => d);

  }, [data]);

  // Update hover styles
  useEffect(() => {
    const svg = d3.select(svgRef.current);

    svg.selectAll('.agent-circle')
      .attr('stroke-width', d => d.id === hoverId ? 3 : 1)
      .attr('stroke', d => d.id === hoverId ? '#2c3e50' : '#fff')
      .attr('r', d => d.id === hoverId ? 6 : 4)
      .attr('opacity', hoverId ? (d => d.id === hoverId ? 1 : 0.3) : 0.8);

  }, [hoverId]);

  return (
    <div style={{ textAlign: 'center' }}>
      <svg ref={svgRef}></svg>
    </div>
  );
}