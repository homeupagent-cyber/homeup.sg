import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { whatsAppUrlFor, type WhatsAppMessageKey } from "@/lib/whatsapp";

/**
 * Building blocks shared by the track record pages under /track-record/. All server
 * components: every figure, tile, row and footnote must be in the server-rendered HTML.
 */

/** Small pill used for "Sold" / "Bought" tags and the dark "SELLING TO BUY?" label. */
export const PILL_DARK = "rounded-full bg-[#0F3D24] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#7EE2A8]";

export const MINT_BORDER = "border-[#9FD6B4]";

/** The site's real WhatsApp link, with the pre-filled message for this page. */
export function WhatsAppCta({ messageKey, className = "" }: { messageKey: WhatsAppMessageKey; className?: string }) {
  return (
    <Button
      asChild
      size="lg"
      className={`min-h-11 rounded-full px-6 text-[15px] font-bold ${className}`}
    >
      <a href={whatsAppUrlFor(messageKey)} target="_blank" rel="noopener noreferrer">
        WhatsApp Us
        <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
      </a>
    </Button>
  );
}

export interface ProofItem {
  value: ReactNode;
  label: ReactNode;
  /** The middle figure in the reference is mint, the others white. */
  accent?: boolean;
}

/** The dark strip of three headline figures under the hero. */
export function ProofStrip({ label, items }: { label: string; items: ProofItem[] }) {
  return (
    <section aria-label={label} className="pb-12 sm:pb-16">
      <div className="container-page">
        <ul className="mx-auto grid max-w-[1200px] divide-y divide-neutral-800 rounded-[20px] bg-neutral-900 py-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:py-7">
          {items.map((item, i) => (
            <li key={i} className="flex flex-col gap-1 px-6 py-4 sm:py-1">
              <span
                className={`font-display text-4xl font-extrabold leading-tight tracking-tight ${item.accent ? "text-[#7EE2A8]" : "text-white"}`}
              >
                {item.value}
              </span>
              <span className="text-sm leading-relaxed text-neutral-200">{item.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** A page section: labelled by its heading, content in the site's page container. */
export function PageSection({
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

/** Eyebrow, two-tone heading and optional sub line for a section. */
export function SectionHead({
  id,
  eyebrow,
  title,
  sub,
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  sub?: ReactNode;
}) {
  return (
    <div className="flex max-w-3xl flex-col">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2
        id={id}
        className="m-0 font-display text-[clamp(1.75rem,4vw,2.125rem)] font-extrabold leading-[1.15] tracking-tight text-neutral-900"
      >
        {title}
      </h2>
      {sub && <p className="mt-3 max-w-[64ch] text-base leading-relaxed text-neutral-700">{sub}</p>}
    </div>
  );
}

/** Green second half of a two-tone heading. */
export function Green({ children }: { children: ReactNode }) {
  return <span className="text-primary-600">{children}</span>;
}

/** The dark "next step" panel with the WhatsApp button. */
export function DarkCta({
  title,
  sub,
  messageKey,
  pill = "Next step",
}: {
  title: string;
  sub: string;
  messageKey: WhatsAppMessageKey;
  /** The small label above the title. */
  pill?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-5 rounded-[20px] bg-neutral-900 p-6 sm:p-9">
      <div className="flex flex-1 basis-[300px] flex-col items-start gap-2">
        <span className={PILL_DARK}>{pill}</span>
        <p className="m-0 font-display text-2xl font-extrabold leading-tight tracking-tight text-white">{title}</p>
        <p className="m-0 text-[15px] text-neutral-200">{sub}</p>
      </div>
      <WhatsAppCta messageKey={messageKey} className="w-full sm:w-auto" />
    </div>
  );
}

/** Small-print footnote under the call to action. */
export function TrackRecordFootnote({ children }: { children: ReactNode }) {
  return <p className="m-0 max-w-[900px] text-xs leading-[1.7] text-neutral-600">{children}</p>;
}
