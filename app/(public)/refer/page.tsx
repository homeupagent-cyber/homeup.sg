import type { Metadata } from "next";
import { Architects_Daughter } from "next/font/google";
import { SITE_URL } from "@/lib/seo/constants";
import { ReferVideo } from "./ReferVideo";
import { TrackedLink } from "./TrackedLink";
import { buildShareHref, referSettings as s, youTubeIdFrom } from "./settings";

/*
 * Referral landing page, linked from the HQ WhatsApp broadcast to past clients.
 * Copy and numbers live in ./settings.ts. Colours are this page's own and are
 * not shared with the rest of the site.
 */

const hand = Architects_Daughter({ weight: "400", subsets: ["latin"], display: "swap" });

const TITLE = "Share the lobang | HomeUP";
const DESCRIPTION =
  "A free 30-minute Save & Upgrade Check for friends of HomeUP clients. No pressure, just the honest numbers.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/refer` },
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
  openGraph: {
    type: "website",
    locale: "en_SG",
    siteName: "HomeUP",
    url: `${SITE_URL}/refer`,
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

/* Shared class strings, so every repeated piece matches the reference. */
const EYEBROW =
  "m-0 text-[15px] font-bold uppercase tracking-[0.08em] text-[#12803A]";
const H2 = "m-0 text-[32px] font-extrabold leading-[1.15] tracking-[-0.01em]";
const GREEN = "text-[#12803A]";
const STRIKE =
  "line-through decoration-[#12803A] decoration-[3px]";

function Tick({ colour = "#12803A" }: { colour?: string }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 22 22"
      fill="none"
      stroke={colour}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="mt-0.5 flex-none"
    >
      <path d="M4 11 L9 16 L18 5" />
    </svg>
  );
}

function WhatsAppGlyph() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 26 26"
      fill="none"
      stroke="#FBFBF8"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="flex-none"
    >
      <path d="M13 3 C7 3 3 7.5 3 12.5 C3 14.5 3.6 16.3 4.7 17.8 L3.5 22.5 L8.4 21.3 C9.8 22 11.4 22.5 13 22.5 C19 22.5 23 18 23 12.8 C23 7.5 19 3 13 3 Z" />
    </svg>
  );
}

/* Hand-drawn sketches for the "WHO" cards, copied from the reference. */
const SKETCH_PROPS = {
  width: 120,
  height: 90,
  viewBox: "0 0 120 90",
  fill: "none",
  stroke: "#1E2126",
  strokeWidth: 3,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function SketchMop() {
  return (
    <svg {...SKETCH_PROPS}>
      <path d="M12 84 Q60 82 110 84" />
      <path d="M30 84 L31 30 Q52 27 72 28 L73 84" />
      <path d="M40 40h8M56 40h8M40 54h8M56 54h8M40 68h8M56 68h8" />
      <path d="M86 84 L87 20" />
      <path d="M87 20 L108 27 L87 35 Z" fill="#12803A" stroke="#12803A" />
    </svg>
  );
}

function SketchFees() {
  return (
    <svg {...SKETCH_PROPS}>
      <path d="M18 16 Q60 10 102 17 Q108 40 101 58 Q72 64 48 62 L28 80 L33 60 Q15 56 15 38 Q15 24 18 16 Z" />
      <path d="M68 27 Q54 22 51 31 Q50 39 60 40 Q70 41 69 49 Q66 57 50 53" />
      <path d="M60 20 Q61 40 60 60" />
    </svg>
  );
}

function SketchEc() {
  return (
    <svg {...SKETCH_PROPS}>
      <path d="M12 84 Q60 82 112 84" />
      <path d="M22 84 L21 46 L52 19 L84 45 L83 84" />
      <path d="M44 84 L44 64 Q52 63 60 64 L60 84" />
      <path d="M90 22 Q102 21 114 22 L114 40 Q102 41 90 40 Z" />
      <path d="M102 40 L102 58" />
      <text
        x="94"
        y="36"
        fontFamily="Architects Daughter, cursive"
        className={hand.className}
        fontSize="13"
        fill="#1E2126"
        stroke="none"
      >
        EC
      </text>
    </svg>
  );
}

const WHO = [
  { Sketch: SketchMop, label: "Just hit MOP", text: "Keeps asking you, \"should I sell ah?\"" },
  {
    Sketch: SketchFees,
    label: "Complains about fees",
    text: "Groans about paying 2% every time property comes up at lunch.",
  },
  {
    Sketch: SketchEc,
    label: "Eyeing a new EC",
    text: "Scrolling EC launches at 1am, half ready to upgrade.",
  },
];

const DOUBTS = [
  {
    think: "\"A fixed-fee agent must cut corners.\"",
    right:
      "Selling takes the same work whatever the commission. We earn on volume and reviews, so every client has to walk away happy.",
    proof: "Proof: 1,000+ transactions, 4.9 on Google",
  },
  {
    think: "\"I should wait for prices to drop.\"",
    right:
      "Nobody can time the market, and waiting has costs too. The check gives Go, Wait or Don't for your own numbers.",
    proof:
      "Proof: A Bidadari homeowner came to us set on a condo. His numbers said Don't, so we helped him into the right HDB instead.",
  },
  {
    think: "\"Going direct to the showflat gets the best deal.\"",
    right:
      "The developer's price is usually the same with an agent. Through us you pay zero fee and compare every project side by side.",
    proof:
      "Proof: Caryn and Michelle, HDB upgraders, compared resale and new launches with us, then secured 2 units at Rivelle, their first EC, in 2026.",
  },
  {
    think: "\"If I sell first, I'll have nowhere to stay.\"",
    right:
      "The gap only happens without a plan. We map your sell and buy dates before you list.",
    proof:
      "Proof: 50+ HDB owners moved to a condo, and 100+ to their next HDB, with us planning every sell-and-buy date.",
  },
];

const STAMP = `${hand.className} border-[3px] border-[#1E2126] bg-[#FBFBF8] px-[22px] py-2 text-[28px]`;

export default function ReferPage() {
  const shareHref = buildShareHref();
  const videoId = youTubeIdFrom(s.videoUrl);
  const licence = s.agencyLicenceNo.trim() || "[licence no.]";

  return (
    <div className="min-h-screen bg-[#FBFBF8] font-body text-[#1E2126]">
      <header className="mx-auto flex max-w-[760px] flex-wrap items-center justify-between gap-3 px-6 py-5">
        <span className="text-[26px] font-extrabold tracking-[-0.02em]">
          Home<span className={GREEN}>UP</span>
        </span>
        <span className="text-[15px] font-semibold text-[#4A5057]">For HomeUP clients</span>
      </header>

      <main className="mx-auto flex max-w-[760px] flex-col gap-[72px] px-6 pb-[72px]">
        {/* Hero */}
        <section className="flex flex-col gap-6 pt-6">
          <div className="flex flex-col gap-4">
            <p className={EYEBROW}>A lobang worth sharing</p>
            <h1 className="m-0 text-[clamp(36px,6vw,56px)] font-extrabold leading-[1.08] tracking-[-0.02em]">
              SHARE THE LOBANG →{" "}
              <span className={GREEN}>Your Friend Keeps Thousands When They Upgrade</span>
            </h1>
            <p className="m-0 text-[20px] leading-[1.55] text-[#4A5057]">
              You know what you saved with us. If a friend is thinking of upgrading, pass it on.
              No pressure on them, no pressure on you: it&apos;s just a free check.
            </p>
          </div>

          <ReferVideo videoId={videoId} title={s.videoTitle} />

          <div className="flex flex-col items-center gap-3 text-center">
            <TrackedLink
              event="refer_share_click_top"
              href={shareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-3 rounded-full bg-[#12803A] px-9 py-5 text-[20px] font-extrabold text-[#FBFBF8] transition-colors hover:bg-[#0E6A30]"
            >
              <WhatsAppGlyph />
              Share the lobang on WhatsApp
            </TrackedLink>
            <p className="m-0 text-[15px] text-[#4A5057]">
              Opens WhatsApp with a short message ready. Send it only if it feels right.
            </p>
          </div>
        </section>

        {/* The lobang */}
        <section className="flex flex-col gap-5">
          <h2 className={H2}>
            THE LOBANG → <span className={GREEN}>What Your Friend Keeps</span>
          </h2>
          <div className="flex flex-wrap gap-4">
            <div className="flex flex-[1_1_200px] flex-col gap-1.5 rounded-[20px] border-[3px] border-[#1E2126] p-6">
              <span className="text-[15px] font-bold text-[#4A5057]">Typical 2% commission</span>
              <span className={`text-[36px] font-extrabold tracking-[-0.02em] text-[#4A5057] ${STRIKE}`}>
                {s.typicalCommission}
              </span>
            </div>
            <div className="flex flex-[1_1_200px] flex-col gap-1.5 rounded-[20px] border-[3px] border-[#12803A] bg-[#EDF7F0] p-6">
              <span className="text-[15px] font-bold text-[#12803A]">HomeUP fixed fee</span>
              <span className="text-[36px] font-extrabold tracking-[-0.02em]">{s.homeupFee}</span>
            </div>
            <div className="flex flex-[1_1_200px] flex-col gap-1.5 rounded-[20px] bg-[#12803A] p-6">
              <span className="text-[15px] font-bold text-[#FBFBF8]">Your friend keeps</span>
              <span className="text-[36px] font-extrabold tracking-[-0.02em] text-[#FBFBF8]">
                {s.friendKeeps}
              </span>
            </div>
          </div>
          <p className="m-0 text-[15px] leading-[1.55] text-[#4A5057]">{s.lobangCaption}</p>
        </section>

        {/* Your friend is in good hands */}
        <section className="flex flex-col gap-5">
          <p className={EYEBROW}>Your friend is in good hands</p>
          <div className="flex flex-wrap gap-4">
            {s.stats.map((stat, i) => {
              const last = i === s.stats.length - 1;
              return (
                <div
                  key={stat.label}
                  className={`flex flex-[1_1_180px] flex-col gap-1 border-t-[3px] pt-3.5 ${
                    last ? "border-[#12803A]" : "border-[#1E2126]"
                  }`}
                >
                  <span
                    className={`text-[40px] font-extrabold tracking-[-0.02em] ${last ? GREEN : ""}`}
                  >
                    {stat.value}
                  </span>
                  <span className="text-[15px] text-[#4A5057]">{stat.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* WHO would want this lobang */}
        <section className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className={H2}>
              WHO → <span className={GREEN}>Would Want This Lobang?</span>
            </h2>
            <p className="m-0 text-[18px] text-[#4A5057]">
              If one of these faces popped into your head, that is the one.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            {WHO.map(({ Sketch, label, text }) => (
              <div
                key={label}
                className="flex flex-[1_1_200px] flex-col gap-3 border-[3px] border-[#1E2126] p-5"
              >
                <Sketch />
                <span className={`${hand.className} text-[20px] uppercase underline`}>{label}</span>
                <span className="text-[16px] leading-[1.5] text-[#4A5057]">{text}</span>
              </div>
            ))}
          </div>
        </section>

        {/* What your friend gets */}
        <section className="flex flex-col gap-5 rounded-[20px] bg-[#EDF7F0] px-7 py-9">
          <p className={EYEBROW}>What your friend gets</p>
          <h2 className={H2}>
            FREE → <span className={GREEN}>30-Minute Save &amp; Upgrade Check</span>
          </h2>
          <p className="m-0 text-[18px] leading-[1.55] text-[#4A5057]">
            Over a consultation with our team. It includes:
          </p>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {[
              "[Their HDB's estimated value range]",
              "[A sell-and-buy timeline]",
              "One straight verdict:",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-[17px] leading-[1.5]">
                <Tick />
                <span>
                  <b>{item}</b>
                </span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-5 px-1 py-2">
            <span className={STAMP}>GO</span>
            <span className={STAMP}>WAIT</span>
            <span className={`${STAMP} relative inline-block`}>
              DON&apos;T
              <svg
                width="150"
                height="86"
                viewBox="0 0 150 86"
                fill="none"
                stroke="#12803A"
                strokeWidth="4"
                strokeLinecap="round"
                aria-hidden="true"
                className="pointer-events-none absolute left-[-22px] top-[-16px]"
              >
                <path d="M30 12 Q75 0 128 14 Q148 30 136 60 Q110 82 60 78 Q14 74 8 48 Q4 22 40 9" />
              </svg>
            </span>
          </div>
          <p className="m-0 text-[16px] leading-[1.5] text-[#4A5057]">
            <b className="text-[#1E2126]">Free, no obligation.</b> If the honest answer is
            &quot;don&apos;t upgrade yet&quot;, your friend hears it from us. Worst case, they
            leave with a clear plan.
          </p>
        </section>

        {/* If they ask */}
        <section className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className={H2}>
              IF THEY ASK → <span className={GREEN}>Here&apos;s What to Tell Them</span>
            </h2>
            <p className="m-0 text-[18px] text-[#4A5057]">
              Four doubts your friend may raise, and a straight answer for each.
            </p>
          </div>

          {DOUBTS.map((d) => (
            <div key={d.think} className="flex flex-wrap gap-3">
              <div className="flex flex-[1_1_260px] flex-col gap-2.5 rounded-[20px] border-[3px] border-[#1E2126] p-5">
                <span className="self-start rounded-full border-2 border-[#1E2126] px-3 py-1 text-[13px] font-bold tracking-[0.06em]">
                  THEY THINK
                </span>
                <span className={`text-[19px] font-extrabold leading-[1.35] ${STRIKE}`}>
                  {d.think}
                </span>
              </div>
              <div className="flex flex-[1_1_260px] flex-col gap-2.5 rounded-[20px] border-[3px] border-[#12803A] bg-[#EDF7F0] p-5">
                <span className="self-start rounded-full bg-[#12803A] px-3 py-1 text-[13px] font-bold tracking-[0.06em] text-[#FBFBF8]">
                  WHAT&apos;S RIGHT
                </span>
                <span className="text-[16px] leading-[1.5]">{d.right}</span>
                <span className="text-[14px] font-bold text-[#4A5057]">{d.proof}</span>
              </div>
            </div>
          ))}

          <p className="m-0 rounded-[20px] border-[3px] border-dashed border-[#CFE3D5] px-6 py-5 text-[17px] leading-[1.55]">
            <b>Zero pressure.</b> Send it once, then leave the rest to us. If your friend
            isn&apos;t ready, that&apos;s perfectly fine, and we won&apos;t chase them.
          </p>
        </section>

        {/* Reward */}
        <section className="flex flex-col items-center gap-4 rounded-[28px] bg-[#12803A] px-7 py-11 text-center">
          <h2 className="m-0 text-[clamp(30px,5vw,44px)] font-extrabold leading-[1.12] tracking-[-0.02em] text-[#FBFBF8]">
            Your friend gets the lobang. You join Friends of HomeUP.
          </h2>
          <p className="m-0 text-[18px] leading-[1.5] text-[#FBFBF8]">
            Once your friend attends their check, you get:
          </p>
          <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-left">
            {[
              "Early access to our project reviews",
              "A yearly home value report, whenever you ask",
              "Invites to our appreciation events",
            ].map((perk) => (
              <li key={perk} className="flex items-start gap-2.5 text-[17px] leading-[1.5] text-[#FBFBF8]">
                <Tick colour="#FBFBF8" />
                <span>{perk}</span>
              </li>
            ))}
            {s.showMarketingBoost && (
              <li className="flex items-start gap-2.5 text-[17px] leading-[1.5] text-[#FBFBF8]">
                <Tick colour="#FBFBF8" />
                <span>
                  <b>A marketing boost</b> when you or your immediate family sell with HomeUP
                </span>
              </li>
            )}
          </ul>
          <TrackedLink
            event="refer_share_click_bottom"
            href={shareHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex min-h-[44px] items-center rounded-full bg-[#FBFBF8] px-8 py-[18px] text-[19px] font-extrabold text-[#12803A] transition-colors hover:bg-[#EDF7F0]"
          >
            Share the lobang on WhatsApp
          </TrackedLink>
        </section>

        <p className="m-0 -mt-12 text-[13px] leading-[1.6] text-[#4A5057]">
          Thank-you terms: your friend must be new to HomeUP and attend their full Save &amp;
          Upgrade Check consultation with our team, and mention your name in their first message.
          {s.showMarketingBoost
            ? " Friends of HomeUP and the marketing boost are thank-you perks from HomeUP and cannot be exchanged for cash."
            : " Friends of HomeUP is a thank-you from HomeUP and cannot be exchanged for cash."}
        </p>

        <p className="m-0 -mt-12 text-center text-[16px] text-[#4A5057]">
          Not now?{" "}
          <TrackedLink
            event="refer_playbook_click"
            href="https://homeup.sg/playbook"
            className="inline-block px-1 py-3 font-bold text-[#12803A] hover:text-[#0E6A30]"
          >
            Read the HomeUP Playbook →
          </TrackedLink>
        </p>
      </main>

      <footer className="border-t-[3px] border-[#1E2126] bg-[#FBFBF8]">
        <div className="mx-auto flex max-w-[760px] flex-col gap-1.5 px-6 pb-10 pt-7 text-[14px] leading-[1.6] text-[#4A5057]">
          <span className="text-[18px] font-extrabold text-[#1E2126]">
            Save &amp; Upgrade with Tong Boon
          </span>
          <span>Yeo Tong Boon, Co-founder, HomeUP · CEA Reg. No. R069651E</span>
          <span>C &amp; H Properties · Estate Agent Licence No. {licence}</span>
          <span>
            125A Lor 2 Toa Payoh #02-138 · Mon to Sun, 9am to 9pm · +65 8087 7015
          </span>
        </div>
      </footer>
    </div>
  );
}
