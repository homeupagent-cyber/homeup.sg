import type { ReactNode } from "react";
import Link from "next/link";
import { HomeUpLogo } from "@/components/ui/HomeUpLogo";

/**
 * Slim page-only footer for the record-price pages. It is used instead of the site footer on
 * purpose: the briefs for these pages leave out the agency licence line, the address and social
 * links (approved by the owner, Dec 2026).
 */

const FOOTER_LINKS = [
  { title: "Sell overview", href: "/sell" },
  { title: "Sell HDB", href: "/sell-hdb" },
  { title: "Sell condo", href: "/sell-condo" },
  { title: "HDB record prices", href: "/sell/hdb-record-prices" },
  { title: "Condo record prices", href: "/sell/condo-record-prices" },
  { title: "About", href: "/about" },
  { title: "Track record", href: "/track-record" },
  { title: "Privacy policy", href: "/privacy-policy" },
];

export function RecordPricesFooter({ sourceLine }: { sourceLine: ReactNode }) {
  return (
    <footer aria-label="Footer" className="bg-neutral-950 text-neutral-300">
      <div className="container-page flex flex-col items-center gap-5 py-10 text-center">
        <Link href="/" className="inline-block">
          <HomeUpLogo variant="wordmark-light" />
        </Link>
        <p className="max-w-2xl text-sm leading-relaxed text-neutral-300">{sourceLine}</p>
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
