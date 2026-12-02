/**
 * Condo Record Prices page (/sell/condo-record-prices). Sister page of /sell/hdb-record-prices.
 *
 * To refresh: replace lib/data/condo-record-prices.json with the new export and redeploy.
 * No code change is needed. Every count, price, date, caption, FAQ answer and the structured
 * data are calculated from that file by lib/data/condo-record-prices.ts. URA's register updates
 * twice a week and only covers the last 60 months, so records can be overtaken, new ones can
 * appear and old comparisons roll out of the window: the JSON carries all of that.
 *
 * The page is statically generated: the JSON is read at build time and every record is in the
 * server-rendered HTML, so it can be read with JavaScript switched off.
 *
 * It uses the slim RecordPricesFooter instead of the site footer on purpose (see that component).
 * Layout pieces are shared with the HDB page (components/sections/record-prices/).
 */
import { Navbar } from "@/components/layout/Navbar";
import { JsonLd } from "@/components/seo/JsonLd";
import { CondoRecordPricesContent } from "@/components/sections/CondoRecordPricesContent";
import { RecordPricesFooter } from "@/components/sections/record-prices/RecordPricesFooter";
import {
  CONDO_ASOF_DISPLAY,
  CONDO_RECORD_DATA,
  CONDO_RECORD_META,
  CONDO_RECORD_PRICES_PATH,
  CONDO_SALES_YEAR,
} from "@/lib/data/condo-record-prices";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { condoRecordPricesSchema } from "@/lib/seo/schema";

export const metadata = buildPageMetadata({
  title: CONDO_RECORD_META.title,
  description: CONDO_RECORD_META.description,
  path: CONDO_RECORD_PRICES_PATH,
});

export default function CondoRecordPricesPage() {
  return (
    <>
      <JsonLd data={condoRecordPricesSchema()} />
      <Navbar />
      <main className="bg-white">
        <CondoRecordPricesContent />
      </main>
      <RecordPricesFooter
        sourceLine={
          <>
            HomeUP · Data: URA private residential transactions (eservice.ura.gov.sg) + HomeUP{" "}
            {CONDO_SALES_YEAR} closings tracker · Last verified{" "}
            <time dateTime={CONDO_RECORD_DATA.asOf}>{CONDO_ASOF_DISPLAY}</time>
          </>
        }
      />
    </>
  );
}
