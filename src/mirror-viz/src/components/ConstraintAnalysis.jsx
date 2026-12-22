import React, { useMemo } from 'react';
import { RISK_KEYS } from '../theme';
import { plural, useRovingGaps } from '../utils';
import { MarkerButton } from './GapMarker';
import DataDetails, { GapNumbers, KeyboardHint } from './DataDetails';

export default function ConstraintAnalysis({ data, ui }) {
  // Group by constraint, largest group first; within a group, by risk category.
  const groups = useMemo(() => {
    const map = {};
    data.forEach(d => { (map[d.limType] = map[d.limType] || []).push(d); });
    return Object.keys(map)
      .sort((a, b) => map[b].length - map[a].length)
      .map(type => ({
        type,
        items: [...map[type]].sort((a, b) => RISK_KEYS.indexOf(a.risk) - RISK_KEYS.indexOf(b.risk) || a.id - b.id),
      }));
  }, [data]);

  const ids = useMemo(() => groups.flatMap(g => g.items.map(d => d.id)), [groups]);
  const roving = useRovingGaps(ids);
  const top = groups[0];
  const label = `${data.length} evidence gaps grouped by their main experimental constraint, in ${groups.length} groups. `
    + `The largest is ${top.type}, with ${plural(top.items.length, 'gap')}.`;

  return (
    <div>
      <div ref={roving.ref} className="constraint-list" role="group" aria-label={label} onKeyDown={roving.onKeyDown}>
        {groups.map(g => (
          <div key={g.type} className="constraint-row">
            <div className="constraint-name">
              {g.type} <span className="constraint-count">{g.items.length}</span>
            </div>
            <div className="constraint-gaps">
              {g.items.map(d => (
                <MarkerButton key={d.id} d={d} ui={ui} tabStop={roving.tabStopId === d.id} onRove={roving.setRovingId} />
              ))}
            </div>
          </div>
        ))}
      </div>

      <p className="chart-note">All {data.length} gaps are shown, each under the one constraint recorded for it.</p>
      <KeyboardHint />

      <DataDetails>
        <table className="data">
          <caption>Gaps by experimental constraint</caption>
          <thead>
            <tr>
              <th scope="col">Constraint</th>
              <th scope="col" className="num">Gaps</th>
              <th scope="col">Gap numbers</th>
            </tr>
          </thead>
          <tbody>
            {groups.map(g => (
              <tr key={g.type}>
                <th scope="row">{g.type}</th>
                <td className="num">{g.items.length}</td>
                <td><GapNumbers items={[...g.items].sort((a, b) => a.id - b.id)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </DataDetails>
    </div>
  );
}
