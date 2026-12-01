import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HDB_RECORD_PRICES_PATH, HDB_RECORDS_LINK_TEXT } from "@/lib/data/hdb-record-prices";

/**
 * One-line internal link to /sell/hdb-record-prices. A server component, so the count comes from
 * the JSON at build time; pages pass it into client sections as a ReactNode slot.
 */
export function HdbRecordsLink({ className = "" }: { className?: string }) {
  return (
    <Link
      href={HDB_RECORD_PRICES_PATH}
      className={`inline-flex items-center gap-2 text-sm font-semibold text-primary-700 transition hover:text-primary-800 ${className}`}
    >
      {HDB_RECORDS_LINK_TEXT}
      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
    </Link>
  );
}
