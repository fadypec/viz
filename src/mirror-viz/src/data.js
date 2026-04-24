export const RAW_DATA = [
  {id:1,ch:"Ch1",pg:2,question:"Symptoms/progression of mirror bacterial infection in humans",resVal:"Low",govVal:"Medium",risk:"Cat 2",rec:"No",recDetail:"No",limType:"Proxy problem"},
  {id:2,ch:"Ch1",pg:3,question:"Whether mirror bacteria can systemically infect plants via vasculature",resVal:"Low",govVal:"Medium",risk:"Cat 2",rec:"No",recDetail:"No",limType:"Proxy problem"},
  {id:3,ch:"Ch1",pg:17,question:"Whether ʟ-sucrose/ʟ-trehalose transporters exist in nature",resVal:"High",govVal:"Medium",risk:"Cat 3",rec:"Yes",recDetail:"Yes - Low Priority",limType:"Pathway incomplete"},
  {id:4,ch:"Ch1",pg:18,question:"Whether ᴅ-cysteine inhibits bacterial growth",resVal:"High",govVal:"Low",risk:"Cat 3",rec:"Yes",recDetail:"Yes - Low Priority",links:[6],limType:"Chirality translation"},
  {id:5,ch:"Ch1",pg:19,question:"Which opposite-chirality enantiomers inhibit mirror E. coli growth",resVal:"High",govVal:"Low",risk:"Cat 3",rec:"Yes",recDetail:"Yes - Low Priority",links:[4],limType:"Chirality translation"},
  {id:6,ch:"Ch1",pg:19,question:"Mechanism of ʟ-glycerate toxicity to E. coli",resVal:"Low",govVal:"Low",risk:"Cat 3",rec:"No",recDetail:"No",limType:"None specified"},
  {id:7,ch:"Ch1",pg:21,question:"How effectively protists kill mirror bacteria",resVal:"Low",govVal:"Medium",risk:"Cat 2",rec:"No",recDetail:"No",limType:"Proxy problem"},
  {id:8,ch:"Ch1",pg:23,question:"Clinical efficacy of antimirror compounds",resVal:"High",govVal:"High",risk:"Cat 3",rec:"Yes",recDetail:"Yes - High Priority",limType:"Chirality translation"},
  {id:9,ch:"Ch2",pg:32,question:"Overcoming limitations in mirror DNA/enzyme synthesis",resVal:"High",govVal:"High",risk:"Cat 1",rec:"No",recDetail:"No",limType:"Enabling technology"},
  {id:10,ch:"Ch2",pg:38,question:"Achieving sufficient mirror protein synthesis for cell boot-up",resVal:"High",govVal:"High",risk:"Cat 1",rec:"No",recDetail:"No",limType:"Enabling technology"},
  {id:11,ch:"Ch2",pg:47,question:"Enhancing ᴅ-amino acid incorporation via ribosomal mutations",resVal:"Medium",govVal:"Medium",risk:"Cat 1",rec:"No",recDetail:"No",limType:"Enabling technology"},
  {id:12,ch:"Ch2",pg:51,question:"Using artificial organelles for mirror protein production",resVal:"High",govVal:"Medium",risk:"Cat 1",rec:"No",recDetail:"No",limType:"Enabling technology"},
  {id:13,ch:"Ch4",pg:68,question:"Whether mirror lipopeptides activate TLR2",resVal:"High",govVal:"Medium",risk:"Cat 3",rec:"Yes",recDetail:"Yes - High Priority",links:[14],limType:"In vitro→in vivo"},
  {id:14,ch:"Ch4",pg:69,question:"Whether ᴅ-LPS triggers TLR4/MD2",resVal:"High",govVal:"Medium",risk:"Cat 3",rec:"Yes",recDetail:"Yes - High Priority",links:[13],limType:"In vitro→in vivo"},
  {id:15,ch:"Ch4",pg:74,question:"Whether lysozyme disrupts mirror Gram-negative outer membranes",resVal:"High",govVal:"Low",risk:"Cat 3",rec:"Yes",recDetail:"Yes - Low Priority",limType:"Chirality translation"},
  {id:16,ch:"Ch4",pg:76,question:"Whether IgM binds mirror antigens",resVal:"High",govVal:"Medium",risk:"Cat 3",rec:"Yes",recDetail:"Yes - Low Priority",limType:"None specified"},
  {id:17,ch:"Ch4",pg:76,question:"Whether CRP at physiological concentrations clears mirror bacteria",resVal:"Medium",govVal:"Low",risk:"Cat 3",rec:"Yes",recDetail:"Yes - Low Priority",limType:"None specified"},
  {id:18,ch:"Ch4",pg:78,question:"Whether C5a promotes phagocyte response without PRR signalling",resVal:"Medium",govVal:"Low",risk:"Cat 3",rec:"No",recDetail:"No",limType:"Immunodeficiency confounds"},
  {id:19,ch:"Ch4",pg:78,question:"Whether phagocytosis kills internalised mirror bacteria",resVal:"NA",govVal:"NA",risk:"NA",rec:"No",recDetail:"No",limType:"Requires mirror bacteria"},
  {id:20,ch:"Ch4",pg:79,question:"Whether mirror debris impairs phagocyte function",resVal:"High",govVal:"Medium",risk:"Cat 3",rec:"Yes",recDetail:"Yes - High Priority",limType:"Antigen proxy"},
  {id:21,ch:"Ch4",pg:81,question:"Whether ILC3 sensing enhances or suppresses cytokines in mirror gut infection",resVal:"Low",govVal:"Low",risk:"Cat 3",rec:"No",recDetail:"No",limType:"Antigen proxy"},
  {id:22,ch:"Ch4",pg:81,question:"Which ILC subsets respond to mirror bacteria",resVal:"Low",govVal:"Low",risk:"Cat 3",rec:"No",recDetail:"No",limType:"Antigen proxy"},
  {id:23,ch:"Ch4",pg:83,question:"Whether weak T-cell response is from poor MHC presentation or low activation",resVal:"Medium",govVal:"Low",risk:"Cat 3",rec:"No",recDetail:"No",links:[40],limType:"Antigen proxy"},
  {id:24,ch:"Ch4",pg:86,question:"Whether CD1/MR1-restricted T cells improve immunity vs mirror bacteria",resVal:"NA",govVal:"NA",risk:"NA",rec:"No",recDetail:"No",limType:"Requires mirror bacteria"},
  {id:25,ch:"Ch4",pg:87,question:"Extent of co-stimulation during mirror bacterial recognition",resVal:"High",govVal:"Low",risk:"Cat 3",rec:"No",recDetail:"No",limType:"Antigen proxy"},
  {id:26,ch:"Ch4",pg:87,question:"Whether T-independent B-cell activation protects vs mirror bacteria",resVal:"High",govVal:"Medium",risk:"Cat 3",rec:"No",recDetail:"No",limType:"Immunodeficiency confounds"},
  {id:27,ch:"Ch4",pg:87,question:"Whether T-independent pathways produce effective IgG vs mirror bacteria",resVal:"Medium",govVal:"Low",risk:"Cat 3",rec:"No",recDetail:"No",limType:"In vitro→in vivo"},
  {id:28,ch:"Ch4",pg:89,question:"Whether mirror peptides are immunogenic across modern dose ranges",resVal:"High",govVal:"Medium",risk:"Cat 3",rec:"Yes",recDetail:"Yes - Low Priority",limType:"In vitro→in vivo"},
  {id:29,ch:"Ch4",pg:90,question:"Which elements of antibacterial immunity work against mirror bacteria",resVal:"NA",govVal:"NA",risk:"NA",rec:"No",recDetail:"No",limType:"Requires mirror bacteria"},
  {id:30,ch:"Ch4",pg:92,question:"Whether non-adhesive bacteria can infect barrier tissues / enter blood",resVal:"Medium",govVal:"Low",risk:"Cat 2",rec:"No",recDetail:"No",limType:"Proxy problem"},
  {id:31,ch:"Ch4",pg:93,question:"Whether humans have antigen-sampling dendritic cells",resVal:"High",govVal:"Low",risk:"Cat 3",rec:"No",recDetail:"No",limType:"None specified"},
  {id:32,ch:"Ch4",pg:96,question:"Frequency/number of gut bacteria translocating to bloodstream",resVal:"High",govVal:"Medium",risk:"Cat 3",rec:"No",recDetail:"No",limType:"In vitro→in vivo"},
  {id:33,ch:"Ch4",pg:100,question:"ᴅ-cysteine sensitivity across bacterial strains",resVal:"High",govVal:"Low",risk:"Cat 3",rec:"Yes",recDetail:"Yes - Low Priority",links:[4],limType:"Chirality translation"},
  {id:34,ch:"Ch4",pg:101,question:"Host/microbial factors driving sepsis progression",resVal:"NA",govVal:"NA",risk:"NA",rec:"No",recDetail:"No",limType:"Entire field"},
  {id:35,ch:"Ch5",pg:112,question:"Whether antimirror drug programme can outperform historical timelines",resVal:"Medium",govVal:"Medium",risk:"Cat 3",rec:"Yes",recDetail:"Yes - Low Priority",limType:"Modelling limits"},
  {id:36,ch:"Ch5",pg:112,question:"Whether candidate antimirror drugs improve outcomes in infected hosts",resVal:"Medium",govVal:"High",risk:"Cat 3",rec:"Yes",recDetail:"Yes - High Priority",limType:"In vitro→in vivo"},
  {id:37,ch:"Ch5",pg:107,question:"Whether pharmaceutical interventions can combat mirror bacteria at societal level",resVal:"High",govVal:"Medium",risk:"Cat 3",rec:"Yes",recDetail:"Yes - High Priority",limType:"Modelling limits"},
  {id:38,ch:"Ch5",pg:112,question:"Whether antibiotics alone cure mirror infection",resVal:"Medium",govVal:"Medium",risk:"Cat 2",rec:"No",recDetail:"No",limType:"Proxy problem"},
  {id:39,ch:"Ch5",pg:114,question:"Immunogenicity of conjugate vaccines vs mirror antigens",resVal:"Medium",govVal:"Low",risk:"Cat 3",rec:"No",recDetail:"No",links:[23],limType:"Antigen proxy"},
  {id:40,ch:"Ch5",pg:117,question:"Whether phage alone clears infection without immune function",resVal:"Medium",govVal:"Medium",risk:"Cat 2",rec:"No",recDetail:"No",limType:"Immunodeficiency confounds"},
  {id:41,ch:"Ch5",pg:117,question:"Whether bacteria evolve phage resistance (mirror extension)",resVal:"High",govVal:"High",risk:"Cat 3",rec:"No",recDetail:"No",limType:"Chirality translation"},
  {id:42,ch:"Ch6",pg:124,question:"Structural basis of peptidoglycan binding by GNBP",resVal:"Low",govVal:"Medium",risk:"Cat 3",rec:"No",recDetail:"No",limType:"In silico limits"},
  {id:43,ch:"Ch6",pg:128,question:"Frequency of bacterial translocation through insect gut",resVal:"Low",govVal:"Low",risk:"Cat 3",rec:"No",recDetail:"No",limType:"Species generalisability"},
  {id:44,ch:"Ch6",pg:130,question:"Whether adhesion is required for nematode infection",resVal:"Medium",govVal:"Low",risk:"Cat 2",rec:"No",recDetail:"No",limType:"Proxy problem"},
  {id:45,ch:"Ch6",pg:131,question:"Undiscovered invertebrate immune mechanisms",resVal:"Low",govVal:"Low",risk:"Cat 3",rec:"No",recDetail:"No",limType:"Entire field"},
  {id:46,ch:"Ch7",pg:134,question:"How plants interact with microorganisms generally",resVal:"NA",govVal:"NA",risk:"NA",rec:"No",recDetail:"No",limType:"Entire field"},
  {id:47,ch:"Ch7",pg:134,question:"Degree to which local infections harm plants",resVal:"Medium",govVal:"Medium",risk:"Cat 2",rec:"No",recDetail:"No",links:[49],limType:"Proxy problem"},
  {id:48,ch:"Ch7",pg:137,question:"How mirror bacteria cause plant pathology",resVal:"Low",govVal:"Medium",risk:"Cat 2",rec:"No",recDetail:"No",links:[47],limType:"Proxy problem"},
  {id:49,ch:"Ch7",pg:140,question:"Whether mirror bacteria cross bundle sheath cells into vasculature",resVal:"Medium",govVal:"Low",risk:"Cat 2",rec:"No",recDetail:"No",limType:"Proxy problem"},
  {id:50,ch:"Ch7",pg:142,question:"Consequences of generalist mirror bacterial leaf infection",resVal:"NA",govVal:"NA",risk:"NA",rec:"No",recDetail:"No",limType:"Requires mirror bacteria"},
  {id:51,ch:"Ch7",pg:143,question:"Whether local leaf stress triggers systemic plant responses",resVal:"Low",govVal:"Low",risk:"Cat 2",rec:"No",recDetail:"No",limType:"Proxy problem"},
  {id:52,ch:"Ch7",pg:145,question:"Whether root infections / rhizosphere alteration harms plants",resVal:"Medium",govVal:"Medium",risk:"Cat 2",rec:"No",recDetail:"No",limType:"Proxy problem"},
  {id:53,ch:"Ch7",pg:145,question:"Whether mirror bacterial metabolite consumption disrupts root processes",resVal:"Medium",govVal:"Medium",risk:"Cat 3",rec:"Yes",recDetail:"Yes - Low Priority",limType:"In silico limits"},
  {id:54,ch:"Ch7",pg:147,question:"Whether mirror bacteria travel through xylem in diverse species",resVal:"Medium",govVal:"Low",risk:"Cat 2",rec:"No",recDetail:"No",limType:"Proxy problem"},
  {id:55,ch:"Ch7",pg:149,question:"Whether mirror bacteria can enter and replicate in phloem",resVal:"Low",govVal:"Low",risk:"Cat 2",rec:"No",recDetail:"No",limType:"Proxy problem"},
  {id:56,ch:"Ch8",pg:158,question:"Which protist species are responsible for bacterial consumption",resVal:"NA",govVal:"NA",risk:"NA",rec:"No",recDetail:"No",limType:"Entire field"},
  {id:57,ch:"Ch8",pg:159,question:"Whether ingested mirror bacteria survive phagocytosis (environ.)",resVal:"NA",govVal:"NA",risk:"NA",rec:"No",recDetail:"No",limType:"Requires mirror bacteria"},
  {id:58,ch:"Ch8",pg:159,question:"Whether achiral mechanisms suffice for intracellular killing",resVal:"Low",govVal:"Medium",risk:"Cat 3",rec:"No",recDetail:"No",limType:"Abiotic proxy"},
  {id:59,ch:"Ch8",pg:160,question:"How D. discoideum recognises prey",resVal:"Low",govVal:"Low",risk:"Cat 3",rec:"No",recDetail:"No",links:[62],limType:"Gene deconvolution"},
  {id:60,ch:"Ch8",pg:160,question:"Whether lectin-like receptors detect achiral molecules",resVal:"Medium",govVal:"Low",risk:"Cat 3",rec:"No",recDetail:"No",limType:"In vitro→in vivo"},
  {id:61,ch:"Ch8",pg:161,question:"What triggers intracellular killing in protists",resVal:"Low",govVal:"Low",risk:"Cat 3",rec:"No",recDetail:"No",links:[59],limType:"Gene deconvolution"},
  {id:62,ch:"Ch8",pg:161,question:"Whether mirror bacteria survive D. discoideum phagosomes",resVal:"Medium",govVal:"Low",risk:"Cat 2",rec:"No",recDetail:"No",limType:"Enabling technology"},
  {id:63,ch:"Ch8",pg:161,question:"Whether accumulated mirror metabolites harm protists",resVal:"High",govVal:"Low",risk:"Cat 3",rec:"Yes",recDetail:"Yes - Low Priority",limType:"Antigen proxy"},
  {id:64,ch:"Ch8",pg:169,question:"Contribution of mirror siderophores to mirror bacterial metabolism",resVal:"NA",govVal:"NA",risk:"NA",rec:"No",recDetail:"No",limType:"Requires mirror bacteria"},
  {id:65,ch:"Ch8",pg:185,question:"Whether phages targeting mirror bacteria arise naturally",resVal:"Medium",govVal:"Medium",risk:"Cat 2",rec:"No",recDetail:"No",limType:"Enabling technology"},
];

export const CH_FULL = {
  "Ch1":"Introduction",
  "Ch2":"Pathways to\nMirror Life",
  "Ch4":"Risks to\nHuman Health",
  "Ch5":"Medical\nCountermeasures",
  "Ch6":"Animal\nInfection",
  "Ch7":"Plant\nInfection",
  "Ch8":"Environmental\nSurvival & Spread"
};

export const RISK_FULL = {
  "Cat 1":"Dual-Use\nHigh Risk",
  "Cat 2":"Epistemic\nRisk",
  "Cat 3":"Dual-Use\nLow Risk"
};

export const REC_FULL = {
  "Yes - High Priority":"Yes —\nHigh Priority",
  "Yes - Low Priority":"Yes —\nLow Priority",
  "No":"No"
};

export const RISK_COLORS = {"Cat 1":"#e74c3c","Cat 2":"#f39c12","Cat 3":"#3498db","NA":"#95a5a6"};
export const REC_COLORS = {"Yes - High Priority":"#27ae60","Yes - Low Priority":"#82c91e","No":"#e74c3c"};
export const VAL_MAP = {"High":3,"Medium":2,"Low":1,"NA":0};
export const CHAPTERS = [...new Set(RAW_DATA.map(d=>d.ch))];

import * as d3 from 'd3';
export const CH_COLORS = d3.scaleOrdinal()
  .domain(CHAPTERS)
  .range(["#e74c3c","#e67e22","#3498db","#2ecc71","#9b59b6","#1abc9c","#f1c40f","#e84393"]);
