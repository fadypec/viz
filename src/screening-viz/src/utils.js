export function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Precompute stable jittered positions for bubble matrix
import { RAW_DATA } from './data';
export const BUBBLE_POSITIONS = (() => {
  const p = {};
  const rng = seededRandom(42);
  RAW_DATA.forEach(d => {
    p[d.id] = {
      jx: (rng() - 0.5) * 20,
      jy: (rng() - 0.5) * 20
    };
  });
  return p;
})();

export function multilineText(svg, x, y, text, opts = {}) {
  const lines = text.split("\\n");
  const { fontSize = 9, fill = "#333", anchor = "middle", weight = "600" } = opts;
  const lineH = fontSize * 1.25;
  const startY = y - ((lines.length - 1) * lineH) / 2;
  lines.forEach((line, i) => {
    svg.append("text")
      .attr("x", x)
      .attr("y", startY + i * lineH)
      .attr("text-anchor", anchor)
      .attr("font-size", fontSize)
      .attr("fill", fill)
      .attr("font-weight", weight)
      .text(line);
  });
}

export function truncateText(text, maxLength = 30) {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

export function searchAgents(agents, searchTerm) {
  if (!searchTerm) return agents;
  const term = searchTerm.toLowerCase();
  return agents.filter(agent =>
    agent.agent.toLowerCase().includes(term) ||
    agent.category.toLowerCase().includes(term) ||
    agent.regulationShort.toLowerCase().includes(term)
  );
}