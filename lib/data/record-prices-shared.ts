/**
 * Shared pieces for the two record-price pages (/sell/hdb-record-prices and
 * /sell/condo-record-prices): number and date formatting, plus the shape of a record card
 * that the shared components in components/sections/record-prices/ render.
 *
 * Each page's data module (hdb-record-prices.ts, condo-record-prices.ts) turns its own JSON
 * into these shapes, so both pages look and behave the same.
 */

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

/** 1055 → "1,055" */
export function formatNumber(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}

/** "2026-10" → [2026, 10] */
export function splitMonth(yyyyMm: string): [number, number] {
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
// Card shape rendered by components/sections/record-prices/RecordCard.tsx
// ---------------------------------------------------------------------------

/**
 * Where a sale stood when HomeUP sold it: "record" beat every earlier comparable sale, "tie"
 * matched the highest one. The pages never say whether a record still stands today: later
 * sales keep coming, and a static page cannot keep up with them.
 */
export type RecordStatus = "record" | "tie";

export interface PricePoint {
  price: number;
  /** "YYYY-MM" */
  month: string;
}

export interface RecordCardFigure {
  value: string;
  label: string;
  /** Set for dates, so the figure is wrapped in <time dateTime="..."> */
  dateTime?: string;
}

export interface RecordCardData {
  id: string;
  title: string;
  subtitle: string;
  badge: { label: string; tone: RecordStatus };
  /** Our sale price, for the "Our sale" bar. */
  price: number;
  /** Figures under the header: the first is the sold price. */
  figures: RecordCardFigure[];
  comparison: PricePoint & { label: string };
  /** Comparison price as a percentage of our price, for the bar width. */
  comparisonPercent: number;
  caption: { lead: string; rest: string };
}

/** Comparison price ÷ our price, as a whole percentage (never over 100). */
export function barPercent(comparisonPrice: number, ourPrice: number): number {
  return Math.min(100, Math.round((comparisonPrice / ourPrice) * 100));
}

export interface RecordFaq {
  q: string;
  a: string;
}
