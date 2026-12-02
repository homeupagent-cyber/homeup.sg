/**
 * HDB Record Prices page (/sell/hdb-record-prices).
 *
 * To refresh: replace lib/data/hdb-record-prices.json with the new export and redeploy.
 * No code change is needed. Every count, price, date, caption, FAQ answer and the structured
 * data are calculated from that file by lib/data/hdb-record-prices.ts.
 *
 * The page is statically generated: the JSON is read at build time and every record is in the
 * server-rendered HTML, so it can be read with JavaScript switched off.
 *
 * It uses a slim footer instead of the site footer on purpose: the brief for this page leaves
 * out the agency licence line, the address and social links (approved by the owner, Dec 2026).
 */
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { JsonLd } from "@/components/seo/JsonLd";
import { HdbRecordPricesContent } from "@/components/sections/HdbRecordPricesContent";
import { HomeUpLogo } from "@/components/ui/HomeUpLogo";
import {
  ASOF_DISPLAY,
  HDB_RECORD_DATA,
  HDB_RECORD_META,
  HDB_RECORD_PRICES_PATH,
  SALES_YEAR,
} from "@/lib/data/hdb-record-prices";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { hdbRecordPricesSchema } from "@/lib/seo/schema";

export const metadata = buildPageMetadata({
  title: HDB_RECORD_META.title,
  description: HDB_RECORD_META.description,
  path: HDB_RECORD_PRICES_PATH,
});

const FOOTER_LINKS = [
  { title: "Sell overview", href: "/sell" },
  { title: "Sell HDB", href: "/sell-hdb" },
  { title: "About", href: "/about" },
  { title: "Track record", href: "/track-record" },
  { title: "Privacy policy", href: "/privacy-policy" },
];

function RecordPricesFooter() {
  return (
    <footer aria-label="Footer" className="bg-neutral-950 text-neutral-300">
      <div className="container-page flex flex-col items-center gap-5 py-10 text-center">
        <Link href="/" className="inline-block">
          <HomeUpLogo variant="wordmark-light" />
        </Link>
        <p className="max-w-2xl text-sm leading-relaxed text-neutral-300">
          HomeUP · Data: HDB resale flat prices (data.gov.sg) + HomeUP {SALES_YEAR} closings
          tracker · Last verified <time dateTime={HDB_RECORD_DATA.asOf}>{ASOF_DISPLAY}</time>
        </p>
        <nav aria-label="Footer links">
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
            {FOOTER_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-neutral-300 transition-colors hover:text-white">
                  {link.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}

export default function HdbRecordPricesPage() {
  return (
    <>
      <JsonLd data={hdbRecordPricesSchema()} />
      <Navbar />
      <main className="bg-white">
        <HdbRecordPricesContent />
      </main>
      <RecordPricesFooter />
    </>
  );
}
