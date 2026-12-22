import React from 'react';
import { REC, chapterName, flat } from '../theme';
import { RecSwatch } from './GapMarker';

const PROGRAMMES = [
  { name: 'PRR & Innate Immunity\n(SPR/ITC + cell lines)', ids: [13, 14, 20] },
  { name: 'Antimirror Drug\nCharacterisation', ids: [8, 36, 37] },
  { name: 'Chirality Toxicology\n(growth inhibition assays)', ids: [4, 5, 33] },
  { name: 'Immune Binding\n(ELISA/SPR/microarray)', ids: [16, 28] },
  { name: 'Countermeasure\nEconomics & Modelling', ids: [35, 37] },
  { name: 'Membrane & Lysozyme\nDisruption Assays', ids: [15] },
  { name: 'Environmental Impact\n& Metabolism', ids: [3, 53, 63] },
  { name: 'CRP / Complement', ids: [17] },
];

export const PROGRAMME_COUNT = PROGRAMMES.length;
export const PROGRAMME_GAP_COUNT = new Set(PROGRAMMES.flatMap(p => p.ids)).size;

export default function ResearchProgrammes({ data }) {
  const byId = {};
  data.forEach(d => { byId[d.id] = d; });

  return (
    <div className="programmes">
      {PROGRAMMES.map(prog => (
        <section key={prog.name} className="programme">
          <h3>{flat(prog.name)}</h3>
          <ul>
            {prog.ids.map(id => {
              const d = byId[id];
              if (!d) return null;
              return (
                <li key={id}>
                  <p className="programme-meta">
                    <span className="cltr-tag">Gap {d.id}</span>
                    <span className="key-item"><RecSwatch rec={d.recDetail} />{REC[d.recDetail].short}</span>
                  </p>
                  <p className="programme-question">{d.question}</p>
                  <p className="programme-source">{d.ch}: {chapterName(d.ch)}, p.&nbsp;{d.pg}</p>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
