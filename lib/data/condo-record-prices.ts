/**
 * Condo record prices: every number, count and sentence that depends on the data is worked
 * out here from `condo-record-prices.json`, so a refresh only means replacing that JSON file.
 * Nothing in the page or its components should type a count, price or date by hand.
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
  /** Records and ties: other sales of this size on URA's register. */
  comparablesTotal?: number;
  /** Records and ties: "YYYY-MM" of the earliest of those sales. */
  comparablesSinceMonth?: string;
  /** Overtaken records: earlier sales of this size that ours beat. */
  comparablesBeforeSale?: number;
  nextBest?: PricePoint;
  /** `note` is "two sales" when the tied price was paid twice that month. */
  tiedWith?: PricePoint & { note?: string };
  priorBest?: PricePoint;
  overtakenBy?: PricePoint & { psf: number };
}

export interface CondoRecordData {
  /** "YYYY-MM-DD" */
  asOf: string;
  registerWindow: string;
  sources: {
    ura: { name: string; url: string };
    internal: string;
  };
  records: CondoRecord[];
}

export const CONDO_RECORD_DATA = raw as CondoRecordData;
export const CONDO_RECORDS: CondoRecord[] = CONDO_RECORD_DATA.records;

export const CONDO_RECORD_PRICES_PATH = "/sell/condo-record-prices";

/** How many months URA's register covers, read from `registerWindow` ("the last 60 months"). */
export const REGISTER_MONTHS = Number(/(\d+)\s*months/.exec(CONDO_RECORD_DATA.registerWindow)?.[1] ?? 60);
/** 60 months → 5 */
export const REGISTER_YEARS = Math.round(REGISTER_MONTHS / 12);

// ---------------------------------------------------------------------------
// Counts and headline facts (all calculated from the records array)
// ---------------------------------------------------------------------------

export const CONDO_ASOF_DISPLAY = formatDay(CONDO_RECORD_DATA.asOf);

function countStatus(...statuses: RecordStatus[]): number {
  return CONDO_RECORDS.filter((r) => statuses.includes(r.status)).length;
}

export const CONDO_RECORD_COUNTS = {
  total: CONDO_RECORDS.length,
  standing: countStatus("record", "tie"),
  overtaken: countStatus("overtaken"),
  ties: countStatus("tie"),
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
 * "the only other 1,679 sqft sale" / "both other 1,184 sqft sales" / "all 43 other 786 sqft sales".
 * `noun` is "sale" or "unit".
 */
function othersPhrase(record: CondoRecord, noun: "sale" | "unit"): string {
  const n = record.comparablesTotal ?? 0;
  const size = sqft(record);
  if (n === 1) return `the only other ${size} ${noun}`;
  if (n === 2) return `both other ${size} ${noun}s`;
  return `all ${n} other ${size} ${noun}s`;
}

/** "the only earlier sale" / "both earlier sales" / "all 41 earlier sales" */
function earlierPhrase(n: number): string {
  if (n === 1) return "the only earlier sale";
  if (n === 2) return "both earlier sales";
  return `all ${n} earlier sales`;
}

/** "Feb 2025", or "two sales in Feb 2025" when the tied price was paid twice. */
function tiedWhen(tied: NonNullable<CondoRecord["tiedWith"]>, prefix: string): string {
  return tied.note ? `${prefix}${tied.note} in ${formatMonth(tied.month)}` : formatMonth(tied.month);
}

function need<T>(value: T | undefined, record: CondoRecord, field: string): T {
  if (value === undefined) throw new Error(`${record.id}: ${record.status} record needs ${field}`);
  return value;
}

/** The sale the bar compares ours with, and its label. */
function comparisonFor(record: CondoRecord): PricePoint & { label: string } {
  if (record.status === "overtaken") return { label: "Prior best", ...need(record.priorBest, record, "priorBest") };
  if (record.status === "tie") {
    const { price, month } = need(record.tiedWith, record, "tiedWith");
    return { label: "Also paid", price, month };
  }
  return { label: "Next best", ...need(record.nextBest, record, "nextBest") };
}

export function buildCondoCard(record: CondoRecord): RecordCardData {
  const comparison = comparisonFor(record);
  const cmpPrice = formatMoney(comparison.price);
  const cmpMonth = formatMonth(comparison.month);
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
    const n = need(record.comparablesTotal, record, "comparablesTotal");
    const since = formatMonth(need(record.comparablesSinceMonth, record, "comparablesSinceMonth"));
    return {
      ...shared,
      filterGroup: "standing",
      badge: { label: "Ties record", tone: "tie" },
      caption: {
        lead: "Ties the highest price",
        rest: ` on URA's record for a ${sqft(record)} unit here: the same ${cmpPrice} was also paid in ${tiedWhen(tied, "")}. Based on ${n} other ${sales(n)} of this size since ${since}, as of ${CONDO_ASOF_DISPLAY}.`,
      },
    };
  }

  if (record.status === "overtaken") {
    const by = need(record.overtakenBy, record, "overtakenBy");
    const n = need(record.comparablesBeforeSale, record, "comparablesBeforeSale");
    return {
      ...shared,
      filterGroup: "overtaken",
      badge: { label: "Record when sold", tone: "past" },
      caption: {
        lead: `Beat ${earlierPhrase(n)}`,
        rest: ` of this exact size on URA's record when HomeUP sold it. The prior best was ${cmpPrice} (${cmpMonth}).`,
      },
      footnote: {
        before: `Overtaken in ${formatMonth(by.month)} by a sale at ${formatMoney(by.price)} (${psfText(by.psf)}).`,
      },
    };
  }

  const n = need(record.comparablesTotal, record, "comparablesTotal");
  const since = formatMonth(need(record.comparablesSinceMonth, record, "comparablesSinceMonth"));
  return {
    ...shared,
    filterGroup: "standing",
    badge: { label: "Record", tone: "record" },
    caption: {
      lead: `Beats ${n} other ${sales(n)}`,
      rest: ` of this exact size on URA's record (since ${since}). The next best was ${cmpPrice} (${cmpMonth}).`,
    },
  };
}

/**
 * Cards in the JSON's order. The brief asks for still standing first (most sales compared
 * first), then overtaken (most earlier sales first); the JSON already comes in that order.
 */
export const CONDO_RECORD_CARDS: RecordCardData[] = CONDO_RECORDS.map(buildCondoCard);

// ---------------------------------------------------------------------------
// Summary table
// ---------------------------------------------------------------------------

export function condoPreviousBest(record: CondoRecord): { price: string; when: string } {
  if (record.status === "tie" && record.tiedWith) {
    return { price: formatMoney(record.tiedWith.price), when: tiedWhen(record.tiedWith, "") };
  }
  const prev = record.status === "overtaken" ? record.priorBest : record.nextBest;
  return prev ? { price: formatMoney(prev.price), when: formatMonth(prev.month) } : { price: "", when: "" };
}

export function condoSalesCompared(record: CondoRecord): number | undefined {
  return record.status === "overtaken" ? record.comparablesBeforeSale : record.comparablesTotal;
}

export function condoTableStatus(record: CondoRecord): string {
  if (record.status === "tie") return "Ties record";
  if (record.status === "overtaken" && record.overtakenBy) {
    return `Record when sold, overtaken ${formatMonth(record.overtakenBy.month)}`;
  }
  return "Record";
}

// ---------------------------------------------------------------------------
// Highlights ("Also worth bragging about")
// ---------------------------------------------------------------------------

/**
 * Picked from outright records only (still standing, not ties), so "sold it for more than all
 * the others" is always true.
 */
const outrightRecords = CONDO_RECORDS.filter((r) => r.status === "record");

function firstByMax(list: CondoRecord[], score: (r: CondoRecord) => number): CondoRecord | undefined {
  return list.reduce<CondoRecord | undefined>((best, r) => (!best || score(r) > score(best) ? r : best), undefined);
}

/** Highest $psf among records still standing outright (Newton 21 today). */
export const HIGHEST_PSF_RECORD = firstByMax(outrightRecords, (r) => r.psf);

/** Most other sales beaten among records still standing outright (Symphony Suites today). */
export const MOST_BEATEN_RECORD = firstByMax(outrightRecords, (r) => r.comparablesTotal ?? 0);

/** "all 43 other 786 sqft units", for the "Most sales beaten" card. */
export function othersUnitsPhrase(record: CondoRecord): string {
  return othersPhrase(record, "unit");
}

// ---------------------------------------------------------------------------
// FAQ (visible text and FAQPage structured data use these exact strings)
// ---------------------------------------------------------------------------

/**
 * The three record questions in the approved copy. If a refresh shows one is no longer an
 * outright record, the next outright record with the most sales compared takes its place, so
 * the page never claims a "highest price" that is no longer true.
 */
const FAQ_RECORD_IDS = ["symphony-suites-786", "signature-park-1055", "newton-21-1184"];

function faqRecords(): CondoRecord[] {
  const picked = FAQ_RECORD_IDS.map((id) => outrightRecords.find((r) => r.id === id));
  const spares = [...outrightRecords]
    .filter((r) => !picked.includes(r))
    .sort((a, b) => (b.comparablesTotal ?? 0) - (a.comparablesTotal ?? 0));
  return picked
    .map((r) => r ?? spares.shift())
    .filter((r): r is CondoRecord => r !== undefined);
}

function recordFaq(record: CondoRecord): RecordFaq {
  const since = record.comparablesSinceMonth ? formatMonthLong(record.comparablesSinceMonth) : "";
  const nextBest = record.nextBest
    ? `; the next best was ${formatMoney(record.nextBest.price)} in ${formatMonthLong(record.nextBest.month)}`
    : "";
  return {
    q: `What is the highest price paid for a ${sqft(record)} unit at ${record.project}?`,
    a:
      `${formatMoney(record.price)} (${psfText(record.psf)}), sold by HomeUP in ${formatMonthLong(record.saleMonth)}. ` +
      `It beats ${othersPhrase(record, "sale")} at ${record.project} on URA's record since ${since}${nextBest}, as of ${CONDO_ASOF_DISPLAY}.`,
  };
}

function buildFaqs(): RecordFaq[] {
  const { total, standing } = CONDO_RECORD_COUNTS;
  return [
    {
      q: "Can a fixed-fee agent sell a condo at a record price?",
      a: `Yes. In ${CONDO_SALES_YEAR}, ${total} condo units sold by HomeUP, a team of fixed-fee property agents, matched or beat the highest price on URA's transaction register for their exact unit size in their project at the time of sale. As of ${CONDO_ASOF_DISPLAY}, ${standing} of them still hold the record.`,
    },
    ...faqRecords().map(recordFaq),
    {
      q: "How does HomeUP check that a sale is a record?",
      a: `Each sale is compared with every transaction of the same unit size in the same project on URA's public Private Residential Property Transactions register, across new sale, sub sale and resale. URA's register covers the last ${REGISTER_MONTHS} months. A sale counts as a record only if no same-size transaction dated before it was priced higher.`,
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
  if (r.status === "tie") {
    return `${base} Ties the highest price on URA's record for a ${sqft(r)} unit at ${r.project}.`;
  }
  if (r.status === "overtaken") {
    const by = r.overtakenBy ? ` overtaken ${formatMonth(r.overtakenBy.month)}.` : "";
    return `${base} Record for its size when sold;${by}`;
  }
  const since = r.comparablesSinceMonth ? ` since ${formatMonth(r.comparablesSinceMonth)}` : "";
  const prev = r.nextBest ? `; previous best ${formatMoney(r.nextBest.price)}` : "";
  return `${base} Highest price on URA's record for a ${sqft(r)} unit at ${r.project}${since}${prev}.`;
}

// ---------------------------------------------------------------------------
// Page metadata and internal-link wording
// ---------------------------------------------------------------------------

export const CONDO_RECORD_META = {
  title: `Condo Record Prices ${CONDO_SALES_YEAR} | HomeUP`,
  description: `${CONDO_RECORD_COUNTS.total} condo units sold by HomeUP in ${CONDO_SALES_YEAR} matched or beat the highest price on URA's register for their exact size in their project. Updated ${CONDO_ASOF_DISPLAY}.`,
};

/** "See the 26 condo record prices we set in 2026" */
export const CONDO_RECORDS_LINK_TEXT = `See the ${CONDO_RECORD_COUNTS.total} condo record prices we set in ${CONDO_SALES_YEAR}`;
