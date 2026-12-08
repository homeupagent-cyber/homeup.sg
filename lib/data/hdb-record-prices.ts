/**
 * HDB block record prices: every number, count and sentence that depends on the data is
 * worked out here from `hdb-record-prices.json`, so a monthly refresh only means replacing
 * that JSON file. Nothing in the page or its components should type a count, price or date
 * by hand.
 *
 * Every figure describes the sale as it stood WHEN HomeUP SOLD IT: how many earlier resales of
 * that flat type in the block it beat, and the best price before it. None of that changes
 * later, so the page never goes stale between refreshes. The page deliberately does not say
 * whether a record still stands today.
 *
 * Import this module from server components only. Client components should receive what
 * they need as props, so the full JSON is not shipped to the browser.
 */
import raw from "./hdb-record-prices.json";

/**
 * Where a sale stood when HomeUP sold it: "record" beat every earlier resale, "tie" matched the
 * highest one. The page never says whether a record still stands today.
 */
export type HdbRecordStatus = "record" | "tie";

interface PricePoint {
  price: number;
  /** "YYYY-MM" */
  month: string;
}

export interface HdbRecord {
  id: string;
  block: string;
  street: string;
  displayName: string;
  flatType: string;
  hdbFlatType: string;
  storeyRange: string;
  price: number;
  /** "YYYY-MM" */
  otpMonth: string;
  /** Optional "YYYY-MM": the month HDB registered the resale, when known. */
  registeredMonth?: string;
  status: HdbRecordStatus;
  /**
   * Resales of this flat type in this block that HDB registered up to and including the month
   * ours was registered (ours excluded). Same-month sales count against us.
   */
  comparablesBeforeSale: number;
  /** Year of the earliest of those resales. */
  comparablesSinceYear: number;
  /** The highest of those resales. For a tie, the earlier sale at the same price. */
  priorBest: PricePoint;
}

export interface HdbRecordData {
  /** "YYYY-MM-DD" */
  asOf: string;
  /** "YYYY-MM" */
  dataThroughMonth: string;
  sources: {
    hdb: { name: string; url: string };
    internal: string;
  };
  millionDollarFlats2026: number;
  records: HdbRecord[];
}

export const HDB_RECORD_DATA = raw as HdbRecordData;

/** Most earlier resales beaten first; the JSON's order breaks ties. */
export const HDB_RECORDS: HdbRecord[] = [...HDB_RECORD_DATA.records].sort(
  (a, b) => b.comparablesBeforeSale - a.comparablesBeforeSale,
);

export const HDB_RECORD_PRICES_PATH = "/sell/hdb-record-prices";

/** HDB's published resale data on data.gov.sg starts in January 1990. */
export const HDB_DATA_START_YEAR = 1990;

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** 1555000 → "$1,555,000" */
export function formatMoney(value: number): string {
  return `$${Math.round(value).toLocaleString("en-US")}`;
}

function splitMonth(yyyyMm: string): [number, number] {
  const [y, m] = yyyyMm.split("-").map(Number);
  return [y, m];
}

/** "2026-10" → "Oct 2026" */
export function formatMonth(yyyyMm: string): string {
  const [y, m] = splitMonth(yyyyMm);
  return `${MONTHS_SHORT[m - 1]} ${y}`;
}

/** "2026-10" → "October 2026" */
export function formatMonthLong(yyyyMm: string): string {
  const [y, m] = splitMonth(yyyyMm);
  return `${MONTHS_LONG[m - 1]} ${y}`;
}

/** "2026-12-02" → "2 Dec 2026" */
export function formatDay(yyyyMmDd: string): string {
  const [y, m, d] = yyyyMmDd.split("-").map(Number);
  return `${d} ${MONTHS_SHORT[m - 1]} ${y}`;
}

const ONES = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

/** 24 → "Twenty-four" (falls back to digits from 100 up). */
export function numberInWords(n: number): string {
  let words: string;
  if (n < 20) words = ONES[n];
  else if (n < 100) words = TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : "");
  else return String(n);
  return words.charAt(0).toUpperCase() + words.slice(1);
}

// ---------------------------------------------------------------------------
// Counts and headline facts (all calculated from the records array)
// ---------------------------------------------------------------------------

export const ASOF_DISPLAY = formatDay(HDB_RECORD_DATA.asOf);

export const HDB_RECORD_COUNTS = {
  total: HDB_RECORDS.length,
  ties: HDB_RECORDS.filter((r) => r.status === "tie").length,
  /** Earlier resales compared, added up across every record. */
  earlierResales: HDB_RECORDS.reduce((sum, r) => sum + r.comparablesBeforeSale, 0),
};

/** The year the sales were made, taken from the latest OTP month in the data. */
export const SALES_YEAR = Math.max(...HDB_RECORDS.map((r) => splitMonth(r.otpMonth)[0]));

// ---------------------------------------------------------------------------
// Wording helpers (see the brief's "Card wording rules")
// ---------------------------------------------------------------------------

/** "executive" for any HDB EXECUTIVE flat, otherwise the lowercase flat type ("4-room"). */
export function captionType(record: HdbRecord): string {
  return record.hdbFlatType === "EXECUTIVE" ? "executive" : record.flatType.toLowerCase();
}

/** "the only earlier 4-room resale" / "both earlier 4-room resales" / "all 166 earlier executive resales" */
export function earlierPhrase(record: HdbRecord): string {
  const ct = captionType(record);
  const n = record.comparablesBeforeSale;
  if (n === 1) return `the only earlier ${ct} resale`;
  if (n === 2) return `both earlier ${ct} resales`;
  return `all ${n} earlier ${ct} resales`;
}

export type HdbRecordComparison = PricePoint & { label: string };

export interface HdbRecordCard {
  record: HdbRecord;
  badge: { label: string; tone: HdbRecordStatus };
  comparison: HdbRecordComparison;
  /** Comparison price as a percentage of our price, for the bar width. */
  comparisonPercent: number;
  caption: { lead: string; rest: string };
}

function comparisonFor(record: HdbRecord): HdbRecordComparison {
  if (!record.priorBest) throw new Error(`${record.id}: record needs priorBest`);
  return { label: record.status === "tie" ? "Also paid" : "Previous best", ...record.priorBest };
}

export function buildCard(record: HdbRecord): HdbRecordCard {
  const ct = captionType(record);
  const comparison = comparisonFor(record);
  const comparisonPercent = Math.min(100, Math.round((comparison.price / record.price) * 100));
  const cmpPrice = formatMoney(comparison.price);
  const cmpMonth = formatMonth(comparison.month);

  if (record.status === "tie") {
    return {
      record,
      badge: { label: "Matched record", tone: "tie" },
      comparison,
      comparisonPercent,
      caption: {
        lead: `Matched the highest ${ct} price`,
        rest: ` in this block when HomeUP sold it: the same ${cmpPrice} was also paid in ${cmpMonth}. Based on ${earlierPhrase(record)} here since ${record.comparablesSinceYear}.`,
      },
    };
  }

  return {
    record,
    badge: { label: "Record when sold", tone: "record" },
    comparison,
    comparisonPercent,
    caption: {
      lead: `Beat ${earlierPhrase(record)}`,
      rest: ` in this block when HomeUP sold it (HDB's record since ${record.comparablesSinceYear}). The previous best was ${cmpPrice} (${cmpMonth}).`,
    },
  };
}

/** Cards in the same order as HDB_RECORDS (most earlier resales beaten first). */
export const HDB_RECORD_CARDS: HdbRecordCard[] = HDB_RECORDS.map(buildCard);

// ---------------------------------------------------------------------------
// Summary table
// ---------------------------------------------------------------------------

export function tableStatus(record: HdbRecord): string {
  return record.status === "tie" ? "Matched record" : "Record when sold";
}

// ---------------------------------------------------------------------------
// Highlights ("Also worth bragging about")
// ---------------------------------------------------------------------------

const outrightRecords = HDB_RECORDS.filter((r) => r.status === "record");

function firstByMax(list: HdbRecord[], score: (r: HdbRecord) => number): HdbRecord | undefined {
  return list.reduce<HdbRecord | undefined>((best, r) => (!best || score(r) > score(best) ? r : best), undefined);
}

/** Highest-priced outright record (1F Cantonment Road in the December 2026 data). */
export const PRICIEST_RECORD = firstByMax(outrightRecords, (r) => r.price);

/**
 * Longest-standing record broken: the outright record that beat the most earlier resales in its
 * block. Ties are left out, so "sold it for more than any of the earlier ones" is true.
 */
export const LONGEST_STANDING_RECORD = firstByMax(outrightRecords, (r) => r.comparablesBeforeSale);

// ---------------------------------------------------------------------------
// FAQ (visible text and FAQPage structured data use these exact strings)
// ---------------------------------------------------------------------------

export interface HdbFaq {
  q: string;
  a: string;
}

function flatPhrase(record: HdbRecord): string {
  const type = record.flatType.toLowerCase();
  const noun = /maisonette|apartment/.test(type) ? type : `${type} flat`;
  return `${/^[aeiou]/.test(noun) ? "an" : "a"} ${noun}`;
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function recordFaq(record: HdbRecord): HdbFaq {
  const registered = record.registeredMonth
    ? `, registered with HDB in ${formatMonthLong(record.registeredMonth)}`
    : "";
  return {
    q: `What record did HomeUP set for ${flatPhrase(record)} at ${record.displayName}?`,
    a:
      `HomeUP sold ${flatPhrase(record)} on ${lowerFirst(record.storeyRange)} there for ${formatMoney(record.price)} ` +
      `(OTP ${formatMonthLong(record.otpMonth)}${registered}). ` +
      `When it sold, that beat ${earlierPhrase(record)} in the block since ${record.comparablesSinceYear}; ` +
      `the previous best was ${formatMoney(record.priorBest.price)} in ${formatMonthLong(record.priorBest.month)}.`,
  };
}

function buildFaqs(): HdbFaq[] {
  const { total } = HDB_RECORD_COUNTS;
  const faqs: HdbFaq[] = [
    {
      q: "Can a fixed-fee agent sell an HDB flat at a record price?",
      a: `Yes. In ${SALES_YEAR}, ${total} HDB flats sold by HomeUP, a team of fixed-fee property agents, matched or beat the highest resale price ever recorded for their flat type in their block at the time of sale, checked against HDB's resale data back to ${HDB_DATA_START_YEAR}.`,
    },
  ];

  // Record questions are picked by rule: the priciest outright record, then the two outright
  // records that beat the most earlier resales.
  if (PRICIEST_RECORD) faqs.push(recordFaq(PRICIEST_RECORD));
  outrightRecords
    .filter((r) => r !== PRICIEST_RECORD)
    .sort((a, b) => b.comparablesBeforeSale - a.comparablesBeforeSale)
    .slice(0, 2)
    .forEach((r) => faqs.push(recordFaq(r)));

  faqs.push({
    q: "How does HomeUP check that a sale is a block record?",
    a: `Each sale is compared with every resale of the same flat type in the same block that HDB has published on data.gov.sg, from January ${HDB_DATA_START_YEAR} onwards. A sale counts as a record only if no resale registered up to and including the same month was priced higher. Sales registered in the same month count against us. Sales after ours are not counted, so a record here means the highest price at the time we sold.`,
  });
  return faqs;
}

export const HDB_RECORD_FAQS: HdbFaq[] = buildFaqs();

// ---------------------------------------------------------------------------
// Page metadata and internal-link wording
// ---------------------------------------------------------------------------

export const HDB_RECORD_META = {
  title: `HDB Record Resale Prices ${SALES_YEAR} | HomeUP`,
  description: `${HDB_RECORD_COUNTS.total} HDB flats sold by HomeUP in ${SALES_YEAR} matched or beat the highest resale price for their flat type in their block when sold, checked against HDB resale data back to ${HDB_DATA_START_YEAR}. Updated ${ASOF_DISPLAY}.`,
};

/** "See the 26 HDB block record prices we set in 2026" */
export const HDB_RECORDS_LINK_TEXT = `See the ${HDB_RECORD_COUNTS.total} HDB block record prices we set in ${SALES_YEAR}`;
