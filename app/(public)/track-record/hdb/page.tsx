/**
 * HDB track record page (/track-record/hdb): sellers and buyers combined.
 *
 * To refresh: replace the data object in lib/data/track-record-hdb.ts and redeploy. Every
 * count, tile, row, ranking and the structured data are worked out from it.
 *
 * Statically generated, so every record row is in the server-rendered HTML. It uses the full
 * site Footer, which carries the licence line, the same as /track-record.
 */
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { JsonLd } from "@/components/seo/JsonLd";
import { HdbTrackRecordContent } from "@/components/sections/HdbTrackRecordContent";
import { HDB_TRACK_RECORD_META, HDB_TRACK_RECORD_PATH } from "@/lib/data/track-record-hdb";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema, hdbTrackRecordSchema } from "@/lib/seo/schema";

export const metadata = buildPageMetadata({
  title: HDB_TRACK_RECORD_META.title,
  description: HDB_TRACK_RECORD_META.description,
  path: HDB_TRACK_RECORD_PATH,
});

export default function HdbTrackRecordPage() {
  return (
    <>
      <JsonLd
        data={[
          hdbTrackRecordSchema(),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Track record", path: "/track-record" },
            { name: "HDB track record", path: HDB_TRACK_RECORD_PATH },
          ]),
        ]}
      />
      <Navbar />
      <main className="bg-white">
        <HdbTrackRecordContent />
      </main>
      <Footer />
    </>
  );
}
