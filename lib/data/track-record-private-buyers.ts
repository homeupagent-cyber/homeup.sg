/**
 * Private property buyer track record (/buy/private-buyer-track-record): every number, tile,
 * row and chip on the page is worked out here from the data object below, so a refresh is a
 * data-only change (replace the object, redeploy).
 *
 * Periods differ on purpose. The 56 purchases, the value and the districts come from the CEA
 * public register (`summary.registerPeriod`). The #1 ranking is the 12 months to June 2026.
 * The two district claims were re-checked on 15 Dec 2026 to Oct 2026, the latest complete CEA
 * month. Keep each period exactly as the data states it.
 *
 * Growth figures are indicative only (see `standoutFootnote.method`). Estimated values come
 * from URA caveat data and are not valuations.
 *
 * Source file: docs/briefs/track-record-pages/data/private-buyers-track-record.json
 * (checked 15 Dec 2026). Import this module from server components only.
 */

export interface RankingClaim {
  claim: string;
  detail: string;
  source: string;
  /** Not present on the main #1 ranking, whose period is inside `detail`. */
  period?: string;
  denominator?: number;
}

export interface StandoutPurchase {
  rank: number;
  project: string;
  segment: string;
  /** "D19" */
  district: string;
  /** "YYYY-MM" */
  boughtMonth: string;
  pricePaid: number;
  indicativeGrowthPct: number;
  indicativeValueNow: number;
}

export interface DistrictTile {
  /** "D01" to "D28" */
  code: string;
  name: string;
  purchases: number;
}

export interface PrivateBuyersTrackRecord {
  /** "YYYY-MM-DD": the day the CEA register and data.gov.sg were last checked. */
  asOf: string;
  summary: {
    homesBought: number;
    totalValueSGD: number;
    /** "$102.71M" */
    totalValueDisplay: string;
    districts: number;
    projects: number;
    /** "Sep 2024 to Oct 2026 (CEA public register, R069651E)" */
    registerPeriod: string;
  };
  /** [0] is the #1 ranking, [1] and [2] are the two district claims. */
  rankings: RankingClaim[];
  standoutPurchases: StandoutPurchase[];
  standoutFootnote: {
    highlightsSelectedFrom: number;
    withEnoughSalesToMark: number;
    upOnPricePaid: number;
    method: string;
  };
  districtTiles: DistrictTile[];
  projects: string[];
}

export const PRIVATE_BUYERS_TRACK_RECORD: PrivateBuyersTrackRecord = {
  asOf: "2026-12-15",
  summary: { homesBought: 56, totalValueSGD: 102713452, totalValueDisplay: "$102.71M", districts: 20, projects: 50, registerPeriod: "Sep 2024 to Oct 2026 (CEA public register, R069651E)" },
  rankings: [
    { claim: "#1 in Singapore for private resale, buyer represented", detail: "Out of about 6,100 active agents, 12 months to June 2026", source: "CEA salespersons' transaction records, data.gov.sg" },
    { claim: "The only agent in Singapore to buy condos and ECs for clients in 20 districts", period: "Sep 2024 to Oct 2026", denominator: 11246, detail: "out of 11,246 agents with a buyer-side condo or EC deal", source: "CEA salespersons' transaction records, data.gov.sg, checked 15 Dec 2026" },
    { claim: "Most districts of any agent in 2026 so far: 15", period: "Jan to Oct 2026", denominator: 5921, detail: "out of 5,921 agents with a buyer-side condo or EC deal", source: "CEA salespersons' transaction records, data.gov.sg, checked 15 Dec 2026" },
  ],
  standoutPurchases: [
    { rank: 1, project: "Hundred Palms Residences", segment: "Resale EC", district: "D19", boughtMonth: "2025-04", pricePaid: 1950000, indicativeGrowthPct: 13.1, indicativeValueNow: 2206000 },
    { rank: 2, project: "CityLife@Tampines", segment: "Resale EC", district: "D18", boughtMonth: "2024-09", pricePaid: 1732000, indicativeGrowthPct: 13, indicativeValueNow: 1957000 },
    { rank: 3, project: "Treasure Crest", segment: "Resale EC", district: "D19", boughtMonth: "2024-09", pricePaid: 1530000, indicativeGrowthPct: 12.7, indicativeValueNow: 1724000 },
    { rank: 4, project: "Riversound Residence", segment: "Resale Condo", district: "D19", boughtMonth: "2024-09", pricePaid: 1492000, indicativeGrowthPct: 10.1, indicativeValueNow: 1643000 },
    { rank: 5, project: "The Nautical", segment: "Resale Condo", district: "D27", boughtMonth: "2025-03", pricePaid: 1155000, indicativeGrowthPct: 9.2, indicativeValueNow: 1261000 },
    { rank: 6, project: "Kovan Melody", segment: "Resale Condo", district: "D19", boughtMonth: "2025-10", pricePaid: 2080000, indicativeGrowthPct: 6.7, indicativeValueNow: 2220000 },
    { rank: 7, project: "The Luxurie", segment: "Resale Condo", district: "D19", boughtMonth: "2025-03", pricePaid: 1600000, indicativeGrowthPct: 5.9, indicativeValueNow: 1694000 },
    { rank: 8, project: "Parc Botannia", segment: "Resale Condo", district: "D28", boughtMonth: "2025-12", pricePaid: 1480000, indicativeGrowthPct: 4.7, indicativeValueNow: 1549000 },
    { rank: 9, project: "Lakefront Residences", segment: "Resale Condo", district: "D22", boughtMonth: "2025-08", pricePaid: 1748888, indicativeGrowthPct: 4.6, indicativeValueNow: 1830000 },
    { rank: 10, project: "Seaside Residences", segment: "Resale Condo", district: "D15", boughtMonth: "2026-01", pricePaid: 1900000, indicativeGrowthPct: 4.1, indicativeValueNow: 1978000 },
    { rank: 11, project: "Stirling Residences", segment: "Resale Condo", district: "D03", boughtMonth: "2026-01", pricePaid: 2730000, indicativeGrowthPct: 3.4, indicativeValueNow: 2822000 },
    { rank: 12, project: "Forestville", segment: "Resale EC", district: "D25", boughtMonth: "2025-11", pricePaid: 1245000, indicativeGrowthPct: 3, indicativeValueNow: 1282000 },
  ],
  standoutFootnote: { highlightsSelectedFrom: 56, withEnoughSalesToMark: 31, upOnPricePaid: 22, method: "Median $psm of similar-sized units (within 20%) in the same project, month of purchase vs latest, applied to the price paid; URA caveat data to Nov 2026. Indicative only, not a valuation or forecast." },
  districtTiles: [
    { code: "D01", name: "Raffles Place, Marina", purchases: 0 },
    { code: "D02", name: "Tanjong Pagar, Chinatown", purchases: 0 },
    { code: "D03", name: "Queenstown, Tiong Bahru", purchases: 1 },
    { code: "D04", name: "Telok Blangah, Sentosa", purchases: 0 },
    { code: "D05", name: "Clementi, Pasir Panjang", purchases: 3 },
    { code: "D06", name: "City Hall, Clarke Quay", purchases: 0 },
    { code: "D07", name: "Bugis, Beach Road", purchases: 0 },
    { code: "D08", name: "Farrer Park, Little India", purchases: 1 },
    { code: "D09", name: "Orchard, River Valley", purchases: 1 },
    { code: "D10", name: "Bukit Timah, Holland", purchases: 1 },
    { code: "D11", name: "Newton, Novena", purchases: 0 },
    { code: "D12", name: "Balestier, Toa Payoh", purchases: 2 },
    { code: "D13", name: "Macpherson, Braddell", purchases: 1 },
    { code: "D14", name: "Geylang, Eunos", purchases: 2 },
    { code: "D15", name: "Katong, Marine Parade", purchases: 3 },
    { code: "D16", name: "Bedok, Upper East Coast", purchases: 1 },
    { code: "D17", name: "Changi, Loyang", purchases: 0 },
    { code: "D18", name: "Tampines, Pasir Ris", purchases: 7 },
    { code: "D19", name: "Hougang, Sengkang, Punggol", purchases: 8 },
    { code: "D20", name: "Bishan, Ang Mo Kio", purchases: 2 },
    { code: "D21", name: "Upper Bukit Timah", purchases: 0 },
    { code: "D22", name: "Jurong, Boon Lay", purchases: 1 },
    { code: "D23", name: "Bukit Panjang, Hillview", purchases: 6 },
    { code: "D24", name: "Tengah, Lim Chu Kang", purchases: 1 },
    { code: "D25", name: "Woodlands, Kranji", purchases: 5 },
    { code: "D26", name: "Upper Thomson, Lentor", purchases: 1 },
    { code: "D27", name: "Yishun, Sembawang", purchases: 5 },
    { code: "D28", name: "Seletar, Yio Chu Kang", purchases: 4 },
  ],
  projects: [
    "Amo Residence",
    "Blossom Residences",
    "Braddell View",
    "Cairnhill Nine",
    "Canberra Crescent Residences",
    "Cardiff Residence",
    "Casa Fortuna",
    "Cascadale",
    "CityLife@Tampines",
    "Cityscape at Farrer Park",
    "Clementiwoods",
    "D'Nest",
    "Dairy Farm Residences",
    "Forestville",
    "Fourth Avenue Residences",
    "Gem Residences",
    "High Park Residences",
    "Hillview Residence",
    "Hundred Palms Residences",
    "Kovan Melody",
    "Lakefront Residences",
    "Lentor Central Residences",
    "Livia",
    "Northwave",
    "Norwood Grand",
    "Parc Botannia",
    "Parc Esta",
    "Parc Riviera",
    "Park Place Residences",
    "Ripple Bay",
    "Rivelle Tampines",
    "River Isle",
    "Riversound Residence",
    "Sant Ritz",
    "Seaside Residences",
    "Skies Miltonia",
    "Stirling Residences",
    "Symphony Suites",
    "Tengah Garden Residences",
    "The Hillier",
    "The Luxurie",
    "The Nautical",
    "The Sorrento",
    "The Tembusu",
    "The Topiary",
    "The Visionaire",
    "Tierra Vue",
    "Treasure Crest",
    "Twin Fountains",
    "Villa Marina",
  ],
};

// ---------------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------------

export const PRIVATE_BUYERS_PATH = "/buy/private-buyer-track-record";

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "13,488". Fixed locale so the server and the browser always agree. */
export function formatCount(n: number): string {
  return n.toLocaleString("en-US");
}

/** Fail the build loudly if a refreshed data file breaks the format this module relies on. */
function mustMatch(text: string, pattern: RegExp, what: string): RegExpMatchArray {
  const m = text.match(pattern);
  if (!m) throw new Error(`track-record-private-buyers: cannot read ${what} from "${text}"`);
  return m;
}

/**
 * The approved copy writes September as "Sept" in prose ("since Sept 2024") while the data
 * and the purchase rows use "Sep". Prose uses the copy's spelling.
 */
function prose(period: string): string {
  return period.replace(/\bSep\b/g, "Sept");
}

/** "Jan 2025 to Oct 2026" becomes "January 2025 to October 2026". */
function longMonths(text: string): string {
  return text.replace(/\b([A-Z][a-z]{2}) (\d{4})/g, (whole, mon: string, year: string) => {
    const i = MONTHS_SHORT.indexOf(mon);
    return i === -1 ? whole : `${MONTHS_LONG[i]} ${year}`;
  });
}

/** "2025-04" becomes "Apr 2025". */
function monthLabel(ym: string): string {
  const [year, month] = ym.split("-").map(Number);
  return `${MONTHS_SHORT[month - 1]} ${year}`;
}

/** 1950000 becomes "$1.95M". */
function millions(n: number): string {
  return `$${(n / 1_000_000).toFixed(2)}M`;
}

const NUMBER_WORDS: Record<number, string> = { 10: "Ten", 11: "Eleven", 12: "A dozen" };

const d = PRIVATE_BUYERS_TRACK_RECORD;

const registerMatch = mustMatch(
  d.summary.registerPeriod,
  /^(.+?) \(CEA public register, (R\w+)\)$/,
  "summary.registerPeriod",
);
const mainRanking = d.rankings[0];
const districtClaimAll = d.rankings[1];
const districtClaimYear = d.rankings[2];
if (!mainRanking || !districtClaimAll || !districtClaimYear) {
  throw new Error("track-record-private-buyers: expected three ranking claims");
}
mustMatch(mainRanking.detail, /^Out of about [\d,]+ active agents, 12 months to \w+ \d{4}$/, "rankings[0].detail");
const mainClaimText = mainRanking.claim.replace(/^#1\s+/, "");
const yearClaimSplit = mustMatch(districtClaimYear.claim, /^(.+?:) (.+)$/, "rankings[2].claim");
const methodMatch = mustMatch(d.standoutFootnote.method, /URA caveat data to (\w{3} \d{4})/, "standoutFootnote.method");

const greenDistricts = d.districtTiles.filter((t) => t.purchases > 0).length;
const purchasesInTiles = d.districtTiles.reduce((n, t) => n + t.purchases, 0);
const topGrowth = d.standoutPurchases[0]?.indicativeGrowthPct ?? 0;

// The page states these totals in several places, so they must agree with the rows.
const checks: [string, number, number][] = [
  ["purchases in district tiles", purchasesInTiles, d.summary.homesBought],
  ["highlights selected from", d.standoutFootnote.highlightsSelectedFrom, d.summary.homesBought],
  ["districts with a purchase", greenDistricts, d.summary.districts],
  ["project chips", d.projects.length, d.summary.projects],
  ["unique project chips", new Set(d.projects).size, d.summary.projects],
  ["total value", Number(millions(d.summary.totalValueSGD).replace(/[^0-9.]/g, "")), Number(d.summary.totalValueDisplay.replace(/[^0-9.]/g, ""))],
];
for (const [label, actual, expected] of checks) {
  if (actual !== expected) {
    throw new Error(`track-record-private-buyers: ${label} is ${actual} in the rows but ${expected} in the summary`);
  }
}
d.standoutPurchases.forEach((s, i) => {
  if (s.rank !== i + 1) throw new Error(`track-record-private-buyers: standout rank ${s.rank} is out of order`);
  if (i > 0 && d.standoutPurchases[i - 1].indicativeGrowthPct < s.indicativeGrowthPct) {
    throw new Error("track-record-private-buyers: standout purchases must be sorted by growth, highest first");
  }
  if (!d.projects.includes(s.project)) {
    throw new Error(`track-record-private-buyers: standout "${s.project}" is missing from the project list`);
  }
});

export interface StandoutRow extends StandoutPurchase {
  /** "Apr 2025" */
  boughtLabel: string;
  /** "$1.95M" */
  priceLabel: string;
  /** "$2.21M" */
  nowLabel: string;
  /** "+13.1%" */
  growthLabel: string;
  /** Bar width as a whole percent, scaled so the top entry is 100. */
  barPct: number;
}

const standoutRows: StandoutRow[] = d.standoutPurchases.map((s) => ({
  ...s,
  boughtLabel: monthLabel(s.boughtMonth),
  priceLabel: millions(s.pricePaid),
  nowLabel: millions(s.indicativeValueNow),
  growthLabel: `+${s.indicativeGrowthPct.toFixed(1)}%`,
  barPct: Math.round((s.indicativeGrowthPct / topGrowth) * 100),
}));

const periodEnd = mustMatch(registerMatch[1], /^(.+?) to (.+)$/, "register period");

export const PRIVATE_VIEW = {
  asOf: d.asOf,
  homes: d.summary.homesBought,
  valueDisplay: d.summary.totalValueDisplay,
  districts: d.summary.districts,
  districtTileCount: d.districtTiles.length,
  projectCount: d.projects.length,
  /** "Sept 2024 to Oct 2026" */
  registerPeriod: prose(registerMatch[1]),
  /** "Sept 2024" */
  registerStart: prose(periodEnd[1]),
  registerNo: registerMatch[2],
  /** "in Singapore for private resale, buyer represented" */
  mainClaim: mainClaimText,
  /** "Out of about 6,100 active agents, 12 months to June 2026" (no full stop) */
  mainDetail: mainRanking.detail,
  /** The two district claims, split into the bold part and the rest, as the page prints them. */
  districtClaimAll: {
    bold: districtClaimAll.claim,
    rest: `from ${prose(districtClaimAll.period ?? "")}, ${districtClaimAll.detail}.`,
  },
  districtClaimYear: {
    bold: yearClaimSplit[1],
    rest: `${yearClaimSplit[2]}, ${districtClaimYear.detail} (${districtClaimYear.period}).`,
  },
  standouts: standoutRows,
  /** "A dozen of our buyers' homes that have risen the most so far, up to 13% within..." */
  standoutIntro: `${NUMBER_WORDS[standoutRows.length] ?? String(standoutRows.length)} of our buyers' homes that have risen the most so far, up to ${Math.round(topGrowth)}% within two and a half years.`,
  /** The reference footnote, from the data. */
  footnote: {
    uraMonth: methodMatch[1],
    selectedFrom: d.standoutFootnote.highlightsSelectedFrom,
    enoughSales: d.standoutFootnote.withEnoughSalesToMark,
    up: d.standoutFootnote.upOnPricePaid,
  },
  tiles: d.districtTiles,
  projects: d.projects,
  /** One sentence an answer engine can lift whole. Visible text on the page. */
  quotableSentence: `In the ${mainRanking.detail.match(/12 months to \w+ \d{4}/)![0]}, Tong Boon ranked 1st in Singapore for private resale deals on the buyer side, ${mainRanking.detail.replace(/^Out of/, "out of").replace(/, 12 months to \w+ \d{4}$/, "")}, and his CEA public register lists ${d.summary.homesBought} private condo and EC homes bought for clients between ${longMonths(periodEnd[1])} and ${longMonths(periodEnd[2])}.`,
} as const;

export const PRIVATE_BUYERS_META = {
  title: "Private Property Buyer Track Record | HomeUP",
  description: `${PRIVATE_VIEW.homes} private homes bought for clients since ${PRIVATE_VIEW.registerStart}, worth ${PRIVATE_VIEW.valueDisplay} across ${PRIVATE_VIEW.districts} districts, each listed on Tong Boon's CEA public register.`,
} as const;
