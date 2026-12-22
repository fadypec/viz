// One place for what each colour, shape and outline means in this app.
// Colours are CSS variables defined in app.css, which alias the CLTR tokens
// (public/brand/cltr-tokens.css). No hex values live in the components.
//
// Two encodings, two scales, used the same way on every tab:
//   Risk category  -> marker FILL and SHAPE (data-red is used for Cat 1 only)
//   Recommendation -> marker OUTLINE; a green ramp where it is drawn as a bar
// Chapters and programmes are shown by position and label, never by colour.

import { CH_FULL, RISK_FULL } from './data';

export const flat = s => String(s).replace(/\n/g, ' ');

export const RISK_KEYS = ['Cat 1', 'Cat 2', 'Cat 3', 'NA'];

export const RISK = {
  'Cat 1': { label: 'Cat 1', name: flat(RISK_FULL['Cat 1']), fill: 'var(--risk-cat1)', ink: 'var(--white)', shape: 'diamond' },
  'Cat 2': { label: 'Cat 2', name: flat(RISK_FULL['Cat 2']), fill: 'var(--risk-cat2)', ink: 'var(--navy)', shape: 'square' },
  'Cat 3': { label: 'Cat 3', name: flat(RISK_FULL['Cat 3']), fill: 'var(--risk-cat3)', ink: 'var(--navy)', shape: 'circle' },
  'NA': { label: 'NA', name: 'No rating', fill: 'var(--risk-na)', ink: 'var(--navy)', shape: 'hexagon' },
};

export const riskText = risk => (risk === 'NA' ? 'NA (no rating)' : `${RISK[risk].label}: ${RISK[risk].name}`);

export const REC_KEYS = ['Yes - High Priority', 'Yes - Low Priority', 'No'];

export const REC = {
  'Yes - High Priority': {
    label: 'Recommended, high priority', short: 'High priority', fill: 'var(--rec-high)',
    stroke: 'var(--mark-outline)', strokeWidth: 3, dash: null, outline: 'thick solid outline',
  },
  'Yes - Low Priority': {
    label: 'Recommended, low priority', short: 'Low priority', fill: 'var(--rec-low)',
    stroke: 'var(--mark-outline)', strokeWidth: 2.5, dash: '4 3', outline: 'dashed outline',
  },
  'No': {
    label: 'Not recommended', short: 'Not recommended', fill: 'var(--rec-no)',
    stroke: 'var(--mark-outline-quiet)', strokeWidth: 1, dash: null, outline: 'thin outline',
  },
};

export const VALUE_LEVELS = ['Low', 'Medium', 'High'];

export const chapterName = ch => flat(CH_FULL[ch] || ch);
export const chapterLines = ch => String(CH_FULL[ch] || ch).split('\n');
export const chapterText = ch => `${ch.replace('Ch', 'Chapter ')}: ${chapterName(ch)}`;
