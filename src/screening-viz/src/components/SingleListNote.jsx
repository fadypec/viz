import React from 'react';
import { REPEATED_NAMES, joinList } from '../theme';

// The plain statement of what the dataset does and does not record. Shown wherever counts per
// list are compared. If a name is entered under two lists it is named here, so the text stays true.
export default function SingleListNote() {
  return (
    <div className="note">
      <p className="cltr-tag">About this data</p>
      <p>
        Each agent is listed once in this dataset, under a single source list. Agents that appear
        on more than one list are not marked, so overlaps between lists are not shown here.
      </p>
      {REPEATED_NAMES.length > 0 && (
        <p>
          {REPEATED_NAMES.length === 1 ? 'One name is entered twice: ' : 'These names are entered more than once: '}
          {REPEATED_NAMES.map((r, i) => (
            <span key={r.agent}>
              {i > 0 && '; '}
              {r.agent} ({joinList(r.sources)})
            </span>
          ))}
          .
        </p>
      )}
    </div>
  );
}
