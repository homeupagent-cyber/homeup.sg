/**
 * Private property buyer track record page (/track-record/private-buyers).
 *
 * To refresh: replace the data object in lib/data/track-record-private-buyers.ts and
 * redeploy. Every count, tile, row and chip is worked out from it.
 *
 * Statically generated, so every row is in the server-rendered HTML. It uses the full site
 * Footer, which carries the licence line, the same as /track-record.
 */
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { JsonLd } from "@/components/seo/JsonLd";
import { PrivateBuyersTrackRecordContent } from "@/components/sections/PrivateBuyersTrackRecordContent";
import { PRIVATE_BUYERS_META, PRIVATE_BUYERS_PATH } from "@/lib/data/track-record-private-buyers";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema, privateBuyersTrackRecordSchema } from "@/lib/seo/schema";

export const metadata = buildPageMetadata({
  title: PRIVATE_BUYERS_META.title,
  description: PRIVATE_BUYERS_META.description,
  path: PRIVATE_BUYERS_PATH,
});

export default function PrivateBuyersTrackRecordPage() {
  return (
    <>
      <JsonLd
        data={[
          privateBuyersTrackRecordSchema(),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Track record", path: "/track-record" },
            { name: "Private buyer track record", path: PRIVATE_BUYERS_PATH },
          ]),
        ]}
      />
      <Navbar />
      <main className="bg-white">
        <PrivateBuyersTrackRecordContent />
      </main>
      <Footer />
    </>
  );
}
