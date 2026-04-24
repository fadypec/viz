import React, { useState, useMemo } from 'react';
import { RAW_DATA, CATEGORIES, REGULATIONS } from './data';
import { searchAgents } from './utils';

// Import visualization components
import CategoryMatrix from './components/CategoryMatrix';
import RegulationOverlaps from './components/RegulationOverlaps';
import AgentTable from './components/AgentTable';
import SummaryStats from './components/SummaryStats';

const VIEWS = {
  'matrix': 'Category Matrix',
  'overlaps': 'Regulation Overlaps',
  'table': 'Agent Table',
  'stats': 'Summary Stats'
};

export default function App() {
  const [view, setView] = useState('matrix');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [regulationFilter, setRegulationFilter] = useState('all');
  const [hoverId, setHoverId] = useState(null);

  // Filter data based on search and filters
  const filteredData = useMemo(() => {
    let data = RAW_DATA;

    // Apply search
    data = searchAgents(data, searchTerm);

    // Apply category filter
    if (categoryFilter !== 'all') {
      data = data.filter(d => d.category === categoryFilter);
    }

    // Apply regulation filter
    if (regulationFilter !== 'all') {
      data = data.filter(d => d.regulationShort === regulationFilter);
    }

    return data;
  }, [searchTerm, categoryFilter, regulationFilter]);

  // Get unique categories and regulations for filters
  const categories = Object.keys(CATEGORIES);
  const regulations = Object.keys(REGULATIONS);

  // Find hovered item
  const hoveredItem = hoverId ? RAW_DATA.find(d => d.id === hoverId) : null;

  return (
    <div style={{
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      maxWidth: '1400px',
      margin: '0 auto',
      padding: '20px',
      backgroundColor: '#f8f9fa'
    }}>
      {/* Header */}
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{
          fontSize: '2.5rem',
          fontWeight: '700',
          color: '#2c3e50',
          marginBottom: '8px'
        }}>
          UK Screening Guidance
        </h1>
        <p style={{
          fontSize: '1.1rem',
          color: '#7f8c8d',
          marginBottom: '20px'
        }}>
          Interactive explorer of {RAW_DATA.length} biological agents and toxins across UK regulatory frameworks
        </p>

        {/* Controls */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto auto auto',
          gap: '15px',
          alignItems: 'end'
        }}>
          {/* Search */}
          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', color: '#495057', marginBottom: '5px' }}>
              Search agents:
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by agent name, category, or regulation..."
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #dee2e6',
                borderRadius: '6px',
                fontSize: '0.9rem'
              }}
            />
          </div>

          {/* Category filter */}
          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', color: '#495057', marginBottom: '5px' }}>
              Category:
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              style={{
                padding: '8px 12px',
                border: '1px solid #dee2e6',
                borderRadius: '6px',
                fontSize: '0.9rem',
                backgroundColor: 'white'
              }}
            >
              <option value="all">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Regulation filter */}
          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', color: '#495057', marginBottom: '5px' }}>
              Regulation:
            </label>
            <select
              value={regulationFilter}
              onChange={(e) => setRegulationFilter(e.target.value)}
              style={{
                padding: '8px 12px',
                border: '1px solid #dee2e6',
                borderRadius: '6px',
                fontSize: '0.9rem',
                backgroundColor: 'white'
              }}
            >
              <option value="all">All Regulations</option>
              {regulations.map(reg => (
                <option key={reg} value={reg}>{reg}</option>
              ))}
            </select>
          </div>

          {/* Results count */}
          <div style={{
            padding: '8px 12px',
            backgroundColor: '#e3f2fd',
            borderRadius: '6px',
            fontSize: '0.9rem',
            color: '#1565c0',
            fontWeight: '600'
          }}>
            {filteredData.length} agents
          </div>
        </div>
      </div>

      {/* View tabs */}
      <div style={{
        display: 'flex',
        borderBottom: '2px solid #e9ecef',
        marginBottom: '25px'
      }}>
        {Object.entries(VIEWS).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setView(key)}
            style={{
              padding: '12px 20px',
              border: 'none',
              backgroundColor: view === key ? '#007bff' : 'transparent',
              color: view === key ? 'white' : '#6c757d',
              fontWeight: view === key ? '600' : '400',
              fontSize: '0.9rem',
              cursor: 'pointer',
              borderRadius: '6px 6px 0 0',
              marginRight: '2px'
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Main visualization */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        padding: '20px',
        minHeight: '600px'
      }}>
        {view === 'matrix' && (
          <CategoryMatrix
            data={filteredData}
            hoverId={hoverId}
            setHoverId={setHoverId}
          />
        )}
        {view === 'overlaps' && (
          <RegulationOverlaps
            data={filteredData}
            hoverId={hoverId}
            setHoverId={setHoverId}
          />
        )}
        {view === 'table' && (
          <AgentTable
            data={filteredData}
            hoverId={hoverId}
            setHoverId={setHoverId}
          />
        )}
        {view === 'stats' && (
          <SummaryStats data={filteredData} />
        )}
      </div>

      {/* Hover detail card */}
      {hoveredItem && (
        <div style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          backgroundColor: 'white',
          border: '1px solid #dee2e6',
          borderRadius: '8px',
          padding: '15px',
          maxWidth: '350px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
          zIndex: 1000
        }}>
          <button
            onClick={() => setHoverId(null)}
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              background: 'none',
              border: 'none',
              fontSize: '1.2rem',
              color: '#6c757d',
              cursor: 'pointer'
            }}
          >
            ×
          </button>
          <h4 style={{
            margin: '0 0 10px 0',
            color: '#2c3e50',
            fontSize: '1rem',
            fontWeight: '600',
            lineHeight: '1.3',
            paddingRight: '20px'
          }}>
            {hoveredItem.agent}
          </h4>
          <div style={{ fontSize: '0.85rem', color: '#6c757d', lineHeight: '1.4' }}>
            <p style={{ margin: '5px 0' }}>
              <strong>Category:</strong> {hoveredItem.category}
            </p>
            <p style={{ margin: '5px 0' }}>
              <strong>Regulation:</strong> {hoveredItem.regulationShort}
            </p>
            <p style={{ margin: '5px 0', fontSize: '0.8rem', color: '#868e96' }}>
              ID: {hoveredItem.id}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}