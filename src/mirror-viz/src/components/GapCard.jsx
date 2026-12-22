import React from 'react';
import { RISK, REC, chapterName } from '../theme';
import { RiskKey, OutlineKey } from './GapMarker';

// The detail card. Its space is always reserved (beside the chart on wide windows,
// under it on narrow ones), so the chart never moves when a gap is shown.
export default function GapCard({ gap, pinned, onUnpin }) {
  return (
    <aside className={gap ? 'gap-card' : 'gap-card is-empty'} aria-label="Selected gap">
      {gap ? (
        <>
          <p className="gap-card-tag">
            <span className="cltr-tag">Gap {gap.id}</span>
            {pinned && (
              <button type="button" className="text-button" onClick={onUnpin}>Unpin</button>
            )}
          </p>
          <p className="gap-card-question">{gap.question}</p>
          <dl className="gap-card-fields">
            <div><dt>Chapter</dt><dd>{gap.ch}: {chapterName(gap.ch)}, p.&nbsp;{gap.pg}</dd></div>
            <div><dt>Research value</dt><dd>{gap.resVal}</dd></div>
            <div><dt>Governance value</dt><dd>{gap.govVal}</dd></div>
            <div>
              <dt>Risk category</dt>
              <dd><RiskKey risk={gap.risk} /> {gap.risk === 'NA' ? 'NA (no rating)' : `${RISK[gap.risk].label}: ${RISK[gap.risk].name}`}</dd>
            </div>
            <div>
              <dt>Recommendation</dt>
              <dd><OutlineKey rec={gap.recDetail} /> {REC[gap.recDetail].label}</dd>
            </div>
            <div><dt>Constraint</dt><dd>{gap.limType}</dd></div>
            {gap.links && gap.links.length > 0 && (
              <div><dt>Cross-refers to</dt><dd>{gap.links.map(id => `Gap ${id}`).join(', ')}</dd></div>
            )}
          </dl>
        </>
      ) : (
        <p className="gap-card-empty">
          Point at a marker, or move to it with the keyboard, to read the gap here.
          Click it or press Enter to keep it open.
        </p>
      )}
    </aside>
  );
}
