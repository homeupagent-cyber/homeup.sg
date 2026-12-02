/**
 * HDB block record prices: every number, count and sentence that depends on the data is
 * worked out here from `hdb-record-prices.json`, so a monthly refresh only means replacing
 * that JSON file. Nothing in the page or its components should type a count, price or date
 * by hand.
 *
 * Import this module from server components only. Client components should receive what
 * they need as props, so the full JSON is not shipped to the browser.
 */
import raw from "./hdb-record-prices.json";
import {
  barPercent,
  formatDay,
  formatMoney,
  formatMonth,
  formatMonthLong,
  splitMonth,
  type PricePoint,
  type RecordCardData,
  type RecordFaq,
  type RecordStatus,
} from "./record-prices-shared";

export { formatDay, formatMoney, formatMonth, formatMonthLong, numberInWords } from "./record-prices-shared";

export type HdbRecordStatus = RecordStatus;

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
  comparablesTotal: number;
  comparablesBeforeSale: number;
  comparablesSinceYear: number;
  nextBest?: PricePoint;
  priorBest?: PricePoint;
  overtakenBy?: PricePoint;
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
export const HDB_RECORDS: HdbRecord[] = HDB_RECORD_DATA.records;

export const HDB_RECORD_PRICES_PATH = "/sell/hdb-record-prices";

/** HDB's published resale data on data.gov.sg starts in January 1990. */
export const HDB_DATA_START_YEAR = 1990;

// ---------------------------------------------------------------------------
// Counts and headline facts (all calculated from the records array)
// ---------------------------------------------------------------------------

export const ASOF_DISPLAY = formatDay(HDB_RECORD_DATA.asOf);

function countStatus(...statuses: HdbRecordStatus[]): number {
  return HDB_RECORDS.filter((r) => statuses.includes(r.status)).length;
}

export const HDB_RECORD_COUNTS = {
  total: HDB_RECORDS.length,
  standing: countStatus("record", "tie"),
  overtaken: countStatus("overtaken"),
  ties: countStatus("tie"),
};

/** The year the sales were made, taken from the latest OTP month in the data. */
export const SALES_YEAR = Math.max(...HDB_RECORDS.map((r) => splitMonth(r.otpMonth)[0]));

export function isStanding(record: HdbRecord): boolean {
  return record.status === "record" || record.status === "tie";
}

// ---------------------------------------------------------------------------
// Wording helpers (see the brief's "Card wording rules")
// ---------------------------------------------------------------------------

/** "executive" for any HDB EXECUTIVE flat, otherwise the lowercase flat type ("4-room"). */
export function captionType(record: HdbRecord): string {
  return record.hdbFlatType === "EXECUTIVE" ? "executive" : record.flatType.toLowerCase();
}

/** "the only other 4-room resale" / "both other 4-room resales" / "all 131 other 4-room resales" */
export function othersPhrase(record: HdbRecord): string {
  const ct = captionType(record);
  const n = record.comparablesTotal;
  if (n === 1) return `the only other ${ct} resale`;
  if (n === 2) return `both other ${ct} resales`;
  return `all ${n} other ${ct} resales`;
}

/** "all 166 earlier executive resales" (with the same 1 and 2 cases as othersPhrase). */
function earlierPhrase(record: HdbRecord): string {
  const ct = captionType(record);
  const n = record.comparablesBeforeSale;
  if (n === 1) return `the only earlier ${ct} resale`;
  if (n === 2) return `both earlier ${ct} resales`;
  return `all ${n} earlier ${ct} resales`;
}

export type HdbRecordComparison = PricePoint & { label: string };

function comparisonFor(record: HdbRecord): HdbRecordComparison {
  if (record.status === "overtaken") {
    if (!record.priorBest) throw new Error(`${record.id}: overtaken record needs priorBest`);
    return { label: "Prior best", ...record.priorBest };
  }
  if (!record.nextBest) throw new Error(`${record.id}: record needs nextBest`);
  return { label: record.status === "tie" ? "Also paid" : "Next best", ...record.nextBest };
}

export function buildCard(record: HdbRecord): RecordCardData {
  const ct = captionType(record);
  const comparison = comparisonFor(record);
  const cmpPrice = formatMoney(comparison.price);
  const cmpMonth = formatMonth(comparison.month);
  const shared = {
    id: record.id,
    title: record.displayName,
    subtitle: `${record.flatType} · ${record.storeyRange} · HomeUP`,
    price: record.price,
    figures: [
      { value: formatMoney(record.price), label: "Sold price" },
      { value: formatMonth(record.otpMonth), label: "OTP", dateTime: record.otpMonth },
    ],
    comparison,
    comparisonPercent: barPercent(comparison.price, record.price),
  };

  if (record.status === "tie") {
    return {
      ...shared,
      filterGroup: "standing",
      badge: { label: "Ties record", tone: "tie" },
      caption: {
        lead: `Ties the highest ${ct} price`,
        rest: ` in this block: the same ${cmpPrice} was also paid in ${cmpMonth}. Based on ${othersPhrase(record)} here since ${record.comparablesSinceYear}, as of ${ASOF_DISPLAY}.`,
      },
    };
  }

  if (record.status === "overtaken") {
    if (!record.overtakenBy) throw new Error(`${record.id}: overtaken record needs overtakenBy`);
    const lead = earlierPhrase(record);
    return {
      ...shared,
      filterGroup: "overtaken",
      badge: { label: "Record at OTP", tone: "past" },
      caption: {
        lead: `Beat ${lead}`,
        rest: ` in this block when HomeUP sold it. The prior best was ${cmpPrice} (${cmpMonth}).`,
      },
      footnote: {
        before: `Overtaken in ${formatMonth(record.overtakenBy.month)} by a sale at ${formatMoney(record.overtakenBy.price)}, just `,
        strong: formatMoney(record.overtakenBy.price - record.price),
        after: " higher.",
      },
    };
  }

  return {
    ...shared,
    filterGroup: "standing",
    badge: { label: "Record", tone: "record" },
    caption: {
      lead: `Highest ${ct} price in this block`,
      rest: `, beating ${othersPhrase(record)} on HDB's record (since ${record.comparablesSinceYear}). The next best was ${cmpPrice} (${cmpMonth}).`,
    },
  };
}

/** Cards in the JSON's order (still standing first, then overtaken). */
export const HDB_RECORD_CARDS: RecordCardData[] = HDB_RECORDS.map(buildCard);

// ---------------------------------------------------------------------------
// Summary table
// ---------------------------------------------------------------------------

export function tableStatus(record: HdbRecord): string {
  if (record.status === "tie") return "Ties record";
  if (record.status === "overtaken" && record.overtakenBy) {
    return `Record at OTP, overtaken ${formatMonth(record.overtakenBy.month)}`;
  }
  return "Record";
}

// ---------------------------------------------------------------------------
// Highlights ("Also worth bragging about")
// ---------------------------------------------------------------------------

const outrightRecords = HDB_RECORDS.filter((r) => r.status === "record");

function firstByMax(list: HdbRecord[], score: (r: HdbRecord) => number): HdbRecord | undefined {
  return list.reduce<HdbRecord | undefined>((best, r) => (!best || score(r) > score(best) ? r : best), undefined);
}

/** Highest-priced record that still stands outright (1F Cantonment Road today). */
export const PRICIEST_RECORD = firstByMax(outrightRecords, (r) => r.price);

/**
 * Longest-standing record broken: the record with the most other resales in its block.
 * Only outright records are considered, so "sold it for more than any of the others" stays true.
 */
export const LONGEST_STANDING_RECORD = firstByMax(outrightRecords, (r) => r.comparablesTotal);

// ---------------------------------------------------------------------------
// FAQ (visible text and FAQPage structured data use these exact strings)
// ---------------------------------------------------------------------------

export type HdbFaq = RecordFaq;

function flatPhrase(record: HdbRecord): string {
  const type = record.flatType.toLowerCase();
  const noun = /maisonette|apartment/.test(type) ? type : `${type} flat`;
  return `${/^[aeiou]/.test(noun) ? "an" : "a"} ${noun}`;
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function recordFaq(record: HdbRecord, withNextBest: boolean): HdbFaq {
  const ct = captionType(record);
  const registered = record.registeredMonth
    ? `, registered with HDB in ${formatMonthLong(record.registeredMonth)}`
    : "";
  const nextBest =
    withNextBest && record.nextBest
      ? `; the next best was ${formatMoney(record.nextBest.price)} in ${formatMonthLong(record.nextBest.month)}`
      : "";
  return {
    q: `What is the highest ${ct} resale price at ${record.displayName}?`,
    a:
      `${formatMoney(record.price)}, for ${flatPhrase(record)} on ${lowerFirst(record.storeyRange)}, ` +
      `sold by HomeUP (OTP ${formatMonthLong(record.otpMonth)}${registered}). ` +
      `It beat ${othersPhrase(record)} in the block since ${record.comparablesSinceYear}${nextBest}, as of ${ASOF_DISPLAY}.`,
  };
}

function buildFaqs(): HdbFaq[] {
  const { total, standing } = HDB_RECORD_COUNTS;
  const faqs: HdbFaq[] = [
    {
      q: "Can a fixed-fee agent sell an HDB flat at a record price?",
      a: `Yes. In ${SALES_YEAR}, ${total} HDB flats sold by HomeUP, a team of fixed-fee property agents, matched or beat the highest resale price ever recorded for their flat type in their block at the time of sale, checked against HDB's resale data back to ${HDB_DATA_START_YEAR}. As of ${ASOF_DISPLAY}, ${standing} of them still hold the record.`,
    },
  ];

  // Record questions are picked by rule, so a refresh never leaves an untrue "highest price" question:
  // the priciest outright record, then the two outright records that beat the most other resales.
  if (PRICIEST_RECORD) faqs.push(recordFaq(PRICIEST_RECORD, false));
  outrightRecords
    .filter((r) => r !== PRICIEST_RECORD)
    .sort((a, b) => b.comparablesTotal - a.comparablesTotal)
    .slice(0, 2)
    .forEach((r) => faqs.push(recordFaq(r, true)));

  faqs.push({
    q: "How does HomeUP check that a sale is a block record?",
    a: `Each sale is compared with every resale of the same flat type in the same block that HDB has published on data.gov.sg, from January ${HDB_DATA_START_YEAR} onwards. A sale counts as a record only if no resale registered up to and including the same month was priced higher. Sales registered in the same month count against us.`,
  });
  return faqs;
}

export const HDB_RECORD_FAQS: HdbFaq[] = buildFaqs();

// ---------------------------------------------------------------------------
// Page metadata and internal-link wording
// ---------------------------------------------------------------------------

export const HDB_RECORD_META = {
  title: `HDB Record Resale Prices ${SALES_YEAR} | HomeUP`,
  description: `${HDB_RECORD_COUNTS.total} HDB flats sold by HomeUP in ${SALES_YEAR} matched or beat the highest resale price for their flat type in their block, checked against HDB resale data back to ${HDB_DATA_START_YEAR}. Updated ${ASOF_DISPLAY}.`,
};

/** "See the 26 HDB block record prices we set in 2026" */
export const HDB_RECORDS_LINK_TEXT = `See the ${HDB_RECORD_COUNTS.total} HDB block record prices we set in ${SALES_YEAR}`;
