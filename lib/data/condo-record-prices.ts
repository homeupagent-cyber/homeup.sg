/**
 * Condo record prices: every number, count and sentence that depends on the data is worked
 * out here from `condo-record-prices.json`, so a refresh only means replacing that JSON file.
 * Nothing in the page or its components should type a count, price or date by hand.
 *
 * Every figure describes the sale as it stood WHEN HomeUP SOLD IT: how many earlier sales of
 * that size it beat, and the best price before it. None of that changes later, so the page
 * never goes stale between refreshes. The page deliberately does not say whether a record
 * still stands today.
 *
 * Import this module from server components only. Client components should receive what
 * they need as props, so the full JSON is not shipped to the browser.
 */
import raw from "./condo-record-prices.json";
import {
  barPercent,
  formatDay,
  formatMoney,
  formatMonth,
  formatMonthLong,
  formatNumber,
  splitMonth,
  type PricePoint,
  type RecordCardData,
  type RecordFaq,
  type RecordStatus,
} from "./record-prices-shared";

export interface CondoRecord {
  id: string;
  project: string;
  street: string;
  sizeSqft: number;
  price: number;
  psf: number;
  /** "YYYY-MM" */
  saleMonth: string;
  status: RecordStatus;
  /** Sales of this size in this project on URA's register dated before ours (earlier months). */
  comparablesBeforeSale: number;
  /** "YYYY-MM" of the earliest of those sales. */
  comparablesSinceMonth: string;
  /** Records: the highest of those earlier sales. */
  priorBest?: PricePoint;
  /** Ties: the earlier sale ours matched. `note` is "two sales" when that price was paid twice that month. */
  tiedWith?: PricePoint & { note?: string };
}

/**
 * A sale that was the highest price paid for ANY unit in its project when sold, but not a
 * same-size record (usually the first sale of a large unit type). Shown only in the
 * "Highest price in the project" highlight, never counted as a record.
 */
export interface CondoProjectHigh {
  id: string;
  project: string;
  street: string;
  sizeSqft: number;
  price: number;
  psf: number;
  /** "YYYY-MM" */
  saleMonth: string;
  /** Sales of any size in this project on URA's register dated before ours (earlier months). */
  comparablesBeforeSale: number;
  /** "YYYY-MM" of the earliest of those sales. */
  comparablesSinceMonth: string;
  /** The highest of those earlier sales, with its size. */
  priorBest: PricePoint & { sizeSqft: number };
}

export interface CondoRecordData {
  /** "YYYY-MM-DD": the day the figures were checked against URA's register. */
  asOf: string;
  registerWindow: string;
  sources: {
    ura: { name: string; url: string };
    internal: string;
  };
  records: CondoRecord[];
  projectHighs?: CondoProjectHigh[];
}

export const CONDO_RECORD_DATA = raw as CondoRecordData;

/** Most earlier sales beaten first; the JSON's order breaks ties. */
export const CONDO_RECORDS: CondoRecord[] = [...CONDO_RECORD_DATA.records].sort(
  (a, b) => b.comparablesBeforeSale - a.comparablesBeforeSale,
);

export const CONDO_RECORD_PRICES_PATH = "/sell/condo-record-prices";

/** How many months URA's register covers, read from `registerWindow` ("the last 60 months"). */
export const REGISTER_MONTHS = Number(/(\d+)\s*months/.exec(CONDO_RECORD_DATA.registerWindow)?.[1] ?? 60);
/** 60 months → 5 */
export const REGISTER_YEARS = Math.round(REGISTER_MONTHS / 12);

// ---------------------------------------------------------------------------
// Counts and headline facts (all calculated from the records array)
// ---------------------------------------------------------------------------

export const CONDO_ASOF_DISPLAY = formatDay(CONDO_RECORD_DATA.asOf);

export const CONDO_RECORD_COUNTS = {
  total: CONDO_RECORDS.length,
  ties: CONDO_RECORDS.filter((r) => r.status === "tie").length,
  /** Earlier same-size sales compared, added up across every record. */
  earlierSales: CONDO_RECORDS.reduce((sum, r) => sum + r.comparablesBeforeSale, 0),
};

/** The year the sales were made, taken from the latest sale month in the data. */
export const CONDO_SALES_YEAR = Math.max(...CONDO_RECORDS.map((r) => splitMonth(r.saleMonth)[0]));

// ---------------------------------------------------------------------------
// Wording helpers (see the brief's "Card wording rules")
// ---------------------------------------------------------------------------

/** 1055 → "1,055 sqft" */
export function sqft(record: CondoRecord): string {
  return `${formatNumber(record.sizeSqft)} sqft`;
}

/** 1863 → "$1,863 psf" */
export function psfText(psf: number): string {
  return `${formatMoney(psf)} psf`;
}

/** "sale" / "sales" */
function sales(n: number): string {
  return n === 1 ? "sale" : "sales";
}

/**
 * "the only earlier sale" / "both earlier sales" / "all 41 earlier sales". With `size`:
 * "the only earlier 1,679 sqft sale" / "all 41 earlier 786 sqft sales".
 */
function earlierPhrase(record: CondoRecord, withSize = false): string {
  const n = record.comparablesBeforeSale;
  const size = withSize ? `${sqft(record)} ` : "";
  if (n === 1) return `the only earlier ${size}sale`;
  if (n === 2) return `both earlier ${size}sales`;
  return `all ${n} earlier ${size}sales`;
}

/** "Feb 2025", or "two sales in Feb 2025" when the tied price was paid twice. */
function tiedWhen(tied: NonNullable<CondoRecord["tiedWith"]>): string {
  return tied.note ? `${tied.note} in ${formatMonth(tied.month)}` : formatMonth(tied.month);
}

function need<T>(value: T | undefined, record: CondoRecord, field: string): T {
  if (value === undefined) throw new Error(`${record.id}: ${record.status} needs ${field}`);
  return value;
}

/** The earlier sale the bar compares ours with: the best before ours, or the one we tied. */
function comparisonFor(record: CondoRecord): PricePoint & { label: string } {
  if (record.status === "tie") {
    const { price, month } = need(record.tiedWith, record, "tiedWith");
    return { label: "Also paid", price, month };
  }
  return { label: "Previous best", ...need(record.priorBest, record, "priorBest") };
}

export function buildCondoCard(record: CondoRecord): RecordCardData {
  const comparison = comparisonFor(record);
  const cmpPrice = formatMoney(comparison.price);
  const since = formatMonth(record.comparablesSinceMonth);
  const shared = {
    id: record.id,
    title: record.project,
    subtitle: `${sqft(record)} · ${record.street} · HomeUP`,
    price: record.price,
    figures: [
      { value: formatMoney(record.price), label: "Sold price" },
      { value: formatMoney(record.psf), label: "Per sqft" },
      { value: formatMonth(record.saleMonth), label: "Sold", dateTime: record.saleMonth },
    ],
    comparison,
    comparisonPercent: barPercent(comparison.price, record.price),
  };

  if (record.status === "tie") {
    const tied = need(record.tiedWith, record, "tiedWith");
    const n = record.comparablesBeforeSale;
    return {
      ...shared,
      badge: { label: "Matched record", tone: "tie" },
      caption: {
        lead: "Matched the highest price",
        rest: ` on URA's register for a ${sqft(record)} unit here when HomeUP sold it: the same ${cmpPrice} was also paid in ${tiedWhen(tied)}. Based on ${n} earlier ${sales(n)} of this size since ${since}.`,
      },
    };
  }

  return {
    ...shared,
    badge: { label: "Record when sold", tone: "record" },
    caption: {
      lead: `Beat ${earlierPhrase(record)}`,
      rest: ` of this exact size on URA's register (since ${since}) when HomeUP sold it. The previous best was ${cmpPrice} (${formatMonth(comparison.month)}).`,
    },
  };
}

export const CONDO_RECORD_CARDS: RecordCardData[] = CONDO_RECORDS.map(buildCondoCard);

// ---------------------------------------------------------------------------
// Summary table
// ---------------------------------------------------------------------------

export function condoPreviousBest(record: CondoRecord): { price: string; when: string } {
  if (record.status === "tie") {
    const tied = need(record.tiedWith, record, "tiedWith");
    return { price: formatMoney(tied.price), when: tiedWhen(tied) };
  }
  const prev = need(record.priorBest, record, "priorBest");
  return { price: formatMoney(prev.price), when: formatMonth(prev.month) };
}

export function condoTableStatus(record: CondoRecord): string {
  return record.status === "tie" ? "Matched record" : "Record when sold";
}

// ---------------------------------------------------------------------------
// Highlights ("Also worth bragging about")
// ---------------------------------------------------------------------------

/** Outright records only (not ties), so "sold it for more than every earlier sale" is true. */
const outrightRecords = CONDO_RECORDS.filter((r) => r.status === "record");

function firstByMax(list: CondoRecord[], score: (r: CondoRecord) => number): CondoRecord | undefined {
  return list.reduce<CondoRecord | undefined>((best, r) => (!best || score(r) > score(best) ? r : best), undefined);
}

/** Highest $psf among outright records (Newton 21 in the December 2026 data). */
export const HIGHEST_PSF_RECORD = firstByMax(outrightRecords, (r) => r.psf);

/** Most earlier sales beaten among outright records (Symphony Suites in the December 2026 data). */
export const MOST_BEATEN_RECORD = firstByMax(outrightRecords, (r) => r.comparablesBeforeSale);

/** The highest-priced project high, for the "Highest price in the project" card. */
export const PROJECT_HIGH: CondoProjectHigh | undefined = [...(CONDO_RECORD_DATA.projectHighs ?? [])].sort(
  (a, b) => b.price - a.price,
)[0];

/** "all 41 earlier 786 sqft sales", for the "Most sales beaten" card. */
export function earlierSalesPhrase(record: CondoRecord): string {
  return earlierPhrase(record, true);
}

// ---------------------------------------------------------------------------
// FAQ (visible text and FAQPage structured data use these exact strings)
// ---------------------------------------------------------------------------

/**
 * The three record questions in the approved copy. If a refresh drops one of these sales, the
 * outright record with the most earlier sales beaten takes its place.
 */
const FAQ_RECORD_IDS = ["symphony-suites-786", "signature-park-1055", "newton-21-1184"];

function faqRecords(): CondoRecord[] {
  const picked = FAQ_RECORD_IDS.map((id) => outrightRecords.find((r) => r.id === id));
  const spares = outrightRecords.filter((r) => !picked.includes(r));
  return picked
    .map((r) => r ?? spares.shift())
    .filter((r): r is CondoRecord => r !== undefined);
}

function recordFaq(record: CondoRecord): RecordFaq {
  const prev = need(record.priorBest, record, "priorBest");
  return {
    q: `What record did HomeUP set for a ${sqft(record)} unit at ${record.project}?`,
    a:
      `HomeUP sold one for ${formatMoney(record.price)} (${psfText(record.psf)}) in ${formatMonthLong(record.saleMonth)}. ` +
      `When it sold, that beat ${earlierPhrase(record, true)} at ${record.project} on URA's register since ` +
      `${formatMonthLong(record.comparablesSinceMonth)}; the previous best was ${formatMoney(prev.price)} in ${formatMonthLong(prev.month)}.`,
  };
}

function buildFaqs(): RecordFaq[] {
  const { total } = CONDO_RECORD_COUNTS;
  return [
    {
      q: "Can a fixed-fee agent sell a condo at a record price?",
      a: `Yes. In ${CONDO_SALES_YEAR}, ${total} condo units sold by HomeUP, a team of fixed-fee property agents, matched or beat the highest price on URA's transaction register for their exact unit size in their project at the time of sale.`,
    },
    ...faqRecords().map(recordFaq),
    {
      q: "How does HomeUP check that a sale is a record?",
      a: `Each sale is compared with every earlier transaction of the same unit size in the same project on URA's public Private Residential Property Transactions register, across new sale, sub sale and resale. URA's register covers the last ${REGISTER_MONTHS} months. A sale counts as a record only if no same-size transaction dated before it was priced higher. Sales after ours are not counted, so a record here means the highest price at the time we sold.`,
    },
  ];
}

export const CONDO_RECORD_FAQS: RecordFaq[] = buildFaqs();

// ---------------------------------------------------------------------------
// Structured data descriptions (one per record, for the ItemList)
// ---------------------------------------------------------------------------

export function condoItemName(r: CondoRecord): string {
  return `${r.project}, ${sqft(r)}: ${formatMoney(r.price)} (${psfText(r.psf)})`;
}

export function condoItemDescription(r: CondoRecord): string {
  const base = `Sold by HomeUP in ${formatMonth(r.saleMonth)}.`;
  const since = formatMonth(r.comparablesSinceMonth);
  if (r.status === "tie") {
    return `${base} Matched the highest price on URA's register for a ${sqft(r)} unit at ${r.project} when sold (since ${since}).`;
  }
  const prev = r.priorBest ? `; previous best ${formatMoney(r.priorBest.price)}` : "";
  return `${base} Highest price on URA's register for a ${sqft(r)} unit at ${r.project} when sold, beating ${earlierPhrase(r)} since ${since}${prev}.`;
}

// ---------------------------------------------------------------------------
// Page metadata and internal-link wording
// ---------------------------------------------------------------------------

export const CONDO_RECORD_META = {
  title: `Condo Record Prices ${CONDO_SALES_YEAR} | HomeUP`,
  description: `${CONDO_RECORD_COUNTS.total} condo units sold by HomeUP in ${CONDO_SALES_YEAR} matched or beat the highest price on URA's register for their exact size in their project when sold. Updated ${CONDO_ASOF_DISPLAY}.`,
};

/** "See the 25 condo record prices we set in 2026" */
export const CONDO_RECORDS_LINK_TEXT = `See the ${CONDO_RECORD_COUNTS.total} condo record prices we set in ${CONDO_SALES_YEAR}`;
