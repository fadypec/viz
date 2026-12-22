import { useLayoutEffect, useRef, useState } from 'react';
import { REC, riskText, chapterText } from './theme';

export function countBy(items, keyFn) {
  const out = {};
  items.forEach(d => { const k = keyFn(d); out[k] = (out[k] || 0) + 1; });
  return out;
}

export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// The full text of a gap in one sentence: used as the accessible name of every marker,
// so a screen reader hears what the detail card shows.
export function describeGap(d) {
  const parts = [
    `Gap ${d.id}: ${d.question}`,
    `${chapterText(d.ch)}, page ${d.pg}`,
    `Research value ${d.resVal}`,
    `Governance value ${d.govVal}`,
    `Risk category ${riskText(d.risk)}`,
    REC[d.recDetail].label,
    `Constraint: ${d.limType}`,
  ];
  if (d.links && d.links.length) parts.push(`Cross-refers to gap ${d.links.join(', ')}`);
  return parts.join('. ') + '.';
}

// Width of an element, so a chart can switch to its narrow layout instead of
// shrinking its markers below a usable tap size.
export function useElementWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    setWidth(el.getBoundingClientRect().width);
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(entries => {
      const w = entries[0].contentRect.width;
      setWidth(prev => (prev != null && Math.abs(prev - w) < 1 ? prev : w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

// Arrow-key movement between the markers of one chart. Only one marker is in the
// Tab order at a time (so Tab does not have to pass 65 stops); the arrow keys,
// Home and End move between them in the order given.
export function useRovingGaps(ids) {
  const ref = useRef(null);
  const [rovingId, setRovingId] = useState(null);
  const tabStopId = ids.includes(rovingId) ? rovingId : ids[0];

  const onKeyDown = e => {
    const el = e.target.closest ? e.target.closest('[data-gap]') : null;
    if (!el) return;
    const i = ids.indexOf(Number(el.getAttribute('data-gap')));
    if (i < 0) return;
    let j = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % ids.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + ids.length) % ids.length;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = ids.length - 1;
    if (j == null) return;
    e.preventDefault();
    const next = ref.current && ref.current.querySelector(`[data-gap="${ids[j]}"]`);
    if (next) next.focus();
  };

  return { ref, tabStopId, setRovingId, onKeyDown };
}
