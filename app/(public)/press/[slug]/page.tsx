import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { JsonLd } from "@/components/seo/JsonLd";
import { PressEntryContent } from "@/components/sections/PressEntryContent";
import {
  getPublishedPressEntries,
  getPublishedPressEntryBySlug,
  pressEntryPath,
} from "@/lib/data/press";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema, pressEntryPageSchema } from "@/lib/seo/schema";

interface PressEntryPageProps {
  params: { slug: string };
}

/**
 * One page per published piece of coverage, so each has a URL of its own to be cited by.
 * Only published entries are generated: an upcoming entry has no article to describe yet,
 * and its page would be an empty promise in the index.
 */
export function generateStaticParams() {
  return getPublishedPressEntries().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: PressEntryPageProps): Promise<Metadata> {
  const entry = getPublishedPressEntryBySlug(params.slug);
  if (!entry) return { title: "Coverage Not Found" };

  return buildPageMetadata({
    title: `${entry.outlet}: ${entry.headline} | HomeUP Press`,
    description: entry.statement ?? entry.summary,
    path: pressEntryPath(entry),
    ...(entry.image && {
      ogImage: entry.image.src,
      ogImageAlt: entry.image.alt,
      ogImageWidth: entry.image.width,
      ogImageHeight: entry.image.height,
    }),
  });
}

export default function PressEntryPage({ params }: PressEntryPageProps) {
  const entry = getPublishedPressEntryBySlug(params.slug);
  if (!entry) notFound();

  return (
    <>
      <JsonLd
        data={[
          pressEntryPageSchema(entry),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Press", path: "/press" },
            { name: entry.outlet, path: pressEntryPath(entry) },
          ]),
        ]}
      />
      <Navbar />
      <main className="bg-white">
        <PressEntryContent entry={entry} />
      </main>
      <Footer />
    </>
  );
}
