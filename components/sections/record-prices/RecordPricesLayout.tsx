import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck } from "lucide-react";
import { RecordCard } from "@/components/sections/record-prices/RecordCard";
import { RecordFilters } from "@/components/sections/record-prices/RecordFilters";
import type { RecordCardData, RecordFaq } from "@/lib/data/record-prices-shared";

/**
 * Building blocks shared by the HDB and condo record-price pages, so the two look the same.
 * All server components: every card, table row and FAQ answer is in the server-rendered HTML.
 */

const H2 = "section-title !mb-2 !text-left";
const INTRO = "max-w-3xl text-base leading-relaxed text-neutral-700";

// ---------------------------------------------------------------------------
// Hero
// ---------------------------------------------------------------------------

export interface HeroStat {
  value: ReactNode;
  label: string;
  sub: ReactNode;
}

function Stat({ value, label, sub }: HeroStat) {
  return (
    <div className="bg-white p-5 sm:p-6">
      <p className="text-3xl font-extrabold leading-none tracking-tight text-amber-700">{value}</p>
      <p className="mt-2 text-sm font-semibold text-neutral-900">{label}</p>
      <p className="mt-0.5 text-sm text-neutral-600">{sub}</p>
    </div>
  );
}

export function RecordPricesHero({
  verifiedAgainst,
  updated,
  title,
  sub,
  stats,
  crossLink,
}: {
  /** "Verified against ...": the source the records were checked against. */
  verifiedAgainst: ReactNode;
  /** The as-of date, usually a <time> element. */
  updated: ReactNode;
  title: ReactNode;
  sub: ReactNode;
  stats: HeroStat[];
  /** Link to the sister record page, shown at the top. */
  crossLink: { href: string; label: string };
}) {
  return (
    <section aria-labelledby="h-hero" className="bg-white pb-12 pt-10 sm:pb-16 sm:pt-14">
      <div className="container-page">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            {/* Same plain uppercase label as the site's Eyebrow, with a tick for the verification claim. */}
            <p className="flex items-start gap-2 text-xs font-semibold uppercase leading-snug tracking-wider sm:text-sm">
              <BadgeCheck className="h-4 w-4 shrink-0 text-primary-700 sm:h-[1.125rem] sm:w-[1.125rem]" aria-hidden="true" />
              <span>
                <span className="text-primary-700">{verifiedAgainst}</span>{" "}
                <span className="text-neutral-600">·</span>{" "}
                {/* The data date stays bold and dark: every "still standing" claim on the page is only true as of this date. */}
                <span className="font-bold text-neutral-900">Updated {updated}</span>
              </span>
            </p>
            <Link
              href={crossLink.href}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 transition hover:text-primary-800"
            >
              {crossLink.label}
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
          <h1
            id="h-hero"
            className="mt-6 max-w-[20ch] font-display text-[clamp(2rem,5.4vw,3.25rem)] font-extrabold leading-[1.08] tracking-tight text-neutral-900"
          >
            {title}
          </h1>
          <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-neutral-700 sm:text-lg">{sub}</p>
          <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-200 sm:grid-cols-3">
            {stats.map((stat) => (
              <Stat key={stat.label} {...stat} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Section wrapper
// ---------------------------------------------------------------------------

export function RecordSection({
  id,
  title,
  aside,
  intro,
  tone,
  narrow = false,
  children,
}: {
  id: string;
  title: ReactNode;
  /** Small note on the right of the heading. */
  aside?: ReactNode;
  intro?: ReactNode;
  tone: "white" | "muted";
  /** Narrow column (FAQ) instead of the wide one (cards and table). */
  narrow?: boolean;
  children: ReactNode;
}) {
  const heading = (
    <h2 id={id} className={H2}>
      {title}
    </h2>
  );
  return (
    <section
      aria-labelledby={id}
      className={`section-padding border-t border-neutral-200 ${tone === "muted" ? "bg-neutral-50" : "bg-white"}`}
    >
      <div className="container-page">
        <div className={`mx-auto ${narrow ? "max-w-3xl" : "max-w-5xl"}`}>
          {aside ? (
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              {heading}
              <p className="text-sm text-neutral-600">{aside}</p>
            </div>
          ) : (
            heading
          )}
          {intro && <p className={`mb-6 mt-3 ${INTRO}`}>{intro}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Record cards with filter buttons
// ---------------------------------------------------------------------------

export function RecordCardGrid({
  cards,
  counts,
}: {
  cards: RecordCardData[];
  counts: { all: number; standing: number; overtaken: number };
}) {
  return (
    <RecordFilters counts={counts}>
      {cards.map((card) => (
        <RecordCard key={card.id} card={card} />
      ))}
    </RecordFilters>
  );
}

// ---------------------------------------------------------------------------
// Summary table
// ---------------------------------------------------------------------------

export interface TableColumn {
  label: string;
  numeric?: boolean;
}

export const TD = "px-3 py-2.5";
export const TD_NUM = "whitespace-nowrap px-3 py-2.5 text-right tabular-nums";
export const TD_OURS = "whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-amber-800";
export const TH_ROW = "px-3 py-2.5 text-left font-semibold text-neutral-900";
export const TR = "border-t border-neutral-200 text-neutral-700";

/** A real <table> that scrolls sideways inside its own box on small screens. */
export function RecordTable({
  caption,
  columns,
  minWidth,
  children,
}: {
  caption: string;
  columns: TableColumn[];
  /** Tailwind min-width class, e.g. "min-w-[760px]" */
  minWidth: string;
  children: ReactNode;
}) {
  return (
    <div
      role="region"
      aria-label="Records table, scrolls sideways on small screens"
      tabIndex={0}
      className="overflow-x-auto rounded-2xl border border-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
    >
      <table className={`w-full ${minWidth} border-collapse text-sm`}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-neutral-100 text-left text-xs uppercase tracking-wide text-neutral-700">
            {columns.map((col) => (
              <th
                key={col.label}
                scope="col"
                className={col.numeric ? "px-3 py-2.5 text-right font-semibold" : "px-3 py-2.5 font-semibold"}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

// ---------------------------------------------------------------------------
// "Also worth bragging about"
// ---------------------------------------------------------------------------

export function HighlightCard({
  kicker,
  value,
  children,
}: {
  kicker: string;
  value: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-primary-700">{kicker}</h3>
      <p className="mt-2 text-3xl font-extrabold tracking-tight text-neutral-900">{value}</p>
      <p className="mt-2 text-sm leading-relaxed text-neutral-700">{children}</p>
    </div>
  );
}

export function HighlightGrid({ children }: { children: ReactNode }) {
  return <div className="mt-6 grid gap-4 md:grid-cols-2">{children}</div>;
}

// ---------------------------------------------------------------------------
// FAQ: answers are plain text in the HTML, no accordions
// ---------------------------------------------------------------------------

export function RecordFaqList({ faqs }: { faqs: RecordFaq[] }) {
  return (
    <div className="mt-6 flex flex-col gap-3">
      {faqs.map((faq) => (
        <div key={faq.q} className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 sm:p-6">
          <h3 className="text-base font-bold text-neutral-900">{faq.q}</h3>
          <p className="mt-2 text-sm leading-relaxed text-neutral-700">{faq.a}</p>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Methodology
// ---------------------------------------------------------------------------

export function RecordMethodology({ children }: { children: ReactNode }) {
  return (
    <section aria-labelledby="h-method" className="section-padding border-t border-neutral-200 bg-neutral-50">
      <div className="container-page">
        <div className="mx-auto max-w-3xl rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
          <h2 id="h-method" className="text-xl font-bold text-neutral-900">
            How these records are verified
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-neutral-700">{children}</ul>
        </div>
      </div>
    </section>
  );
}

export const METHOD_LINK =
  "font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800";
