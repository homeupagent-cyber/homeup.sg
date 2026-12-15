/**
 * HDB track record (/track-record/hdb): every number, count, tile and row on the page is
 * worked out here from the data object below, so a refresh is a data-only change (replace
 * the object, redeploy). Nothing in the page or its components types a count by hand.
 *
 * Two periods on purpose. The deal counts and the full record come from the CEA public
 * register and run to the latest month in `summary.registerPeriod`. The rankings use the
 * data.gov.sg dataset only to the month before the one `rankings.period` says is left out,
 * because HDB deals only reach CEA records after the whole sale completes.
 *
 * Percentages are rounded UP, never down (see `rankings.roundingRule`). They count agents
 * tied on the same number of deals, so they cannot be recomputed from `rank` and `of`
 * alone. Use the stored strings as they are.
 *
 * Source file: docs/briefs/track-record-pages/data/hdb-track-record.json (checked 15 Dec 2026).
 * Import this module from server components only.
 */

export type Represented = "seller" | "buyer";

export interface RankedFigure {
  rank: number;
  /** Agents in the field for that ranking. */
  of: number;
  /** Rounded up to one decimal place, e.g. "0.5%". */
  topPct: string;
}

export interface HdbTrackRecord {
  /** "YYYY-MM-DD": the day the CEA register and data.gov.sg were last checked. */
  asOf: string;
  summary: {
    deals: number;
    sold: number;
    bought: number;
    towns: number;
    /** Deals in the latest calendar year of the register. */
    deals2026: number;
    /** "Jan 2025 to Nov 2026 (CEA public register, R069651E)" */
    registerPeriod: string;
  };
  rankings: {
    /** "Jan 2025 to Oct 2026 (Nov 2026 left out: still incomplete, ...)" */
    period: string;
    /** "... data.gov.sg, checked 15 Dec 2026" */
    source: string;
    roundingRule: string;
    allHdbResale: RankedFigure & { deals: number };
    sellerSide: RankedFigure & { deals: number };
    buyerSide: RankedFigure & { deals: number };
    townsCovered: RankedFigure & { towns: number };
    /** 2025 is complete. Not shown on the page; kept for reference. */
    seller2025: RankedFigure & { deals: number; note: string };
  };
  towns: { town: string; sold: number; bought: number }[];
  deals: { date: string; town: string; represented: Represented }[];
}

export const HDB_TRACK_RECORD: HdbTrackRecord = {
  asOf: "2026-12-15",
  summary: { deals: 74, sold: 50, bought: 24, towns: 21, deals2026: 44, registerPeriod: "Jan 2025 to Nov 2026 (CEA public register, R069651E)" },
  rankings: {
    period: "Jan 2025 to Oct 2026 (Nov 2026 left out: still incomplete, since HDB deals only reach CEA records after completion)",
    source: "CEA salespersons' transaction records, data.gov.sg, checked 15 Dec 2026",
    roundingRule: "Top % = agents with at least as many deals, divided by all agents in the period, rounded UP to one decimal place",
    allHdbResale: { rank: 54, of: 13488, topPct: "0.5%", deals: 72 },
    sellerSide: { rank: 34, of: 11603, topPct: "0.4%", deals: 48 },
    buyerSide: { rank: 94, of: 8965, topPct: "1.2%", deals: 24 },
    townsCovered: { rank: 15, of: 13488, topPct: "0.2%", towns: 21 },
    seller2025: { rank: 62, of: 8785, topPct: "0.8%", deals: 22, note: "2025 is complete; not shown on the page, available if needed" },
  },
  towns: [
    { town: "Ang Mo Kio", sold: 2, bought: 0 },
    { town: "Bedok", sold: 4, bought: 2 },
    { town: "Bishan", sold: 1, bought: 1 },
    { town: "Bukit Batok", sold: 2, bought: 0 },
    { town: "Bukit Merah", sold: 2, bought: 0 },
    { town: "Bukit Panjang", sold: 3, bought: 0 },
    { town: "Bukit Timah", sold: 0, bought: 0 },
    { town: "Central Area", sold: 0, bought: 0 },
    { town: "Choa Chu Kang", sold: 2, bought: 1 },
    { town: "Clementi", sold: 1, bought: 0 },
    { town: "Geylang", sold: 5, bought: 0 },
    { town: "Hougang", sold: 4, bought: 1 },
    { town: "Jurong East", sold: 0, bought: 0 },
    { town: "Jurong West", sold: 1, bought: 1 },
    { town: "Kallang/Whampoa", sold: 0, bought: 1 },
    { town: "Marine Parade", sold: 0, bought: 0 },
    { town: "Pasir Ris", sold: 0, bought: 0 },
    { town: "Punggol", sold: 3, bought: 1 },
    { town: "Queenstown", sold: 2, bought: 2 },
    { town: "Sembawang", sold: 0, bought: 1 },
    { town: "Sengkang", sold: 5, bought: 2 },
    { town: "Serangoon", sold: 0, bought: 1 },
    { town: "Tampines", sold: 6, bought: 3 },
    { town: "Toa Payoh", sold: 3, bought: 2 },
    { town: "Woodlands", sold: 1, bought: 3 },
    { town: "Yishun", sold: 3, bought: 2 },
  ],
  deals: [
    { date: "2026-11-12", town: "Queenstown", represented: "seller" },
    { date: "2026-11-05", town: "Toa Payoh", represented: "seller" },
    { date: "2026-10-30", town: "Tampines", represented: "seller" },
    { date: "2026-10-23", town: "Ang Mo Kio", represented: "seller" },
    { date: "2026-10-22", town: "Punggol", represented: "seller" },
    { date: "2026-10-21", town: "Punggol", represented: "seller" },
    { date: "2026-10-21", town: "Choa Chu Kang", represented: "seller" },
    { date: "2026-10-20", town: "Yishun", represented: "buyer" },
    { date: "2026-10-19", town: "Woodlands", represented: "seller" },
    { date: "2026-10-19", town: "Tampines", represented: "buyer" },
    { date: "2026-10-19", town: "Bedok", represented: "buyer" },
    { date: "2026-10-13", town: "Tampines", represented: "seller" },
    { date: "2026-10-12", town: "Bukit Batok", represented: "seller" },
    { date: "2026-10-08", town: "Yishun", represented: "buyer" },
    { date: "2026-10-08", town: "Toa Payoh", represented: "seller" },
    { date: "2026-10-06", town: "Geylang", represented: "seller" },
    { date: "2026-10-02", town: "Sengkang", represented: "seller" },
    { date: "2026-10-02", town: "Bukit Panjang", represented: "seller" },
    { date: "2026-10-01", town: "Yishun", represented: "seller" },
    { date: "2026-10-01", town: "Choa Chu Kang", represented: "buyer" },
    { date: "2026-10-01", town: "Bukit Panjang", represented: "seller" },
    { date: "2026-09-30", town: "Punggol", represented: "buyer" },
    { date: "2026-09-30", town: "Hougang", represented: "seller" },
    { date: "2026-09-28", town: "Tampines", represented: "seller" },
    { date: "2026-09-25", town: "Punggol", represented: "seller" },
    { date: "2026-09-21", town: "Bedok", represented: "seller" },
    { date: "2026-09-21", town: "Bedok", represented: "buyer" },
    { date: "2026-09-16", town: "Hougang", represented: "buyer" },
    { date: "2026-09-08", town: "Woodlands", represented: "buyer" },
    { date: "2026-09-08", town: "Hougang", represented: "seller" },
    { date: "2026-09-07", town: "Yishun", represented: "seller" },
    { date: "2026-09-07", town: "Sengkang", represented: "buyer" },
    { date: "2026-09-07", town: "Jurong West", represented: "buyer" },
    { date: "2026-09-07", town: "Bishan", represented: "buyer" },
    { date: "2026-09-03", town: "Sengkang", represented: "seller" },
    { date: "2026-07-30", town: "Woodlands", represented: "buyer" },
    { date: "2026-07-30", town: "Hougang", represented: "seller" },
    { date: "2026-07-13", town: "Choa Chu Kang", represented: "seller" },
    { date: "2026-07-07", town: "Woodlands", represented: "buyer" },
    { date: "2026-06-24", town: "Tampines", represented: "buyer" },
    { date: "2026-05-21", town: "Queenstown", represented: "seller" },
    { date: "2026-05-15", town: "Bukit Merah", represented: "seller" },
    { date: "2026-05-08", town: "Geylang", represented: "seller" },
    { date: "2026-03-02", town: "Queenstown", represented: "buyer" },
    { date: "2025-11-10", town: "Clementi", represented: "seller" },
    { date: "2025-10-15", town: "Tampines", represented: "seller" },
    { date: "2025-10-09", town: "Bukit Batok", represented: "seller" },
    { date: "2025-10-06", town: "Geylang", represented: "seller" },
    { date: "2025-09-25", town: "Bedok", represented: "seller" },
    { date: "2025-09-25", town: "Bedok", represented: "seller" },
    { date: "2025-09-22", town: "Hougang", represented: "seller" },
    { date: "2025-09-17", town: "Serangoon", represented: "buyer" },
    { date: "2025-08-12", town: "Ang Mo Kio", represented: "seller" },
    { date: "2025-08-06", town: "Tampines", represented: "buyer" },
    { date: "2025-08-04", town: "Tampines", represented: "seller" },
    { date: "2025-07-15", town: "Toa Payoh", represented: "buyer" },
    { date: "2025-07-09", town: "Tampines", represented: "seller" },
    { date: "2025-07-04", town: "Toa Payoh", represented: "seller" },
    { date: "2025-06-25", town: "Sengkang", represented: "seller" },
    { date: "2025-06-16", town: "Kallang/Whampoa", represented: "buyer" },
    { date: "2025-06-10", town: "Sengkang", represented: "seller" },
    { date: "2025-06-09", town: "Jurong West", represented: "seller" },
    { date: "2025-05-30", town: "Bedok", represented: "seller" },
    { date: "2025-05-28", town: "Toa Payoh", represented: "buyer" },
    { date: "2025-05-23", town: "Geylang", represented: "seller" },
    { date: "2025-05-13", town: "Sembawang", represented: "buyer" },
    { date: "2025-05-02", town: "Geylang", represented: "seller" },
    { date: "2025-04-29", town: "Yishun", represented: "seller" },
    { date: "2025-03-21", town: "Queenstown", represented: "buyer" },
    { date: "2025-03-14", town: "Sengkang", represented: "buyer" },
    { date: "2025-03-07", town: "Bukit Merah", represented: "seller" },
    { date: "2025-01-24", town: "Sengkang", represented: "seller" },
    { date: "2025-01-14", town: "Bishan", represented: "seller" },
    { date: "2025-01-03", town: "Bukit Panjang", represented: "seller" },
  ],
};

// ---------------------------------------------------------------------------
// Derived values
// ---------------------------------------------------------------------------

export const HDB_TRACK_RECORD_PATH = "/track-record/hdb";

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "13,488". Fixed locale so the server and the browser always agree. */
export function formatCount(n: number): string {
  return n.toLocaleString("en-US");
}

/** "Jan 2025 to Oct 2026" becomes "January 2025 to October 2026". */
function longPeriod(period: string): string {
  return period.replace(/\b([A-Z][a-z]{2}) (\d{4})/g, (whole, mon: string, year: string) => {
    const i = MONTHS_SHORT.indexOf(mon);
    return i === -1 ? whole : `${MONTHS_LONG[i]} ${year}`;
  });
}

/** Fail the build loudly if a refreshed data file breaks the format this module relies on. */
function mustMatch(text: string, pattern: RegExp, what: string): RegExpMatchArray {
  const m = text.match(pattern);
  if (!m) throw new Error(`track-record-hdb: cannot read ${what} from "${text}"`);
  return m;
}

const d = HDB_TRACK_RECORD;

const rankingMatch = mustMatch(d.rankings.period, /^(.+?) \((\w{3} \d{4}) left out/, "rankings.period");
const registerMatch = mustMatch(
  d.summary.registerPeriod,
  /^(.+?) \(CEA public register, (R\w+)\)$/,
  "summary.registerPeriod",
);
const checkedMatch = mustMatch(d.rankings.source, /checked (\d{1,2} \w{3} \d{4})$/, "rankings.source");

/** Newest first. Array.prototype.sort is stable, so same-day deals keep the file order. */
const dealsNewestFirst = [...d.deals].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

const sold = d.deals.filter((x) => x.represented === "seller").length;
const bought = d.deals.length - sold;
const tiles = d.towns.map((t) => ({ ...t, active: t.sold + t.bought > 0 }));
const townsWithDeals = tiles.filter((t) => t.active).length;
const latestYear = Number(dealsNewestFirst[0].date.slice(0, 4));
const dealsLatestYear = d.deals.filter((x) => Number(x.date.slice(0, 4)) === latestYear).length;

// The page states these totals in several places, so they must agree with the rows.
const checks: [string, number, number][] = [
  ["deals", d.deals.length, d.summary.deals],
  ["sold", sold, d.summary.sold],
  ["bought", bought, d.summary.bought],
  ["towns with deals", townsWithDeals, d.summary.towns],
  ["deals in the latest year", dealsLatestYear, d.summary.deals2026],
  ["town tile sold total", d.towns.reduce((n, t) => n + t.sold, 0), sold],
  ["town tile bought total", d.towns.reduce((n, t) => n + t.bought, 0), bought],
];
for (const [label, actual, expected] of checks) {
  if (actual !== expected) {
    throw new Error(`track-record-hdb: ${label} is ${actual} in the rows but ${expected} in the summary`);
  }
}

/** "2026-11-12" becomes "12 Nov 2026". */
export function dealDateLabel(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} ${MONTHS_SHORT[month - 1]} ${year}`;
}

export interface DealRow {
  /** "YYYY-MM-DD" */
  iso: string;
  /** "12 Nov" */
  display: string;
  town: string;
  represented: Represented;
}

export interface YearGroup {
  year: number;
  /** "2026 (to Nov)" for the year still in progress, "2025" for a finished one. */
  label: string;
  sold: number;
  bought: number;
  rows: DealRow[];
}

function toRow(deal: HdbTrackRecord["deals"][number]): DealRow {
  const [, month, day] = deal.date.split("-").map(Number);
  return { iso: deal.date, display: `${day} ${MONTHS_SHORT[month - 1]}`, town: deal.town, represented: deal.represented };
}

const latestMonthIndex = Number(dealsNewestFirst[0].date.slice(5, 7)) - 1;
const years = Array.from(new Set(dealsNewestFirst.map((x) => Number(x.date.slice(0, 4)))));

/** Last month the register period runs to, e.g. "Nov". */
const registerEndMonth = mustMatch(registerMatch[1], /to (\w{3}) \d{4}$/, "register period end")[1];
const registerStartYear = mustMatch(registerMatch[1], /(\d{4})/, "register period start")[1];

const yearGroups: YearGroup[] = years.map((year) => {
  const inYear = dealsNewestFirst.filter((x) => Number(x.date.slice(0, 4)) === year);
  const soldInYear = inYear.filter((x) => x.represented === "seller").length;
  return {
    year,
    label: year === latestYear ? `${year} (to ${MONTHS_SHORT[latestMonthIndex]})` : String(year),
    sold: soldInYear,
    bought: inYear.length - soldInYear,
    rows: inYear.map(toRow),
  };
});

const { allHdbResale, sellerSide, buyerSide, townsCovered } = d.rankings;

export const HDB_VIEW = {
  asOf: d.asOf,
  deals: d.deals.length,
  sold,
  bought,
  towns: d.summary.towns,
  townTileCount: d.towns.length,
  townsWithDeals,
  dealsLatestYear,
  latestYear,
  /** Bar widths, e.g. "67.6" and "32.4". */
  soldBarPct: ((sold / d.deals.length) * 100).toFixed(1),
  boughtBarPct: ((bought / d.deals.length) * 100).toFixed(1),
  /** "Jan 2025 to Nov 2026" */
  registerPeriod: registerMatch[1],
  registerEndMonth,
  /** "2025" */
  registerStartYear,
  registerNo: registerMatch[2],
  /** "Jan 2025 to Oct 2026" */
  rankingPeriod: rankingMatch[1],
  /** "Nov 2026" */
  leftOutMonth: rankingMatch[2],
  /** "15 Dec 2026" */
  checkedDate: checkedMatch[1],
  allHdbResale,
  sellerSide,
  buyerSide,
  townsCovered,
  /** "2025 and 2026" */
  yearsPhrase: [...years].sort().join(" and "),
  tiles,
  yearGroups,
  /** One sentence an answer engine can lift whole. Visible text on the page. */
  quotableSentence: `From ${longPeriod(rankingMatch[1])}, Tong Boon ranked in the top ${allHdbResale.topPct} of Singapore agents for HDB resale deals, with ${d.deals.length} HDB resale deals listed on his CEA public register since ${registerStartYear}.`,
} as const;

export const HDB_TRACK_RECORD_META = {
  title: "HDB Track Record: Sellers and Buyers | HomeUP",
  description: `${HDB_VIEW.deals} HDB resale deals since ${registerStartYear}, ${HDB_VIEW.sold} flats sold and ${HDB_VIEW.bought} bought across ${HDB_VIEW.towns} towns, each listed on Tong Boon's CEA public register.`,
} as const;
