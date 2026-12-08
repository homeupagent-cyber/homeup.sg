import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CONDO_RECORD_PRICES_PATH, CONDO_RECORDS_LINK_TEXT } from "@/lib/data/condo-record-prices";
import { HDB_RECORD_PRICES_PATH, HDB_RECORDS_LINK_TEXT } from "@/lib/data/hdb-record-prices";

/**
 * One-line internal links to the record-price pages. Server components, so the counts come from
 * the JSON at build time; pages pass them into client sections as a ReactNode slot.
 */

function RecordPricesLink({ href, text, className = "" }: { href: string; text: string; className?: string }) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 text-sm font-semibold text-primary-700 transition hover:text-primary-800 ${className}`}
    >
      {text}
      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
    </Link>
  );
}

/** "See the 26 HDB block record prices we set in 2026 →" */
export function HdbRecordsLink({ className }: { className?: string }) {
  return <RecordPricesLink href={HDB_RECORD_PRICES_PATH} text={HDB_RECORDS_LINK_TEXT} className={className} />;
}

/** "See the 25 condo record prices we set in 2026 →" */
export function CondoRecordsLink({ className }: { className?: string }) {
  return <RecordPricesLink href={CONDO_RECORD_PRICES_PATH} text={CONDO_RECORDS_LINK_TEXT} className={className} />;
}

/** Both links, one under the other, centred (homepage proof section). */
export function RecordPricesLinks() {
  return (
    <div className="flex flex-col items-center gap-2">
      <HdbRecordsLink />
      <CondoRecordsLink />
    </div>
  );
}
