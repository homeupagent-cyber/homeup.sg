import {
  getPublishedPressEntries,
  pressEntryUrl,
  PRESS_META,
} from "@/lib/data/press";
import { SITE_URL } from "@/lib/seo/constants";

/**
 * RSS feed of HomeUP's media coverage, at /press/feed.xml.
 *
 * It exists so the coverage record is machine-readable and dated without rendering the
 * page: crawlers, news aggregators and retrieval pipelines can poll one small document to
 * see what is new. Each item links to our own page for that piece, which carries the
 * citable statement, the outlet's article and the archive snapshots.
 *
 * The data is a module constant, so the document is built once rather than per request.
 */
export const dynamic = "force-static";

const FEED_PATH = "/press/feed.xml";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const SINGAPORE_PARTS = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Singapore",
  weekday: "short",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

/**
 * RFC 822 date, as RSS requires, written in Singapore time with an explicit +0800 offset
 * rather than converted to GMT. The instant is identical either way, but a GMT rendering
 * moves an early-morning Singapore piece to the previous day in every feed reader: the
 * Business Times article of 30 November reads as 29 November. The offset keeps the day a
 * reader sees the same as the day the outlet printed.
 */
function toRfc822(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";

  const parts = Object.fromEntries(
    SINGAPORE_PARTS.formatToParts(parsed).map((part) => [
      part.type,
      part.value,
    ]),
  );
  return `${parts.weekday}, ${parts.day} ${parts.month} ${parts.year} ${parts.hour}:${parts.minute}:${parts.second} +0800`;
}

export async function GET() {
  const entries = getPublishedPressEntries();
  const lastBuild = toRfc822(PRESS_META.lastUpdatedIso);

  const items = entries
    .map((entry) => {
      const url = pressEntryUrl(entry);
      const pubDate = toRfc822(entry.dateTime ?? entry.date);
      const description = [
        entry.statement ?? entry.summary,
        entry.url ? `Published by ${entry.outlet}: ${entry.url}` : null,
      ]
        .filter(Boolean)
        .join(" ");

      return `    <item>
      <title>${escapeXml(`${entry.outlet}: ${entry.headline}`)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
${pubDate ? `      <pubDate>${pubDate}</pubDate>\n` : ""}      <category>${escapeXml(entry.outlet)}</category>
      <description>${escapeXml(description)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>HomeUP in the Press</title>
    <link>${SITE_URL}/press</link>
    <atom:link href="${SITE_URL}${FEED_PATH}" rel="self" type="application/rss+xml" />
    <description>Media coverage of HomeUP, Singapore's fixed-fee property advisory, newest first.</description>
    <language>en-SG</language>
    <copyright>HomeUP</copyright>
${lastBuild ? `    <lastBuildDate>${lastBuild}</lastBuildDate>\n` : ""}${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
