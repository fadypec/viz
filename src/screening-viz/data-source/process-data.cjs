const fs = require('fs');
const path = require('path');

// Source spreadsheet, kept beside this script so the data can always be rebuilt.
// Run from anywhere:  node src/screening-viz/data-source/process-data.cjs
const csvPath = path.join(__dirname, 'uk-screening-agents.csv');
const outPath = path.join(__dirname, '..', 'src', 'data.js');
const csvContent = fs.readFileSync(csvPath, 'utf8').replace(/^\uFEFF/, '');

// A small but complete CSV reader: handles quoted cells, commas and line breaks
// inside quotes, and doubled quotes. (The earlier one-line pattern silently
// dropped every row whose second cell was not quoted, or whose name held a comma.)
function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; } else { inQuotes = false; }
      } else { cell += ch; }
    } else if (ch === '"') { inQuotes = true; }
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some(c => c.trim() !== '')) rows.push(row);
      row = [];
    } else { cell += ch; }
  }
  row.push(cell);
  if (row.some(c => c.trim() !== '')) rows.push(row);
  return rows;
}

const clean = str => str.replace(/\s+/g, ' ').trim();
const rows = parseCSV(csvContent);
const header = rows[0];
const data = [];
const skipped = [];

for (let i = 1; i < rows.length; i++) {
  const agent = clean(rows[i][0] || '');
  const regulation = clean(rows[i][1] || '');
  if (agent && regulation && rows[i].length === 2) data.push({ agent, regulation });
  else skipped.push({ line: i + 1, row: rows[i] });
}

console.log(`Read ${rows.length - 1} rows, kept ${data.length}, skipped ${skipped.length}`);
if (skipped.length) {
  console.error('Skipped rows (fix the spreadsheet or this script):', JSON.stringify(skipped, null, 2));
  process.exit(1);
}

// Categorize agents by type
function categorizeAgent(agent) {
  const lowerAgent = agent.toLowerCase();

  // Organisms named for the toxin they make are bacteria, not toxins
  // (for example "Clostridium baratii, botulinum neurotoxin producing strains").
  if (/toxin[- ]producing|producing (strains|types)/.test(lowerAgent)) {
    return 'Bacteria';
  }

  // Prion entries that do not use the word "prion"
  if (lowerAgent.includes('prp gene')) {
    return 'Prion';
  }

  if (lowerAgent.includes('virus') || lowerAgent.includes('viral') ||
      lowerAgent.includes('coronavirus') || lowerAgent.includes('sars-cov') ||
      lowerAgent.includes('influenza') || lowerAgent.includes('ebolavirus') ||
      lowerAgent.includes('henipavirus') || lowerAgent.includes('mammarenavirus') ||
      lowerAgent.includes('orthohantavirus') || lowerAgent.includes('lyssavirus') ||
      lowerAgent.includes('hantavirus')) {
    return 'Virus';
  }

  if (lowerAgent.includes('toxin') || lowerAgent.includes('ricin') ||
      lowerAgent.includes('abrin') || lowerAgent.includes('saxitoxin') ||
      lowerAgent.includes('tetrodotoxin') || lowerAgent.includes('aflatoxin') ||
      lowerAgent.includes('brevetoxin') || lowerAgent.includes('palytoxin') ||
      lowerAgent.includes('conotoxin') || lowerAgent.includes('modeccin') ||
      lowerAgent.includes('volkensin') || lowerAgent.includes('viscumin') ||
      lowerAgent.includes('microcystin') || lowerAgent.includes('nodularin') ||
      lowerAgent.includes('diacetoxyscirpenol')) {
    return 'Toxin';
  }

  if (lowerAgent.includes('bacteria') || lowerAgent.includes('bacillus') ||
      lowerAgent.includes('brucella') || lowerAgent.includes('clostridium') ||
      lowerAgent.includes('francisella') || lowerAgent.includes('salmonella') ||
      lowerAgent.includes('shigella') || lowerAgent.includes('vibrio') ||
      lowerAgent.includes('yersinia') || lowerAgent.includes('coxiella') ||
      lowerAgent.includes('rickettsia') || lowerAgent.includes('burkholderia') ||
      lowerAgent.includes('mycobacterium') || lowerAgent.includes('neorickettsia') ||
      lowerAgent.includes('orientia') || lowerAgent.includes('chlamydia') ||
      lowerAgent.includes('chlamydophila') || lowerAgent.includes('mycoplasma') ||
      lowerAgent.includes('xanthomonas') || lowerAgent.includes('clavibacter') ||
      lowerAgent.includes('ralstonia') || lowerAgent.includes('ehrlichia') ||
      lowerAgent.includes('borrelia') || lowerAgent.includes('brachyspira')) {
    return 'Bacteria';
  }

  if (lowerAgent.includes('blastomyces') || lowerAgent.includes('cladophialophora') ||
      lowerAgent.includes('coccidioides') || lowerAgent.includes('histoplasma') ||
      lowerAgent.includes('paracoccidioides') || lowerAgent.includes('rhinocladiella') ||
      lowerAgent.includes('talaromyces') || lowerAgent.includes('colletotrichum') ||
      lowerAgent.includes('bipolaris') || lowerAgent.includes('pseudocercospora') ||
      lowerAgent.includes('puccinia') || lowerAgent.includes('magnaporthe') ||
      lowerAgent.includes('peronosclerospora') || lowerAgent.includes('sclerophthora') ||
      lowerAgent.includes('synchytrium') || lowerAgent.includes('tilletia') ||
      lowerAgent.includes('thecaphora')) {
    return 'Fungus';
  }

  if (lowerAgent.includes('echinococcus') || lowerAgent.includes('echniococcus') ||
      lowerAgent.includes('taenia') || lowerAgent.includes('balamuthia') ||
      lowerAgent.includes('leishmania') || lowerAgent.includes('naegleria') ||
      lowerAgent.includes('plasmodium') || lowerAgent.includes('trypanosoma') ||
      lowerAgent.includes('babesia') || lowerAgent.includes('theileria') ||
      lowerAgent.includes('trichinella') || lowerAgent.includes('cochliomyia') ||
      false) {
    return 'Parasite';
  }

  if (lowerAgent.includes('prion') || lowerAgent.includes('creutzfeldt') ||
      lowerAgent.includes('bse') || lowerAgent.includes('kuru') ||
      lowerAgent.includes('scrapie') || lowerAgent.includes('tse') ||
      lowerAgent.includes('transmissible spongiform') ||
      lowerAgent.includes('spongiform encephalopathy') ||
      lowerAgent.includes('fatal') && lowerAgent.includes('insomnia') ||
      lowerAgent.includes('gerstmann-sträussler-scheinker') ||
      lowerAgent.includes('syndrome agent') ||
      (lowerAgent.includes('human strains') && lowerAgent.includes('propagated'))) {
    return 'Prion';
  }

  if (lowerAgent.includes('viroid')) {
    return 'Viroid';
  }

  if (lowerAgent.includes('genetically-modified') || lowerAgent.includes('genetic element')) {
    return 'GMO/Genetic';
  }

  return 'Other';
}

// Simplify regulation names
function simplifyRegulation(regulation) {
  if (regulation.includes('Anti-terrorism, Crime and Security Act 2001')) {
    return 'ATCSA 2001';
  }
  if (regulation.includes('Specified Animal Pathogens Order 2008')) {
    return 'SAPO 2008';
  }
  if (regulation.includes('Approved List of biological agents, Fifth edition (2023)')) {
    return 'Approved List 2023';
  }
  if (regulation.includes('UK Consolidated Strategic Export Controls List (2024)')) {
    return 'Export Controls 2024';
  }
  return regulation;
}

// Process and categorize data
const processedData = data.map((item, index) => ({
  id: index + 1,
  agent: item.agent,
  regulation: item.regulation,
  regulationShort: simplifyRegulation(item.regulation),
  category: categorizeAgent(item.agent),
  year: simplifyRegulation(item.regulation).match(/\d{4}/)?.[0] || '2001'
}));

// Generate statistics
const stats = {
  totalAgents: processedData.length,
  byCategory: {},
  byRegulation: {},
  overlaps: {}
};

processedData.forEach(item => {
  stats.byCategory[item.category] = (stats.byCategory[item.category] || 0) + 1;
  stats.byRegulation[item.regulationShort] = (stats.byRegulation[item.regulationShort] || 0) + 1;
});

console.log('Statistics:', stats);
console.log('Categories:', Object.keys(stats.byCategory));
console.log('Regulations:', Object.keys(stats.byRegulation));

// Write the processed data file
const dataExport = `// UK Screening Guidance - Biological Agents and Toxins
// Source: CLTR, collated from 4 UK regulatory frameworks
// Generated by data-source/process-data.cjs from data-source/uk-screening-agents.csv (do not edit by hand)
// Generated: ${new Date().toISOString()}

export const RAW_DATA = ${JSON.stringify(processedData, null, 2)};

export const CATEGORIES = {
  "Virus": "Viruses",
  "Bacteria": "Bacteria",
  "Toxin": "Toxins",
  "Fungus": "Fungi",
  "Parasite": "Parasites",
  "Prion": "Prions",
  "Viroid": "Viroids",
  "GMO/Genetic": "GMO/Genetic",
  "Other": "Other"
};

export const REGULATIONS = {
  "ATCSA 2001": "Anti-terrorism,\\nCrime & Security\\nAct 2001",
  "SAPO 2008": "Specified Animal\\nPathogens Order\\n2008",
  "Approved List 2023": "Approved List of\\nBiological Agents\\n(2023)",
  "Export Controls 2024": "UK Strategic\\nExport Controls\\n(2024)"
};

export const REGULATION_COLORS = {
  "ATCSA 2001": "#e74c3c",
  "SAPO 2008": "#f39c12",
  "Approved List 2023": "#3498db",
  "Export Controls 2024": "#9b59b6"
};

export const CATEGORY_COLORS = {
  "Virus": "#e74c3c",
  "Bacteria": "#2ecc71",
  "Toxin": "#e67e22",
  "Fungus": "#8e44ad",
  "Parasite": "#f1c40f",
  "Prion": "#34495e",
  "Viroid": "#1abc9c",
  "GMO/Genetic": "#e91e63",
  "Other": "#95a5a6"
};

export const STATS = ${JSON.stringify(stats, null, 2)};
`;

fs.writeFileSync(outPath, dataExport);
console.log('Data file written to ' + outPath);