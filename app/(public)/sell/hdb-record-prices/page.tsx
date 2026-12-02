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
 * It uses the slim RecordPricesFooter instead of the site footer on purpose (see that component).
 * Layout pieces are shared with /sell/condo-record-prices (components/sections/record-prices/).
 */
import { Navbar } from "@/components/layout/Navbar";
import { JsonLd } from "@/components/seo/JsonLd";
import { HdbRecordPricesContent } from "@/components/sections/HdbRecordPricesContent";
import { RecordPricesFooter } from "@/components/sections/record-prices/RecordPricesFooter";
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

export default function HdbRecordPricesPage() {
  return (
    <>
      <JsonLd data={hdbRecordPricesSchema()} />
      <Navbar />
      <main className="bg-white">
        <HdbRecordPricesContent />
      </main>
      <RecordPricesFooter
        sourceLine={
          <>
            HomeUP · Data: HDB resale flat prices (data.gov.sg) + HomeUP {SALES_YEAR} closings tracker ·
            Last verified <time dateTime={HDB_RECORD_DATA.asOf}>{ASOF_DISPLAY}</time>
          </>
        }
      />
    </>
  );
}
