import type { Metadata } from "next";

// Staff-only page: kept out of search engines (middleware also sends
// X-Robots-Tag, and it is not in the sitemap).
export const metadata: Metadata = {
  title: "Media Library",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export const dynamic = "force-dynamic";

export default function MediaLibraryLayout({ children }: { children: React.ReactNode }) {
  return children;
}
