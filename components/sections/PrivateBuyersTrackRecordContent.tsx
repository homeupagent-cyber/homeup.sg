import { Home, Tag, TrendingUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import {
  DarkCta,
  Green,
  MINT_BORDER,
  PageSection,
  ProofStrip,
  SectionHead,
  TrackRecordFootnote,
  WhatsAppCta,
} from "@/components/sections/track-record/TrackRecordShared";
import { PRIVATE_VIEW as V, type StandoutRow } from "@/lib/data/track-record-private-buyers";
import { CEA_LICENSE } from "@/lib/seo/constants";

/**
 * Server component by design. Every figure, standout row, district tile, project chip and the
 * footnote must be in the server-rendered HTML (many AI crawlers do not run JavaScript).
 *
 * Copy follows docs/briefs/track-record-pages/reference/private-buyers.reference.html word for
 * word. Every count, ranking, tile and row comes from lib/data/track-record-private-buyers.ts.
 */

const MINT_PILL = "rounded-full bg-primary-50 px-3 py-1.5 text-[13px] font-bold text-primary-700";

interface Card {
  icon: LucideIcon;
  title: string;
  text: string;
}

const HOME_CARDS: Card[] = [
  {
    icon: Home,
    title: "The right home",
    text: "A shortlist built around schools, commute and family plans before the first viewing.",
  },
  {
    icon: Tag,
    title: "A fair price",
    text: "Every offer starts from recent transacted prices in the same project, with a clear walk-away number.",
  },
  {
    icon: TrendingUp,
    title: "A clear exit",
    text: "Lease, unit type and resale demand checked, so the home is easier to sell or rent out later.",
  },
];

function StandoutItem({ row }: { row: StandoutRow }) {
  return (
    <li className="grid grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-3 border-b border-neutral-200 py-[18px] sm:grid-cols-[40px_minmax(0,1fr)_auto] sm:gap-4">
      <span
        aria-hidden="true"
        className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-50 text-[13px] sm:h-10 sm:w-10 sm:text-[15px] font-extrabold text-primary-700"
      >
        {row.rank}
      </span>
      <div className="flex min-w-0 flex-col gap-1.5">
        <h3 className="m-0 font-display text-[17px] font-extrabold leading-snug tracking-tight text-neutral-900">
          {row.project}
        </h3>
        <p className="m-0 text-[13px] text-neutral-600">
          {row.segment} · {row.district} · bought {row.boughtLabel} for {row.priceLabel}
        </p>
        <div className="h-1.5 overflow-hidden rounded-full bg-neutral-200" aria-hidden="true">
          <div className="h-full rounded-full bg-primary-600" style={{ width: `${row.barPct}%` }} />
        </div>
      </div>
      <div className="text-right">
        <p className="m-0 font-display text-xl font-extrabold leading-tight tracking-tight text-primary-700 sm:text-[22px]">
          {row.growthLabel}
        </p>
        <p className="m-0 mt-0.5 text-xs text-neutral-600">est. now {row.nowLabel}*</p>
      </div>
    </li>
  );
}

export function PrivateBuyersTrackRecordContent() {
  return (
    <>
      {/* 1. Hero */}
      <section aria-labelledby="h-hero" className="pb-10 pt-12 sm:pt-16">
        <div className="container-page">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <div className="flex min-w-0 flex-col gap-[18px]">
              <Eyebrow className="!mb-0">Private property · Buyer represented</Eyebrow>
              <h1
                id="h-hero"
                className="m-0 font-display text-[clamp(2rem,5.6vw,2.875rem)] font-extrabold leading-[1.08] tracking-tight text-neutral-900"
              >
                {V.homes} private homes bought.
                <br />
                <Green>Every one on public record.</Green>
              </h1>
              <p className="m-0 max-w-[600px] text-[17px] leading-[1.65] text-neutral-700">
                Many were a family&apos;s first private home after an HDB flat. Tong Boon represented the buyer on all{" "}
                {V.homes}, each one listed on his CEA public register ({V.registerNo}) since {V.registerStart}.
              </p>
              <div className="flex flex-wrap items-center gap-3.5">
                <WhatsAppCta messageKey="trackRecordPrivateBuyers" />
                <span className="text-sm text-neutral-600">No commitment · Free 30-min planning session</span>
              </div>
              <p className="speakable-ranking m-0 max-w-[600px] text-sm leading-relaxed text-neutral-600">
                {V.quotableSentence}
              </p>
            </div>

            <div className="flex min-w-0 flex-col gap-3.5 rounded-[20px] border border-neutral-200 bg-white p-6 shadow-md sm:p-7">
              <div className="flex items-center gap-3.5">
                <p className="m-0 font-display text-[3.75rem] font-extrabold leading-none tracking-tight text-primary-600">
                  #1
                </p>
                <p className="m-0 text-lg font-bold leading-snug text-neutral-900">{V.mainClaim}</p>
              </div>
              <p className="m-0 text-[13px] leading-normal text-neutral-600">
                {V.mainDetail}. Source: CEA transaction records on data.gov.sg.
              </p>
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                <li className={MINT_PILL}>{V.homes} buys</li>
                <li className={MINT_PILL}>{V.valueDisplay}</li>
                <li className={MINT_PILL}>{V.districts} districts</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Dark proof strip */}
      <ProofStrip
        label="Private buyer track record in numbers"
        items={[
          { value: String(V.homes), label: "private purchases, each one on the CEA register" },
          { value: V.valueDisplay, label: "of homes secured for our buyers" },
          { value: String(V.districts), label: "districts, from Bukit Timah to Woodlands" },
        ]}
      />

      {/* 3. Standout purchases */}
      <PageSection labelledBy="h-standout" className="pb-16">
        <div className="flex flex-col gap-7">
          <SectionHead
            id="h-standout"
            eyebrow="Standout purchases"
            title={
              <>
                Chosen as homes. <Green>Growing in value too.</Green>
              </>
            }
            sub={V.standoutIntro}
          />
          <ol className="m-0 grid list-none gap-x-10 rounded-[20px] border border-neutral-200 bg-white px-4 py-2 sm:px-6 md:grid-cols-2">
            {V.standouts.map((row) => (
              <StandoutItem key={row.project} row={row} />
            ))}
          </ol>
        </div>
      </PageSection>

      {/* 4. Bought to live in */}
      <section
        aria-labelledby="h-live"
        className="section-padding border-y border-primary-100 bg-primary-50"
      >
        <div className="container-page flex flex-col gap-7">
          <SectionHead
            id="h-live"
            eyebrow="Bought to live in"
            title="Most of these are homes first."
            sub="Most of our buyers bought a home to live in, often their first private property after an HDB flat. So we judge each purchase the way they do: the right home, a fair price, and an easy exit if plans change. Growth is a welcome bonus."
          />
          <ul className="m-0 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {HOME_CARDS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex flex-col gap-2.5 rounded-2xl border border-primary-100 bg-white p-6">
                <Icon className="h-8 w-8 text-primary-600" aria-hidden="true" />
                <h3 className="m-0 font-display text-[19px] font-extrabold tracking-tight text-neutral-900">{title}</h3>
                <p className="m-0 text-sm leading-relaxed text-neutral-700">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Across Singapore */}
      <PageSection labelledBy="h-districts" className="pb-6 pt-14 sm:pt-16">
        <div className="flex flex-col gap-6">
          <SectionHead
            id="h-districts"
            eyebrow="Across Singapore"
            title={
              <>
                {V.districts} of {V.districtTileCount} districts. <Green>North, south, east and west.</Green>
              </>
            }
            sub="Green tiles are the postal districts where our buyers bought a private home, with the number of purchases in each."
          />
          <div className="flex max-w-[820px] flex-col gap-3.5 rounded-2xl border border-primary-100 bg-white px-5 py-[18px]">
            <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
              {[V.districtClaimAll, V.districtClaimYear].map((c, i) => (
                <li
                  key={c.bold}
                  className={`flex items-start gap-3.5 ${i > 0 ? "border-t border-neutral-100 pt-3.5" : ""}`}
                >
                  <span className="min-w-11 font-display text-[28px] font-extrabold leading-none tracking-tight text-primary-600">
                    #1
                  </span>
                  <p className="m-0 text-sm leading-[1.55] text-neutral-900">
                    <strong>{c.bold}</strong> {c.rest}
                  </p>
                </li>
              ))}
            </ul>
            <p className="m-0 text-xs text-neutral-600">
              Source: CEA salespersons&apos; transaction records on data.gov.sg.
            </p>
          </div>
          <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-[repeat(auto-fill,minmax(170px,1fr))]">
            {V.tiles.map((t) =>
              t.purchases > 0 ? (
                <li
                  key={t.code}
                  className={`flex flex-col gap-1.5 rounded-[14px] border ${MINT_BORDER} bg-primary-50 p-3.5`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-lg font-extrabold text-primary-700">{t.code}</span>
                    <span className="rounded-full bg-primary-700 px-2 py-0.5 text-xs font-bold text-white">
                      <span className="sr-only">Purchases: </span>
                      {t.purchases}
                    </span>
                  </div>
                  <span className="text-[13px] font-semibold leading-snug text-neutral-900">{t.name}</span>
                </li>
              ) : (
                <li
                  key={t.code}
                  className="flex flex-col gap-1.5 rounded-[14px] border border-dashed border-neutral-200 bg-neutral-50 p-3.5"
                >
                  <span className="font-display text-lg font-extrabold text-neutral-600">{t.code}</span>
                  <span className="text-[13px] leading-snug text-neutral-600">{t.name}</span>
                </li>
              ),
            )}
          </ul>
        </div>
      </PageSection>

      {/* 6. Every project, by name */}
      <PageSection labelledBy="h-projects" className="pb-16 pt-8">
        <div className="flex flex-col gap-5">
          <h2 id="h-projects" className="eyebrow !mb-0">
            Every project, by name
          </h2>
          <ul className="m-0 flex list-none flex-wrap gap-2.5 rounded-2xl bg-neutral-50 p-6">
            {V.projects.map((name) => (
              <li
                key={name}
                className="rounded-full border border-primary-100 bg-white px-3 py-1.5 text-[13px] font-semibold text-neutral-900"
              >
                {name}
              </li>
            ))}
          </ul>
        </div>
      </PageSection>

      {/* 7. Call to action and footnote */}
      <PageSection labelledBy="h-next" className="pb-16 sm:pb-[72px]">
        <h2 id="h-next" className="sr-only">
          Next step
        </h2>
        <div className="flex flex-col gap-6">
          <DarkCta
            pill="Upgrading from HDB?"
            title="Buy your first private home with the same process."
            sub="Talk to us before you start viewing."
            messageKey="trackRecordPrivateBuyers"
          />
          <TrackRecordFootnote>
            *Indicative only: how far the median $psm of similar-sized units in the same project has moved since the
            month of purchase, applied to the price paid, using URA caveat data to {V.footnote.uraMonth}. Not a
            valuation or a forecast; figures exclude stamp duty, legal fees and interest. Highlights are selected from{" "}
            {V.footnote.selectedFrom} buyer-side private purchases on the CEA public register ({V.registerPeriod}).{" "}
            {V.footnote.enoughSales} of them have enough recent sales to estimate a value today, and {V.footnote.up} of
            those are up. Past performance does not guarantee future results. Past results do not guarantee future
            prices. Yeo Tong Boon, CEA {V.registerNo}. C&amp;H Properties Pte Ltd, Licence {CEA_LICENSE}.
          </TrackRecordFootnote>
        </div>
      </PageSection>
    </>
  );
}
