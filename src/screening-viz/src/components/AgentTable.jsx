import React, { useState, useMemo } from 'react';
import { TOTAL_AGENTS, categoryColor, agentsPhrase } from '../theme';

const COLUMNS = [
  { field: 'id', label: 'ID', className: 'col-id' },
  { field: 'agent', label: 'Agent', className: 'col-agent' },
  { field: 'category', label: 'Category', className: 'col-category' },
  { field: 'regulationShort', label: 'Source list', className: 'col-source' },
];

export default function AgentTable({ data }) {
  const [sortField, setSortField] = useState('agent');
  const [sortDirection, setSortDirection] = useState('asc');

  const sortedData = useMemo(() => {
    const sorted = [...data].sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (sortField === 'id') {
        aVal = Number(aVal);
        bVal = Number(bVal);
      }

      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [data, sortField, sortDirection]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedLabel = COLUMNS.find((c) => c.field === sortField).label;

  return (
    <div>
      <h2 id="title-agents" tabIndex={-1}>Agent table</h2>
      <p className="lede">
        {data.length === TOTAL_AGENTS
          ? `All ${agentsPhrase(TOTAL_AGENTS)}. `
          : `${agentsPhrase(data.length)} of ${TOTAL_AGENTS} match the current search and filters. `}
        Select a column heading to sort.
      </p>
      <p className="sr-only" role="status" aria-live="polite">
        Sorted by {sortedLabel}, {sortDirection === 'asc' ? 'ascending' : 'descending'}.
      </p>

      {data.length === 0 ? (
        <p className="empty">No agents match the current search and filters.</p>
      ) : (
        <div className="table-scroll agents-scroll" role="region" aria-labelledby="title-agents" tabIndex={0}>
          {/* Roles are written out because the narrow-screen layout changes the rows' CSS display. */}
          <table className="data-table agents-table" role="table" aria-labelledby="title-agents">
            <thead role="rowgroup">
              <tr role="row">
                {COLUMNS.map((col) => {
                  const active = sortField === col.field;
                  return (
                    <th
                      key={col.field}
                      role="columnheader"
                      scope="col"
                      className={col.className}
                      aria-sort={active ? (sortDirection === 'asc' ? 'ascending' : 'descending') : undefined}
                    >
                      <button type="button" className="sort-button" onClick={() => handleSort(col.field)}>
                        {col.label}
                        <span className="sort-icon" aria-hidden="true">
                          {active ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}
                        </span>
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody role="rowgroup">
              {sortedData.map((agent) => (
                <tr key={agent.id} role="row">
                  <td role="cell" className="col-id">{agent.id}</td>
                  <th role="rowheader" scope="row" className="col-agent">{agent.agent}</th>
                  <td role="cell" className="col-category">
                    <span className="swatch" aria-hidden="true" style={{ background: categoryColor(agent.category) }} />
                    {agent.category}
                  </td>
                  <td role="cell" className="col-source">{agent.regulationShort}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
