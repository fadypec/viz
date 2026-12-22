// Categories, source lists and colours used across the app.
// Everything here is derived from the agents actually present in data.js, so menus, tables and
// charts can never offer a category or list that has no entries.
import { RAW_DATA, CATEGORIES } from './data';

// CLTR data colours (tokens from public/brand/cltr-tokens.css). Colour always means category.
// Neighbouring categories differ in lightness as well as hue, and every mark is also labelled
// in text. Red is left out: the design system keeps it for negative or warning values.
const CATEGORY_TOKENS = {
  Virus: '--data-teal',
  Bacteria: '--data-orange',
  Toxin: '--data-purple',
  Parasite: '--data-olive',
  Fungus: '--data-green',
  Prion: '--data-purple-light',
  Viroid: '--data-teal-light',
  'Genetic element': '--data-olive-light',
};
const FALLBACK_TOKEN = '--data-olive-light';

export const categoryColor = (category) =>
  `var(${CATEGORY_TOKENS[category] || FALLBACK_TOKEN})`;

// Plural display name ("Viruses"); falls back to the raw value.
export const categoryLabel = (category) => CATEGORIES[category] || category;

// "36 viruses", "1 viroid"
export const categoryPhrase = (category, n) =>
  `${n} ${(n === 1 ? category : categoryLabel(category)).toLowerCase()}`;

export const agentsPhrase = (n) => `${n} ${n === 1 ? 'agent' : 'agents'}`;

export const TOTAL_AGENTS = RAW_DATA.length;

// Categories present in the data, largest first.
export const CATEGORY_KEYS = (() => {
  const counts = new Map();
  RAW_DATA.forEach((d) => counts.set(d.category, (counts.get(d.category) || 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([key]) => key);
})();

// Source lists present in the data, in the order they appear (oldest list first).
export const SOURCES = (() => {
  const seen = new Map();
  RAW_DATA.forEach((d) => {
    if (!seen.has(d.regulationShort)) {
      seen.set(d.regulationShort, { key: d.regulationShort, fullName: d.regulation, year: d.year, count: 0 });
    }
    seen.get(d.regulationShort).count += 1;
  });
  return [...seen.values()];
})();
export const SOURCE_KEYS = SOURCES.map((s) => s.key);

// Where the current version of each list is published (each address checked on 22 December 2026).
// The current version can be newer than the edition recorded in the dataset.
export const SOURCE_LINKS = {
  'ATCSA 2001': { label: 'ATCSA 2001, Schedule 5', url: 'https://www.legislation.gov.uk/ukpga/2001/24/schedule/5' },
  'SAPO 2008': { label: 'SAPO 2008, Schedule 1', url: 'https://www.legislation.gov.uk/uksi/2008/944/schedule/1' },
  'Approved List 2023': { label: 'the Approved List of biological agents', url: 'https://www.hse.gov.uk/pubns/misc208.htm' },
  'Export Controls 2024': { label: 'the UK strategic export control list', url: 'https://www.gov.uk/government/publications/uk-strategic-export-control-lists-the-consolidated-list-of-strategic-military-and-dual-use-items-that-require-export-authorisation' },
};

// Names entered under more than one list. The dataset is meant to hold each agent once, so this
// is normally empty; any exception is named on the page so the "listed once" statement stays true.
export const REPEATED_NAMES = (() => {
  const lists = new Map();
  RAW_DATA.forEach((d) => {
    if (!lists.has(d.agent)) lists.set(d.agent, []);
    lists.get(d.agent).push(d.regulationShort);
  });
  return [...lists.entries()]
    .filter(([, sources]) => sources.length > 1)
    .map(([agent, sources]) => ({ agent, sources }));
})();

// Counts of agents by category and source list for any subset of the data.
export function countMatrix(data) {
  const cells = {};
  const byCategory = {};
  const bySource = {};
  CATEGORY_KEYS.forEach((c) => { cells[c] = {}; byCategory[c] = 0; });
  SOURCE_KEYS.forEach((s) => { bySource[s] = 0; });
  data.forEach((d) => {
    cells[d.category][d.regulationShort] = (cells[d.category][d.regulationShort] || 0) + 1;
    byCategory[d.category] += 1;
    bySource[d.regulationShort] += 1;
  });
  let maxCell = 0;
  CATEGORY_KEYS.forEach((c) => SOURCE_KEYS.forEach((s) => {
    maxCell = Math.max(maxCell, cells[c][s] || 0);
  }));
  return { cells, byCategory, bySource, total: data.length, maxCell };
}

export const joinList = (items) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
