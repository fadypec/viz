import React from 'react';

// The figures behind a chart, as a real table that opens under it.
export default function DataDetails({ children, summary = 'Show data as a table' }) {
  return (
    <details className="data-details">
      <summary>{summary}</summary>
      <div className="data-details-body">{children}</div>
    </details>
  );
}

export function GapNumbers({ items }) {
  if (!items.length) return <span>None</span>;
  return <span>{items.map(d => d.id).join(', ')}</span>;
}

export function KeyboardHint() {
  return (
    <p className="chart-hint">
      Keyboard: Tab to the chart, then use the arrow keys to move between gaps. Enter keeps a gap open; Escape releases it.
    </p>
  );
}
