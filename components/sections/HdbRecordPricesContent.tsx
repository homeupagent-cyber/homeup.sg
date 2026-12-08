import type { ReactNode } from "react";
import { BadgeCheck } from "lucide-react";
import { HdbRecordFilters } from "@/components/sections/HdbRecordFilters";
import {
  ASOF_DISPLAY,
  HDB_DATA_START_YEAR,
  HDB_RECORD_CARDS,
  HDB_RECORD_COUNTS,
  HDB_RECORD_DATA,
  HDB_RECORD_FAQS,
  HDB_RECORDS,
  LONGEST_STANDING_RECORD,
  PRICIEST_RECORD,
  SALES_YEAR,
  captionType,
  formatMoney,
  formatMonth,
  formatMonthLong,
  numberInWords,
  tableStatus,
  type HdbRecordCard,
} from "@/lib/data/hdb-record-prices";

/**
 * Server component by design. Every record card, the summary table and every FAQ answer must be
 * in the server-rendered HTML (many AI crawlers do not run JavaScript). The only client piece is
 * HdbRecordFilters, which shows or hides cards that are already here.
 */

const SECTION = "section-padding border-t border-neutral-200";
const H2 = "section-title !mb-2 !text-left";
const INTRO = "max-w-3xl text-base leading-relaxed text-neutral-700";

const BADGE_TONE: Record<HdbRecordCard["badge"]["tone"], string> = {
  record: "bg-amber-50 text-amber-900 ring-amber-300",
  tie: "bg-primary-50 text-primary-800 ring-primary-200",
  past: "bg-neutral-100 text-neutral-700 ring-neutral-200",
};

function Stat({ value, label, sub }: { value: string | number; label: string; sub: ReactNode }) {
  return (
    <div className="bg-white p-5 sm:p-6">
      <p className="text-3xl font-extrabold leading-none tracking-tight text-amber-700">{value}</p>
      <p className="mt-2 text-sm font-semibold text-neutral-900">{label}</p>
      <p className="mt-0.5 text-sm text-neutral-600">{sub}</p>
    </div>
  );
}

function CompareBar({
  label,
  price,
  percent,
  tone,
}: {
  label: string;
  price: number;
  percent: number;
  tone: "ours" | "ours-past" | "prev";
}) {
  const fill =
    tone === "ours" ? "bg-amber-400" : tone === "ours-past" ? "bg-neutral-400" : "bg-neutral-300";
  return (
    <div className="flex items-center gap-3">
      <span className="w-[4.5rem] shrink-0 text-xs text-neutral-600 sm:w-20">{label}</span>
      <div className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-neutral-100" aria-hidden="true">
        <div className={`h-full rounded-full ${fill}`} style={{ width: `${percent}%` }} />
      </div>
      <span className="w-[5.5rem] shrink-0 text-right text-xs tabular-nums text-neutral-700">
        {formatMoney(price)}
      </span>
    </div>
  );
}

function RecordCardView({ card }: { card: HdbRecordCard }) {
  const { record, badge, comparison, comparisonPercent, caption, overtakenNote } = card;
  const past = card.filterGroup === "overtaken";
  const hideWhen =
    card.filterGroup === "standing"
      ? "group-data-[filter=overtaken]/records:hidden"
      : "group-data-[filter=standing]/records:hidden";

  return (
    <article
      data-status={card.filterGroup}
      className={`flex flex-col gap-4 rounded-2xl border p-5 sm:p-6 ${hideWhen} ${
        past ? "border-neutral-200 bg-neutral-50" : "border-neutral-200 bg-white"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg font-bold leading-snug text-neutral-900">{record.displayName}</h3>
          <p className="mt-0.5 text-sm text-neutral-600">
            {record.flatType} · {record.storeyRange} · HomeUP
          </p>
        </div>
        <span
          className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ring-1 ${BADGE_TONE[badge.tone]}`}
        >
          {badge.label}
        </span>
      </div>

      <div className="flex gap-6">
        <div>
          <p className={`text-xl font-bold leading-none tabular-nums ${past ? "text-neutral-800" : "text-neutral-900"}`}>
            {formatMoney(record.price)}
          </p>
          <p className="mt-1.5 text-xs uppercase tracking-wide text-neutral-600">Sold price</p>
        </div>
        <div>
          <p className="text-xl font-bold leading-none text-neutral-900">{formatMonth(record.otpMonth)}</p>
          <p className="mt-1.5 text-xs uppercase tracking-wide text-neutral-600">OTP</p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <CompareBar label="Our sale" price={record.price} percent={100} tone={past ? "ours-past" : "ours"} />
        <CompareBar label={comparison.label} price={comparison.price} percent={comparisonPercent} tone="prev" />
      </div>

      <p className="border-t border-neutral-200 pt-3 text-sm leading-relaxed text-neutral-700">
        <strong className="font-semibold text-neutral-900">{caption.lead}</strong>
        {caption.rest}
      </p>
      {overtakenNote && (
        <p className="-mt-1 border-t border-dashed border-neutral-300 pt-3 text-sm leading-relaxed text-neutral-600">
          {overtakenNote.before}
          <strong className="font-semibold text-neutral-800">{overtakenNote.difference}</strong>
          {overtakenNote.after}
        </p>
      )}
    </article>
  );
}

export function HdbRecordPricesContent() {
  const { total, standing, overtaken, ties } = HDB_RECORD_COUNTS;
  const asOfIso = HDB_RECORD_DATA.asOf;
  const hdbSource = HDB_RECORD_DATA.sources.hdb;

  return (
    <>
      {/* 1. Hero */}
      <section aria-labelledby="h-hero" className="bg-white pb-12 pt-10 sm:pb-16 sm:pt-14">
        <div className="container-page">
          <div className="mx-auto max-w-4xl">
            {/* Same plain uppercase label as the site's Eyebrow, with a tick for the verification claim. */}
            <p className="flex items-start gap-2 text-xs font-semibold uppercase leading-snug tracking-wider sm:text-sm">
              <BadgeCheck className="h-4 w-4 shrink-0 text-primary-700 sm:h-[1.125rem] sm:w-[1.125rem]" aria-hidden="true" />
              <span>
                <span className="text-primary-700">Verified against HDB&apos;s resale records on data.gov.sg</span>{" "}
                <span className="text-neutral-600">·</span>{" "}
                {/* The data date stays bold and dark: every "still standing" claim on the page is only true as of this date. */}
                <span className="font-bold text-neutral-900">
                  Updated <time dateTime={asOfIso}>{ASOF_DISPLAY}</time>
                </span>
              </span>
            </p>
            <h1
              id="h-hero"
              className="mt-6 max-w-[20ch] font-display text-[clamp(2rem,5.4vw,3.25rem)] font-extrabold leading-[1.08] tracking-tight text-neutral-900"
            >
              <span className="text-amber-700">{total}</span> of our {SALES_YEAR} HDB sales set the
              price record for their flat type in their block.
            </h1>
            <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-neutral-700 sm:text-lg">
              Each one matched or beat the highest price ever paid for that flat type in that block,
              checked against every resale HDB has published since {HDB_DATA_START_YEAR}.{" "}
              {numberInWords(standing)} of them still held the top spot as of{" "}
              <time dateTime={asOfIso}>{ASOF_DISPLAY}</time>.
            </p>
            <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-200 sm:grid-cols-3">
              <Stat value={total} label="Block record prices" sub="highest for the flat type when sold" />
              <Stat
                value={standing}
                label="Still the record"
                sub={<>no higher sale as of <time dateTime={asOfIso}>{ASOF_DISPLAY}</time></>}
              />
              <Stat value={HDB_DATA_START_YEAR} label="Checked back to" sub="HDB's full resale history" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. The record breakers */}
      <section aria-labelledby="h-records" className={`${SECTION} bg-neutral-50`}>
        <div className="container-page">
          <div className="mx-auto max-w-5xl">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2 id="h-records" className={H2}>
                The record breakers
              </h2>
              <p className="text-sm text-neutral-600">
                Still standing first, then by how many other resales each one beat
              </p>
            </div>
            <p className={`mb-6 mt-3 ${INTRO}`}>
              When HomeUP sold each of these, it matched or beat every resale price HDB had on record
              for that flat type in that block, going back as far as {HDB_DATA_START_YEAR}. The ones
              that have since been overtaken say by how much and when. Status is as of{" "}
              <time dateTime={asOfIso}>{ASOF_DISPLAY}</time>.
            </p>
            <HdbRecordFilters counts={{ all: total, standing, overtaken }}>
              {HDB_RECORD_CARDS.map((card) => (
                <RecordCardView key={card.record.id} card={card} />
              ))}
            </HdbRecordFilters>
          </div>
        </div>
      </section>

      {/* 3. Summary table */}
      <section aria-labelledby="h-table" className={`${SECTION} bg-white`}>
        <div className="container-page">
          <div className="mx-auto max-w-5xl">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2 id="h-table" className={H2}>
                All {total} records at a glance
              </h2>
              <p className="text-sm text-neutral-600">
                As of <time dateTime={asOfIso}>{ASOF_DISPLAY}</time>
              </p>
            </div>
            <p className={`mb-6 mt-3 ${INTRO}`}>
              Prices are as transacted. &quot;Previous best&quot; is the highest other resale of the
              same flat type in the same block on HDB&apos;s record.
            </p>
            <div
              role="region"
              aria-label="Records table, scrolls sideways on small screens"
              tabIndex={0}
              className="overflow-x-auto rounded-2xl border border-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
            >
              <table className="w-full min-w-[760px] border-collapse text-sm">
                <caption className="sr-only">
                  HDB block record prices set by HomeUP in {SALES_YEAR}
                </caption>
                <thead>
                  <tr className="bg-neutral-100 text-left text-xs uppercase tracking-wide text-neutral-700">
                    <th scope="col" className="px-3 py-2.5 font-semibold">Block and street</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Flat type</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Storey</th>
                    <th scope="col" className="px-3 py-2.5 text-right font-semibold">HomeUP sale</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">OTP</th>
                    <th scope="col" className="px-3 py-2.5 text-right font-semibold">Previous best</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">When</th>
                    <th scope="col" className="px-3 py-2.5 text-right font-semibold">Resales compared</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Since</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {HDB_RECORDS.map((r) => {
                    const prev = r.status === "overtaken" ? r.priorBest : r.nextBest;
                    return (
                      <tr key={r.id} className="border-t border-neutral-200 text-neutral-700">
                        <th scope="row" className="px-3 py-2.5 text-left font-semibold text-neutral-900">
                          {r.displayName}
                        </th>
                        <td className="px-3 py-2.5">{r.flatType}</td>
                        <td className="whitespace-nowrap px-3 py-2.5">{r.storeyRange}</td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-amber-800">
                          {formatMoney(r.price)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">{formatMonth(r.otpMonth)}</td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums">
                          {prev ? formatMoney(prev.price) : ""}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">{prev ? formatMonth(prev.month) : ""}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums">{r.comparablesTotal}</td>
                        <td className="px-3 py-2.5">{r.comparablesSinceYear}</td>
                        <td className="px-3 py-2.5">{tableStatus(r)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Also worth bragging about */}
      <section aria-labelledby="h-notable" className={`${SECTION} bg-neutral-50`}>
        <div className="container-page">
          <div className="mx-auto max-w-5xl">
            <h2 id="h-notable" className={`${H2} mb-6`}>
              Also worth bragging about
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-neutral-200 bg-white p-6">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-primary-700">
                  Million-dollar flats
                </h3>
                <p className="mt-2 text-3xl font-extrabold tracking-tight text-neutral-900">
                  {HDB_RECORD_DATA.millionDollarFlats2026}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-neutral-700">
                  HDB flats HomeUP sold at $1 million or more in {SALES_YEAR} (as of{" "}
                  <time dateTime={asOfIso}>{ASOF_DISPLAY}</time>)
                  {PRICIEST_RECORD && PRICIEST_RECORD.price >= 1_000_000 ? (
                    <>
                      , including a{" "}
                      <strong className="font-semibold text-neutral-900">
                        {formatMoney(PRICIEST_RECORD.price)}
                      </strong>{" "}
                      {PRICIEST_RECORD.flatType} at {PRICIEST_RECORD.displayName} that set its
                      block&apos;s record.
                    </>
                  ) : (
                    "."
                  )}
                </p>
              </div>
              {LONGEST_STANDING_RECORD && (
                <div className="rounded-2xl border border-neutral-200 bg-white p-6">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-primary-700">
                    Longest-standing record broken
                  </h3>
                  <p className="mt-2 text-3xl font-extrabold tracking-tight text-neutral-900">
                    {LONGEST_STANDING_RECORD.comparablesTotal} sales
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-700">
                    <strong className="font-semibold text-neutral-900">
                      {LONGEST_STANDING_RECORD.displayName}
                    </strong>
                    , {LONGEST_STANDING_RECORD.flatType}. HomeUP sold it for more than any of the{" "}
                    {LONGEST_STANDING_RECORD.comparablesTotal} other {captionType(LONGEST_STANDING_RECORD)}{" "}
                    flats resold in the block since {LONGEST_STANDING_RECORD.comparablesSinceYear}, as of{" "}
                    <time dateTime={asOfIso}>{ASOF_DISPLAY}</time>.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 5. FAQ: answers are plain text in the HTML, no accordions */}
      <section aria-labelledby="h-faq" className={`${SECTION} bg-white`}>
        <div className="container-page">
          <div className="mx-auto max-w-3xl">
            <h2 id="h-faq" className={H2}>
              Questions sellers ask
            </h2>
            <div className="mt-6 flex flex-col gap-3">
              {HDB_RECORD_FAQS.map((faq) => (
                <div key={faq.q} className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 sm:p-6">
                  <h3 className="text-base font-bold text-neutral-900">{faq.q}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-700">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Methodology */}
      <section aria-labelledby="h-method" className={`${SECTION} bg-neutral-50`}>
        <div className="container-page">
          <div className="mx-auto max-w-3xl rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
            <h2 id="h-method" className="text-xl font-bold text-neutral-900">
              How these records are verified
            </h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-neutral-700">
              <li>Source 1: HomeUP&apos;s own {SALES_YEAR} closings tracker, seller-side HDB sales only.</li>
              <li>
                Source 2:{" "}
                <a
                  href={hdbSource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800"
                >
                  HDB&apos;s resale flat prices on data.gov.sg
                </a>
                , all five published datasets, covering every HDB resale from January{" "}
                {HDB_DATA_START_YEAR} to {formatMonthLong(HDB_RECORD_DATA.dataThroughMonth)}.
              </li>
              <li>
                Each sale is compared with every other resale of the same flat type in the same block
                (same block number and street). HDB groups executive apartments and executive
                maisonettes together as &quot;Executive&quot;.
              </li>
              <li>
                A record means our resale price matched or beat every other resale of that flat type
                in that block that HDB had registered up to and including the month of our sale. Sales
                registered in the same month as ours are treated as earlier, so they count against us.
              </li>
              <li>
                &quot;Still standing&quot; means no resale since has gone higher, as of the date below.
                Where another sale was registered at exactly the same price, we call it a tie, not an
                outright record.
                {ties > 0 && ` That's the case for ${ties} of the ${standing} still standing.`}
              </li>
              <li>
                Dates: our dates are the month of the Option to Purchase. HDB dates resales by
                registration month (by approval month before March 2012), which is usually one to two
                months after the OTP.
              </li>
              <li>
                Only sales already published in HDB&apos;s data are included. Our most recent sales
                will be added once HDB registers them.
              </li>
              <li>
                Floor levels are shown as HDB&apos;s three-storey ranges, the same way HDB publishes
                them, not the exact unit.
              </li>
              <li>Prices are as transacted and are not adjusted for inflation.</li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
