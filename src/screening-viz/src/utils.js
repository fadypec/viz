export function searchAgents(agents, searchTerm) {
  const term = searchTerm.trim().toLowerCase();
  if (!term) return agents;
  return agents.filter(agent =>
    agent.agent.toLowerCase().includes(term) ||
    agent.category.toLowerCase().includes(term) ||
    agent.regulationShort.toLowerCase().includes(term)
  );
}
