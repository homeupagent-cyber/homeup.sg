import type { ReactNode } from "react";
import { Camera, Home, KeyRound, SquareCheckBig, Tag, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import {
  DarkCta,
  Green,
  MINT_BORDER,
  PILL_DARK,
  ProofStrip,
  SectionHead,
  TrackRecordFootnote,
  WhatsAppCta,
} from "@/components/sections/track-record/TrackRecordShared";
import { HDB_VIEW as V, formatCount, type DealRow } from "@/lib/data/track-record-hdb";
import { CEA_LICENSE } from "@/lib/seo/constants";

/**
 * Server component by design. Every figure, tile, record row and the footnote must be in the
 * server-rendered HTML (many AI crawlers do not run JavaScript).
 *
 * Copy follows docs/briefs/track-record-pages/reference/hdb.reference.html word for word.
 * Every count, ranking, tile and row comes from lib/data/track-record-hdb.ts.
 */

const TAG_SOLD = "rounded-full bg-primary-700 px-2 py-0.5 text-[11px] font-bold text-white";
const TAG_BOUGHT = `rounded-full border ${MINT_BORDER} bg-white px-2 py-0.5 text-[11px] font-bold text-primary-700`;

interface Point {
  icon: LucideIcon;
  title: string;
  text: string;
}

const SELLER_POINTS: Point[] = [
  {
    icon: Tag,
    title: "Priced from real sales",
    text: "Your asking price starts from recent resale prices for your block, flat type and floor.",
  },
  {
    icon: Camera,
    title: "Shown at its best",
    text: "Photos, video and listings prepared to stand out from the other flats for sale in your estate.",
  },
  {
    icon: Users,
    title: "Serious buyers only",
    text: "Enquiries screened for budget and eligibility before viewings, so your time goes to buyers who can proceed.",
  },
];

const BUYER_POINTS: Point[] = [
  {
    icon: KeyRound,
    title: "A fair price",
    text: "Every offer starts from recent sales of the same flat type nearby, so you know what a sensible cash-over-valuation looks like.",
  },
  {
    icon: SquareCheckBig,
    title: "Rules checked first",
    text: "Eligibility, grants, quotas and your loan limit confirmed before you set your heart on a flat.",
  },
  {
    icon: Home,
    title: "Room for the next step",
    text: "Remaining lease and resale demand weighed up, for families who may upgrade later.",
  },
];

function SidePanel({
  label,
  headline,
  pill,
  points,
}: {
  label: string;
  headline: string;
  pill: string;
  points: Point[];
}) {
  return (
    <div className="flex flex-col gap-5 rounded-[20px] border border-primary-100 bg-white p-6 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <p className="m-0 text-xs font-bold uppercase tracking-[0.14em] text-primary-700">{label}</p>
          <h3 className="m-0 font-display text-[2rem] font-extrabold leading-[1.1] tracking-tight text-neutral-900 sm:text-[2.5rem]">
            {headline}
          </h3>
        </div>
        <p className={`m-0 rounded-full border ${MINT_BORDER} bg-primary-50 px-3 py-1.5 text-[13px] font-bold text-primary-700`}>
          {pill}
        </p>
      </div>
      <ul className="m-0 flex list-none flex-col gap-5 p-0">
        {points.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-start gap-3.5">
            <Icon className="mt-0.5 h-6 w-6 shrink-0 text-primary-600" aria-hidden="true" />
            <div className="flex flex-col gap-0.5">
              <p className="m-0 text-base font-bold text-neutral-900">{title}</p>
              <p className="m-0 text-sm leading-relaxed text-neutral-700">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DealList({ rows }: { rows: DealRow[] }) {
  return (
    <ul className="m-0 flex list-none flex-col p-0">
      {rows.map((row, i) => (
        <li
          key={`${row.iso}-${row.town}-${i}`}
          className="grid grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-2.5 border-t border-neutral-100 py-2 text-sm"
        >
          <time dateTime={row.iso} className="text-neutral-600">
            {row.display}
          </time>
          <span className="font-semibold text-neutral-900">{row.town}</span>
          <span className={row.represented === "seller" ? TAG_SOLD : TAG_BOUGHT}>
            {row.represented === "seller" ? "Sold" : "Bought"}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Section({
  labelledBy,
  className = "",
  children,
}: {
  labelledBy: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={labelledBy} className={className}>
      <div className="container-page">{children}</div>
    </section>
  );
}

export function HdbTrackRecordContent() {
  return (
    <>
      {/* 1. Hero */}
      <section aria-labelledby="h-hero" className="pb-10 pt-12 sm:pt-16">
        <div className="container-page">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <div className="flex min-w-0 flex-col gap-[18px]">
              <Eyebrow className="!mb-0">HDB resale · Sellers and buyers</Eyebrow>
              <h1
                id="h-hero"
                className="m-0 font-display text-[clamp(2rem,5.6vw,3rem)] font-extrabold leading-[1.06] tracking-tight text-neutral-900"
              >
                {V.deals} HDB deals since {V.registerStartYear}.
                <br />
                <Green>Every one on public record.</Green>
              </h1>
              <p className="m-0 max-w-[600px] text-[17px] leading-[1.65] text-neutral-700">
                {V.sold} flats sold and {V.bought} bought across {V.towns} towns, {V.registerPeriod}. Each deal is
                listed on Tong Boon&apos;s CEA public register ({V.registerNo}), so you can check every one
                yourself.
              </p>
              <div className="flex flex-wrap items-center gap-3.5">
                <WhatsAppCta messageKey="trackRecordHdb" />
                <span className="text-sm text-neutral-600">Free price check · No commitment</span>
              </div>
              <p className="speakable-ranking m-0 max-w-[600px] text-sm leading-relaxed text-neutral-600">
                {V.quotableSentence}
              </p>
            </div>

            <div className="flex min-w-0 flex-col gap-3.5 rounded-[20px] border border-neutral-200 bg-white p-6 shadow-md sm:p-7">
              <p className="m-0 font-display text-[3.25rem] font-extrabold leading-none tracking-tight text-primary-600">
                Top {V.allHdbResale.topPct}
              </p>
              <p className="m-0 text-lg font-bold leading-snug text-neutral-900">of agents for HDB resale deals</p>
              <div className="flex h-3 overflow-hidden rounded-full bg-primary-50" aria-hidden="true">
                <div className="bg-primary-600" style={{ width: `${V.soldBarPct}%` }} />
                <div className="bg-[#9FD6B4]" style={{ width: `${V.boughtBarPct}%` }} />
              </div>
              <div className="flex justify-between text-[13px] font-bold">
                <span className="text-primary-700">{V.sold} sold</span>
                <span className="text-neutral-700">{V.bought} bought</span>
              </div>
              <p className="m-0 text-[13px] leading-normal text-neutral-600">
                #{V.allHdbResale.rank} of {formatCount(V.allHdbResale.of)} agents with an HDB resale deal,{" "}
                {V.rankingPeriod}. Source: CEA transaction records on data.gov.sg.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Dark proof strip */}
      <ProofStrip
        label="HDB track record in numbers"
        items={[
          {
            value: `#${V.sellerSide.rank}`,
            label: `of ${formatCount(V.sellerSide.of)} agents for HDB seller deals`,
          },
          {
            value: `${V.towns} towns`,
            label: `top ${V.townsCovered.topPct} of agents for HDB towns covered`,
            accent: true,
          },
          {
            value: String(V.dealsLatestYear),
            label: `HDB deals in ${V.latestYear} so far, Jan to ${V.registerEndMonth}`,
          },
        ]}
      />

      {/* 3. Both sides of the table */}
      <section
        aria-labelledby="h-both-sides"
        className="section-padding border-y border-primary-100 bg-primary-50"
      >
        <div className="container-page flex flex-col gap-7">
          <SectionHead
            id="h-both-sides"
            eyebrow="Both sides of the table"
            title={
              <>
                We know how sellers price <Green>and how buyers decide.</Green>
              </>
            }
            sub="Working both sides every month means you get a realistic read on price, whichever side you are on."
          />
          <div className="grid gap-5 md:grid-cols-2">
            <SidePanel
              label="Selling your flat"
              headline={`${V.sold} flats sold`}
              pill={`Top ${V.sellerSide.topPct} of agents`}
              points={SELLER_POINTS}
            />
            <SidePanel
              label="Buying a flat"
              headline={`${V.bought} flats bought`}
              pill={`Top ${V.buyerSide.topPct} of agents`}
              points={BUYER_POINTS}
            />
          </div>
          <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-neutral-900 px-6 py-5">
            <span className={PILL_DARK}>Selling to buy?</span>
            <p className="m-0 flex-1 basis-[300px] text-base font-semibold text-white">
              We handle the sale and the purchase together, with completion and extension of stay planned so your
              family moves once.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Across Singapore */}
      <Section labelledBy="h-towns" className="pb-6 pt-14 sm:pt-16">
        <div className="flex flex-col gap-5">
          <SectionHead
            id="h-towns"
            eyebrow="Across Singapore"
            title={
              <>
                {V.townsWithDeals} of {V.townTileCount} HDB towns. <Green>Wherever your flat is.</Green>
              </>
            }
            sub="Green tiles are the towns where we sold or bought, with the number of each."
          />
          <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-[repeat(auto-fill,minmax(190px,1fr))]">
            {V.tiles.map((t) =>
              t.active ? (
                <li
                  key={t.town}
                  className={`flex min-h-[76px] flex-col gap-2 rounded-[14px] border ${MINT_BORDER} bg-primary-50 p-3.5`}
                >
                  <span className="text-sm font-bold text-neutral-900">{t.town}</span>
                  <span className="flex flex-wrap gap-1.5">
                    {t.sold > 0 && <span className={TAG_SOLD}>{t.sold} sold</span>}
                    {t.bought > 0 && <span className={TAG_BOUGHT}>{t.bought} bought</span>}
                  </span>
                </li>
              ) : (
                <li
                  key={t.town}
                  className="min-h-[76px] rounded-[14px] border border-dashed border-neutral-200 bg-neutral-50 p-3.5"
                >
                  <span className="text-sm text-neutral-600">{t.town}</span>
                </li>
              ),
            )}
          </ul>
        </div>
      </Section>

      {/* 5. The full record */}
      <Section labelledBy="h-record" className="pb-6 pt-12">
        <div className="flex flex-col gap-5">
          <SectionHead
            id="h-record"
            eyebrow="The full record"
            title={`All ${V.deals} deals, by date and town.`}
            sub={`Exactly as listed on the CEA public register for ${V.yearsPhrase}. Search ${V.registerNo} on the CEA website to see the same list.`}
          />
          <div className="grid items-start gap-5 md:grid-cols-2">
            {V.yearGroups.map((group) => (
              <div
                key={group.year}
                className="flex flex-col rounded-2xl border border-neutral-200 bg-white px-5 py-5 sm:px-[22px]"
              >
                <div className="flex items-baseline justify-between gap-2.5 pb-2">
                  <h3 className="m-0 font-display text-xl font-extrabold tracking-tight text-neutral-900">
                    {group.label}
                  </h3>
                  <p className="m-0 text-[13px] text-neutral-700">
                    {group.sold} sold · {group.bought} bought
                  </p>
                </div>
                <DealList rows={group.rows} />
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* 6. Call to action and footnote */}
      <Section labelledBy="h-next" className="pb-16 pt-10 sm:pb-[72px]">
        <h2 id="h-next" className="sr-only">
          Next step
        </h2>
        <div className="flex flex-col gap-6">
          <DarkCta
            title="Selling, buying, or both? Start with a free price check."
            sub="Based on recent sales in your block. One team, fixed fees."
            messageKey="trackRecordHdb"
          />
          <TrackRecordFootnote>
            Figures cover HDB resale transactions where Yeo Tong Boon (CEA {V.registerNo}) represented the seller or the
            buyer, as listed on the CEA public register, {V.registerPeriod}. Rankings count each salesperson&apos;s HDB
            resale transactions from {V.rankingPeriod} (all deals, seller deals and buyer deals; {V.leftOutMonth} is left
            out as it is still incomplete), from CEA salespersons&apos; transaction records on data.gov.sg, checked{" "}
            {V.checkedDate}. Past results do not guarantee future prices. C&amp;H Properties Pte Ltd, Licence{" "}
            {CEA_LICENSE}.
          </TrackRecordFootnote>
        </div>
      </Section>
    </>
  );
}
