import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { CH_COLORS, CH_FULL, CHAPTERS } from '../data';

const W = 800, H = 600;
const NODE_R = 10;

// Place label on the outside edge of a cluster, away from canvas center
function labelOutside(svg, centroid, bbox, ch, isDark) {
  const midX = W / 2, midY = H / 2;
  const dx = centroid[0] - midX, dy = centroid[1] - midY;
  const label = (CH_FULL[ch] || ch).replace('\n', ' ');
  let lx, ly, anchor = 'middle';

  // Pick the side of the bbox furthest from canvas center
  if (Math.abs(dy) > Math.abs(dx)) {
    // Vertical offset dominates — place above or below
    lx = centroid[0];
    ly = dy >= 0 ? bbox[3] + 16 : bbox[1] - 8;
  } else {
    // Horizontal offset dominates — place left or right
    ly = centroid[1] + 4;
    if (dx >= 0) {
      lx = bbox[2] + 8;
      anchor = 'start';
    } else {
      lx = bbox[0] - 8;
      anchor = 'end';
    }
  }

  svg.append('text')
    .attr('x', lx).attr('y', ly)
    .attr('text-anchor', anchor)
    .attr('font-size', 10)
    .attr('fill', CH_COLORS(ch))
    .attr('opacity', 0.7)
    .attr('font-weight', 600)
    .text(label);
}

export default function NetworkGraph({ data, hoverId, setHoverId, isDark }) {
  const svgRef = useRef();

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${W} ${H}`);

    // Build edges from links arrays
    const edges = [];
    data.forEach(d => {
      if (d.links) {
        d.links.forEach(targetId => {
          if (data.find(t => t.id === targetId)) {
            edges.push({ source: d.id, target: targetId });
          }
        });
      }
    });

    const nodes = data.map(d => ({ ...d, id: d.id }));
    const nodeMap = {};
    nodes.forEach(n => { nodeMap[n.id] = n; });

    // Uniform node radius
    const rScale = () => NODE_R;

    // Assign chapter target positions in a circle around center
    const chTargets = {};
    const cx = W / 2, cy = H / 2, spread = 180;
    CHAPTERS.forEach((ch, i) => {
      const angle = (i / CHAPTERS.length) * 2 * Math.PI - Math.PI / 2;
      chTargets[ch] = { x: cx + Math.cos(angle) * spread, y: cy + Math.sin(angle) * spread };
    });

    // Build link objects for d3
    const simLinks = edges.map(e => ({ source: nodeMap[e.source], target: nodeMap[e.target] }));

    const sim = d3.forceSimulation(nodes)
      .force('charge', d3.forceManyBody().strength(-50))
      .force('collision', d3.forceCollide(d => rScale(d) + 4))
      .force('link', d3.forceLink(simLinks).distance(50).strength(0.3))
      // Pull nodes toward their chapter cluster target
      .force('clusterX', d3.forceX(d => chTargets[d.ch].x).strength(0.35))
      .force('clusterY', d3.forceY(d => chTargets[d.ch].y).strength(0.35))
      .stop();

    for (let i = 0; i < 300; i++) sim.tick();

    // Clamp positions within bounds
    const pad = 40;
    nodes.forEach(n => {
      n.x = Math.max(pad, Math.min(W - pad, n.x));
      n.y = Math.max(pad, Math.min(H - pad, n.y));
    });

    // Draw convex hulls per chapter
    CHAPTERS.forEach(ch => {
      const chNodes = nodes.filter(n => n.ch === ch);
      if (chNodes.length === 0) return;

      const centroid = [d3.mean(chNodes, n => n.x), d3.mean(chNodes, n => n.y)];
      const hullPad = 35;

      if (chNodes.length < 3) {
        // For tiny clusters, draw a rounded ellipse
        const rx = chNodes.length === 1 ? 30 : Math.max(30, (Math.max(...chNodes.map(n => n.x)) - Math.min(...chNodes.map(n => n.x))) / 2 + hullPad);
        const ry = chNodes.length === 1 ? 30 : Math.max(30, (Math.max(...chNodes.map(n => n.y)) - Math.min(...chNodes.map(n => n.y))) / 2 + hullPad);
        svg.append('ellipse')
          .attr('cx', centroid[0]).attr('cy', centroid[1])
          .attr('rx', rx).attr('ry', ry)
          .attr('fill', CH_COLORS(ch))
          .attr('fill-opacity', isDark ? 0.06 : 0.1)
          .attr('stroke', CH_COLORS(ch))
          .attr('stroke-opacity', isDark ? 0.2 : 0.3)
          .attr('stroke-width', 1.5);

        labelOutside(svg, centroid, [centroid[0] - rx, centroid[1] - ry, centroid[0] + rx, centroid[1] + ry], ch, isDark);
        return;
      }

      const points = chNodes.map(n => [n.x, n.y]);
      const hull = d3.polygonHull(points);
      if (!hull) return;

      // Expand hull outward
      const expanded = hull.map(([x, y]) => {
        const dx = x - centroid[0], dy = y - centroid[1];
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        return [x + (dx / len) * hullPad, y + (dy / len) * hullPad];
      });

      // Draw smooth hull using cardinal closed curve
      const lineGen = d3.line().curve(d3.curveCatmullRomClosed.alpha(0.5));

      svg.append('path')
        .attr('d', lineGen(expanded))
        .attr('fill', CH_COLORS(ch))
        .attr('fill-opacity', isDark ? 0.06 : 0.1)
        .attr('stroke', CH_COLORS(ch))
        .attr('stroke-opacity', isDark ? 0.2 : 0.3)
        .attr('stroke-width', 1.5);

      // Bounding box of expanded hull for label placement
      const exXs = expanded.map(p => p[0]), exYs = expanded.map(p => p[1]);
      const bbox = [Math.min(...exXs), Math.min(...exYs), Math.max(...exXs), Math.max(...exYs)];
      labelOutside(svg, centroid, bbox, ch, isDark);
    });

    // Edges
    edges.forEach(e => {
      const s = e.source.id != null ? e.source : nodeMap[e.source];
      const t = e.target.id != null ? e.target : nodeMap[e.target];
      if (!s || !t) return;
      svg.append('line')
        .attr('x1', s.x).attr('y1', s.y)
        .attr('x2', t.x).attr('y2', t.y)
        .attr('stroke', isDark ? '#555' : '#bbb')
        .attr('stroke-width', 1.5)
        .attr('opacity', 0.5);
    });

    // Nodes
    const nodeG = svg.selectAll('.node').data(nodes, d => d.id).enter().append('g')
      .attr('class', 'node')
      .attr('data-id', d => d.id)
      .attr('transform', d => `translate(${d.x},${d.y})`)
      .style('cursor', 'pointer')
      .on('mouseenter', (e, d) => setHoverId(d.id))
      .on('mouseleave', () => setHoverId(null));

    nodeG.append('circle')
      .attr('r', d => rScale(d))
      .attr('fill', d => CH_COLORS(d.ch))
      .attr('stroke', d => d.recDetail === 'Yes - High Priority' ? (isDark ? '#fff' : '#222')
                         : d.recDetail === 'Yes - Low Priority' ? (isDark ? '#fff' : '#222')
                         : (isDark ? '#222' : '#fff'))
      .attr('stroke-width', d => d.recDetail?.startsWith('Yes') ? 2.5 : 1.5)
      .attr('stroke-dasharray', d => d.recDetail === 'Yes - Low Priority' ? '4,2' : 'none')
      .attr('opacity', 0.9);

    nodeG.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('font-size', 9)
      .attr('fill', '#fff')
      .attr('font-weight', 700)
      .attr('pointer-events', 'none')
      .text(d => d.id);

    // Legend
    const legX = W - 170, legY = 10;
    const leg = svg.append('g').attr('transform', `translate(${legX},${legY})`);
    const legBg = isDark ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.85)';
    const legText = isDark ? '#ccc' : '#555';
    const legStroke = isDark ? '#fff' : '#222';

    leg.append('rect').attr('x', -8).attr('y', -6).attr('width', 168).attr('height', 62)
      .attr('fill', legBg).attr('rx', 6).attr('stroke', isDark ? '#444' : '#ddd').attr('stroke-width', 0.5);

    // High priority
    leg.append('circle').attr('cx', 10).attr('cy', 12).attr('r', 7)
      .attr('fill', '#aaa').attr('stroke', legStroke).attr('stroke-width', 2.5);
    leg.append('text').attr('x', 24).attr('y', 16).attr('font-size', 10).attr('fill', legText).text('Rec\u2019d \u2014 High Priority');

    // Low priority
    leg.append('circle').attr('cx', 10).attr('cy', 34).attr('r', 7)
      .attr('fill', '#aaa').attr('stroke', legStroke).attr('stroke-width', 2.5).attr('stroke-dasharray', '4,2');
    leg.append('text').attr('x', 24).attr('y', 38).attr('font-size', 10).attr('fill', legText).text('Rec\u2019d \u2014 Low Priority');

  }, [data, setHoverId, isDark]);

  // Hover effect — update only, never redraw
  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll('.node').each(function(d) {
      const g = d3.select(this);
      g.select('circle').attr('opacity', hoverId == null ? 0.9 : d.id === hoverId ? 1 : 0.15);
      g.select('text').attr('opacity', hoverId == null ? 1 : d.id === hoverId ? 1 : 0.15);
    });
    if (hoverId != null) {
      svg.selectAll(`.node[data-id="${hoverId}"]`).raise();
    }
  }, [hoverId]);

  return <svg ref={svgRef} style={{ width: '100%', maxWidth: W, display: 'block' }} />;
}
