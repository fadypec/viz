import React, { useState, useMemo } from 'react';
import { CATEGORY_COLORS, REGULATION_COLORS } from '../data';

export default function AgentTable({ data, hoverId, setHoverId }) {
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

  const getSortIcon = (field) => {
    if (sortField !== field) return '↕';
    return sortDirection === 'asc' ? '↑' : '↓';
  };

  return (
    <div style={{ maxHeight: '70vh', overflowY: 'auto' }}>
      <div style={{ marginBottom: '15px' }}>
        <h3 style={{
          margin: '0 0 10px 0',
          fontSize: '18px',
          fontWeight: '700',
          color: '#2c3e50'
        }}>
          Agent Directory ({data.length} agents)
        </h3>
        <p style={{ margin: 0, fontSize: '0.9rem', color: '#6c757d' }}>
          Click column headers to sort. Hover rows for details.
        </p>
      </div>

      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        fontSize: '0.85rem'
      }}>
        <thead>
          <tr style={{ backgroundColor: '#f8f9fa' }}>
            <th style={{
              padding: '12px 8px',
              textAlign: 'left',
              fontWeight: '600',
              borderBottom: '2px solid #dee2e6',
              cursor: 'pointer',
              userSelect: 'none',
              width: '60px'
            }}
            onClick={() => handleSort('id')}>
              ID {getSortIcon('id')}
            </th>
            <th style={{
              padding: '12px 8px',
              textAlign: 'left',
              fontWeight: '600',
              borderBottom: '2px solid #dee2e6',
              cursor: 'pointer',
              userSelect: 'none'
            }}
            onClick={() => handleSort('agent')}>
              Agent {getSortIcon('agent')}
            </th>
            <th style={{
              padding: '12px 8px',
              textAlign: 'left',
              fontWeight: '600',
              borderBottom: '2px solid #dee2e6',
              cursor: 'pointer',
              userSelect: 'none',
              width: '120px'
            }}
            onClick={() => handleSort('category')}>
              Category {getSortIcon('category')}
            </th>
            <th style={{
              padding: '12px 8px',
              textAlign: 'left',
              fontWeight: '600',
              borderBottom: '2px solid #dee2e6',
              cursor: 'pointer',
              userSelect: 'none',
              width: '180px'
            }}
            onClick={() => handleSort('regulationShort')}>
              Regulation {getSortIcon('regulationShort')}
            </th>
          </tr>
        </thead>
        <tbody>
          {sortedData.map((agent) => (
            <tr
              key={agent.id}
              style={{
                backgroundColor: hoverId === agent.id ? '#e3f2fd' : 'white',
                cursor: 'pointer',
                borderBottom: '1px solid #e9ecef'
              }}
              onMouseEnter={() => setHoverId(agent.id)}
              onMouseLeave={() => setHoverId(null)}
            >
              <td style={{
                padding: '10px 8px',
                color: '#6c757d',
                fontFamily: 'monospace',
                fontSize: '0.8rem'
              }}>
                {agent.id}
              </td>
              <td style={{
                padding: '10px 8px',
                fontWeight: hoverId === agent.id ? '600' : '400',
                lineHeight: '1.3'
              }}>
                {agent.agent}
              </td>
              <td style={{ padding: '10px 8px' }}>
                <span style={{
                  display: 'inline-block',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '0.75rem',
                  fontWeight: '600',
                  backgroundColor: CATEGORY_COLORS[agent.category] + '20',
                  color: CATEGORY_COLORS[agent.category],
                  border: `1px solid ${CATEGORY_COLORS[agent.category]}40`
                }}>
                  {agent.category}
                </span>
              </td>
              <td style={{ padding: '10px 8px' }}>
                <span style={{
                  display: 'inline-block',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '0.75rem',
                  fontWeight: '600',
                  backgroundColor: REGULATION_COLORS[agent.regulationShort] + '20',
                  color: REGULATION_COLORS[agent.regulationShort],
                  border: `1px solid ${REGULATION_COLORS[agent.regulationShort]}40`
                }}>
                  {agent.regulationShort}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {data.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          color: '#6c757d'
        }}>
          No agents match the current filters.
        </div>
      )}
    </div>
  );
}