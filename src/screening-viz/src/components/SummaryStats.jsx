import React, { useMemo } from 'react';
import { CATEGORY_COLORS, REGULATION_COLORS } from '../data';

export default function SummaryStats({ data }) {
  const stats = useMemo(() => {
    // Basic counts
    const totalAgents = data.length;
    const categoryStats = {};
    const regulationStats = {};
    const yearStats = {};

    data.forEach(agent => {
      // Category counts
      categoryStats[agent.category] = (categoryStats[agent.category] || 0) + 1;

      // Regulation counts
      regulationStats[agent.regulationShort] = (regulationStats[agent.regulationShort] || 0) + 1;

      // Year counts
      yearStats[agent.year] = (yearStats[agent.year] || 0) + 1;
    });

    // Find overlapping agents (same agent name in multiple regulations)
    const agentNames = new Map();
    data.forEach(agent => {
      if (!agentNames.has(agent.agent)) {
        agentNames.set(agent.agent, new Set());
      }
      agentNames.get(agent.agent).add(agent.regulationShort);
    });

    const overlappingAgents = Array.from(agentNames.entries())
      .filter(([name, regulations]) => regulations.size > 1);

    // Top categories
    const topCategories = Object.entries(categoryStats)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5);

    // Most common agents
    const agentFrequency = {};
    data.forEach(agent => {
      agentFrequency[agent.agent] = (agentFrequency[agent.agent] || 0) + 1;
    });

    const commonAgents = Object.entries(agentFrequency)
      .sort(([,a], [,b]) => b - a)
      .filter(([,count]) => count > 1)
      .slice(0, 5);

    return {
      totalAgents,
      uniqueAgentNames: agentNames.size,
      categoryStats,
      regulationStats,
      yearStats,
      overlappingAgents,
      topCategories,
      commonAgents
    };
  }, [data]);

  return (
    <div>
      <h3 style={{
        margin: '0 0 25px 0',
        fontSize: '18px',
        fontWeight: '700',
        color: '#2c3e50'
      }}>
        Dataset Summary & Statistics
      </h3>

      {/* Overview Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '15px',
        marginBottom: '30px'
      }}>
        <div style={{
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          border: '1px solid #e9ecef'
        }}>
          <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#2c3e50' }}>
            {stats.totalAgents}
          </div>
          <div style={{ fontSize: '0.9rem', color: '#6c757d' }}>
            Total Entries
          </div>
        </div>

        <div style={{
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          border: '1px solid #e9ecef'
        }}>
          <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#2c3e50' }}>
            {stats.uniqueAgentNames}
          </div>
          <div style={{ fontSize: '0.9rem', color: '#6c757d' }}>
            Unique Agents
          </div>
        </div>

        <div style={{
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          border: '1px solid #e9ecef'
        }}>
          <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#2c3e50' }}>
            {Object.keys(stats.categoryStats).length}
          </div>
          <div style={{ fontSize: '0.9rem', color: '#6c757d' }}>
            Categories
          </div>
        </div>

        <div style={{
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          border: '1px solid #e9ecef'
        }}>
          <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#2c3e50' }}>
            {stats.overlappingAgents.length}
          </div>
          <div style={{ fontSize: '0.9rem', color: '#6c757d' }}>
            Cross-Regulation Agents
          </div>
        </div>
      </div>

      {/* Detailed Breakdowns */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '25px',
        marginBottom: '30px'
      }}>
        {/* Category Breakdown */}
        <div style={{
          padding: '20px',
          backgroundColor: 'white',
          borderRadius: '8px',
          border: '1px solid #e9ecef'
        }}>
          <h4 style={{
            margin: '0 0 15px 0',
            fontSize: '1.1rem',
            fontWeight: '600',
            color: '#2c3e50'
          }}>
            By Category
          </h4>
          <div style={{ space: '10px' }}>
            {stats.topCategories.map(([category, count]) => (
              <div key={category} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '8px'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  fontSize: '0.9rem'
                }}>
                  <div style={{
                    width: '12px',
                    height: '12px',
                    backgroundColor: CATEGORY_COLORS[category],
                    borderRadius: '2px',
                    marginRight: '8px'
                  }}></div>
                  {category}
                </div>
                <div style={{
                  fontWeight: '600',
                  color: '#2c3e50'
                }}>
                  {count}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Regulation Breakdown */}
        <div style={{
          padding: '20px',
          backgroundColor: 'white',
          borderRadius: '8px',
          border: '1px solid #e9ecef'
        }}>
          <h4 style={{
            margin: '0 0 15px 0',
            fontSize: '1.1rem',
            fontWeight: '600',
            color: '#2c3e50'
          }}>
            By Regulation
          </h4>
          <div style={{ space: '10px' }}>
            {Object.entries(stats.regulationStats)
              .sort(([,a], [,b]) => b - a)
              .map(([regulation, count]) => (
              <div key={regulation} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '8px'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  fontSize: '0.9rem'
                }}>
                  <div style={{
                    width: '12px',
                    height: '12px',
                    backgroundColor: REGULATION_COLORS[regulation],
                    borderRadius: '2px',
                    marginRight: '8px'
                  }}></div>
                  {regulation}
                </div>
                <div style={{
                  fontWeight: '600',
                  color: '#2c3e50'
                }}>
                  {count}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cross-regulation agents */}
      {stats.overlappingAgents.length > 0 && (
        <div style={{
          padding: '20px',
          backgroundColor: '#fff3cd',
          borderRadius: '8px',
          border: '1px solid #ffeeba',
          marginBottom: '20px'
        }}>
          <h4 style={{
            margin: '0 0 15px 0',
            fontSize: '1.1rem',
            fontWeight: '600',
            color: '#856404'
          }}>
            Agents in Multiple Regulations ({stats.overlappingAgents.length})
          </h4>
          <div style={{
            display: 'grid',
            gap: '8px',
            fontSize: '0.85rem'
          }}>
            {stats.overlappingAgents.slice(0, 10).map(([agentName, regulations]) => (
              <div key={agentName} style={{
                padding: '8px',
                backgroundColor: 'white',
                borderRadius: '4px',
                border: '1px solid #ffeeba'
              }}>
                <div style={{ fontWeight: '600', color: '#2c3e50' }}>
                  {agentName}
                </div>
                <div style={{ color: '#6c757d', fontSize: '0.8rem' }}>
                  {Array.from(regulations).join(' + ')}
                </div>
              </div>
            ))}
            {stats.overlappingAgents.length > 10 && (
              <div style={{
                padding: '8px',
                color: '#6c757d',
                fontStyle: 'italic',
                fontSize: '0.8rem'
              }}>
                ... and {stats.overlappingAgents.length - 10} more
              </div>
            )}
          </div>
        </div>
      )}

      {/* Data sources note */}
      <div style={{
        padding: '15px',
        backgroundColor: '#f8f9fa',
        borderRadius: '6px',
        border: '1px solid #e9ecef',
        fontSize: '0.85rem',
        color: '#6c757d'
      }}>
        <strong>Data Sources:</strong>
        <ul style={{ margin: '5px 0', paddingLeft: '20px' }}>
          <li>ATCSA 2001: Anti-terrorism, Crime and Security Act 2001, Schedule 5</li>
          <li>SAPO 2008: Specified Animal Pathogens Order 2008, Schedule 1</li>
          <li>Approved List 2023: Approved List of biological agents, Fifth edition</li>
          <li>Export Controls 2024: UK Consolidated Strategic Export Controls List</li>
        </ul>
        <p style={{ margin: '5px 0 0 0', fontStyle: 'italic' }}>
          Collated by CLTR to support UK screening guidance implementation.
          Agents may appear in multiple regulations with different naming conventions.
        </p>
      </div>
    </div>
  );
}