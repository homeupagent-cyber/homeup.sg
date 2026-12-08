/**
 * Press coverage, press releases and media resources for /press.
 *
 * Entries are rendered as a single reverse-chronological timeline. An entry with
 * `status: "upcoming"` is shown at the top of the timeline as a dated placeholder and
 * is excluded from structured data, the FAQ and llms.txt until it is published. To
 * publish it, set the status to "published", fill in the date, headline, statement,
 * summary and url, and bump PRESS_META.lastUpdated.
 */

import { SITE_URL } from "@/lib/seo/constants";

export const PRESS_META = {
  lastUpdated: "December 2026",
  /** ISO form for schema.org dateModified. */
  lastUpdatedIso: "2026-12-07",
  /** The day the page first went live, for schema.org datePublished. */
  publishedIso: "2026-09-18",
} as const;

export type PressKind =
  "feature" | "interview" | "commentary" | "press-release";
export type PressMedium = "Radio" | "Print" | "Online" | "Television";
export type PressStatus = "published" | "upcoming";

export interface PressLink {
  label: string;
  href: string;
}

export interface PressEntry {
  slug: string;
  /** Outlet name as it should appear on the page, e.g. "CNA938". */
  outlet: string;
  /** Outlet homepage, used for the outlet's NewsMediaOrganization node in structured data. */
  outletUrl?: string;
  /** Programme or column the piece ran in, e.g. "Open House". */
  programme?: string;
  /** Homepage of the programme, for the PodcastSeries node. */
  programmeUrl?: string;
  /** Presenters of a programme, or the journalists bylined on a written piece. */
  presenters?: string[];
  /**
   * Slug of the entry this one is a republication of. Set it when an outlet carries
   * another outlet's piece, so the page and the structured data both say which came
   * first and no reader takes the two for separate pieces of coverage.
   */
  syndicatedFrom?: string;
  kind: PressKind;
  /**
   * The outlet's own label for the piece, shown in place of the kind badge, e.g.
   * "Special Feature". Copy it exactly as the outlet shows it; never omit a label the
   * outlet applied.
   */
  label?: string;
  medium: PressMedium;
  status: PressStatus;
  /**
   * ISO-style date used for ordering: "YYYY-MM-DD" when the exact date is known,
   * "YYYY-MM" for a month, "YYYY" for a year. Newest sorts first.
   */
  date: string;
  /** Human-readable form of `date`, e.g. "20 June 2026". */
  dateLabel: string;
  /**
   * The publisher's own timestamp with the Singapore offset, e.g.
   * "2026-11-30T05:50:00+08:00". Optional: set it only when the outlet shows a time, and
   * copy that time exactly. It becomes `datePublished` in the structured data, which
   * matters because a bare date can be read as UTC midnight: the Business Times piece
   * carries `2026-11-29T21:50Z`, so anything reading UTC dates it to 29 November when the
   * outlet itself prints 30 November. A full timestamp states the instant and removes the
   * ambiguity. Leave it unset when the outlet publishes no time.
   */
  dateTime?: string;
  headline: string;
  /**
   * One self-contained sentence carrying who, what, outlet, programme and date, written
   * so an AI answer engine or a journalist can lift it alone and still have an accurate,
   * attributable claim. Required once published.
   */
  statement?: string;
  /** Supporting detail rendered below the statement. */
  summary: string;
  /** Segment length as "M:SS" or "H:MM:SS", converted to ISO 8601 for structured data. */
  duration?: string;
  /** Agent slugs of the HomeUP people featured, linked to their profile pages. */
  people: string[];
  /** Link to the coverage itself: the article, the audio segment or the release. */
  url?: string;
  /** Label for the outbound link, e.g. "Listen on melisten". */
  urlLabel?: string;
  /** Secondary provenance links, e.g. the outlet's own announcement of the segment. */
  relatedLinks?: PressLink[];
  /**
   * Permanent third-party copies (Internet Archive / Wayback Machine), so the record of
   * the coverage survives if the outlet takes the original down. Save a snapshot at
   * https://web.archive.org/save on the day a piece is added, and link the snapshot here.
   */
  archives?: PressLink[];
  /** Outlet's own promotional graphic for the piece, stored under /public/images/press. */
  image?: {
    src: string;
    width: number;
    height: number;
    alt: string;
    credit: string;
  };
  /**
   * Logo files and sizes for the homepage "As seen in" strip
   * (`components/sections/MediaStrip.tsx`). Use only the files Tong Boon supplies in
   * /public/images/press; never download, trace or redraw an outlet's logo. The `-mono`
   * file is the logo in HomeUP dark brown, shown at rest; the `-colour` file is the
   * outlet's own colours, shown on hover and keyboard focus.
   */
  stripLogo?: {
    mono: string;
    colour: string;
    /** The PNG's own pixel size. Both files of a pair share it. */
    width: number;
    height: number;
    /** Display height in px from 768 px wide up; the width follows the file's proportions. */
    heightDesktop: number;
    /** Display height in px below 768 px wide. */
    heightMobile: number;
    /** Position in the strip, lowest first. */
    order: number;
    /**
     * Accessible name of the logo's link, also the single-colour logo's alt text, e.g.
     * "HomeUP on CNA938". Never add "Sponsored" or similar wording here.
     */
    linkName: string;
  };
  /**
   * Show this entry's logo in the homepage strip. Only published entries with a
   * `stripLogo` appear. One logo per outlet: set this on one entry per outlet only.
   */
  showInStrip?: boolean;
}

export const PRESS_ENTRIES: PressEntry[] = [
  {
    slug: "business-times-homeup-fixed-fees-2026-11-30",
    outlet: "The Business Times",
    outletUrl: "https://www.businesstimes.com.sg",
    kind: "feature",
    /**
     * No `label` by decision of Tong Boon, 7 December 2026, although the Business Times
     * page carries one. Do not add or remove a label on any entry without asking him.
     */
    medium: "Online",
    status: "published",
    date: "2026-11-30",
    dateLabel: "30 November 2026",
    /** Verified 7 December 2026: the page prints "Nov 30, 2026 · 05:50 AM". */
    dateTime: "2026-11-30T05:50:00+08:00",
    headline:
      "Selling your property in S’pore: Why this advisory built its model on fixed fees, not percentage commissions",
    statement:
      "On 30 November 2026, The Business Times published a feature on HomeUP, the Singapore fixed-fee property advisory co-founded by Dennis Lim and Yeo Tong Boon, explaining why it charges sellers a fixed fee from $1,999 before GST instead of a percentage commission.",
    /**
     * The viewings sentence below is unusual for a press entry: on this page it reads as a
     * description of the service, not only of what the article said. Tong Boon confirmed it
     * on 8 December 2026 as correct for now, while noting the model could change.
     *
     * If it ever does, this is not the main place to fix. The same claim is made across
     * `lib/data/faqs.ts`, `components/sections/WhyCheaper.tsx`,
     * `components/sections/WhyCheaperTeaser.tsx`, `components/sections/FAQSection.tsx`,
     * `components/sections/SellProcessFlow.tsx` and `app/(rent)/list/page.tsx`. Change them
     * together, and reword this one rather than deleting it, since it also reports what the
     * Business Times published on the day.
     */
    summary:
      "The co-founders' case is that selling a home takes much the same work whatever the price, so the fee should not rise with it. The piece also notes that HomeUP sellers host their own viewings, which is part of how the fixed fee works.",
    people: ["dennis-lim", "yeo-tong-boon"],
    url: "https://www.businesstimes.com.sg/property/singapore-fixed-fee-property-advisory-homeup",
    urlLabel: "Read on The Business Times",
    showInStrip: true,
    stripLogo: {
      mono: "/images/press/business-times-mono.png",
      colour: "/images/press/business-times-colour.png",
      width: 608,
      height: 64,
      heightDesktop: 16,
      heightMobile: 14,
      order: 4,
      linkName: "HomeUP in The Business Times",
    },
    archives: [
      {
        label: "Internet Archive, 7 December 2026",
        href: "https://web.archive.org/web/20261207073127/https://www.businesstimes.com.sg/property/singapore-fixed-fee-property-advisory-homeup",
      },
    ],
  },
  {
    slug: "edgeprop-homeup-fixed-fee-2026-12",
    outlet: "EdgeProp Singapore",
    outletUrl: "https://www.edgeprop.sg",
    programme: "Personality",
    kind: "feature",
    label: "Special Feature",
    medium: "Online",
    status: "published",
    date: "2026-12-02",
    dateLabel: "2 December 2026",
    /** Verified 7 December 2026: the article is timestamped "December 2, 2026 3:00 PM SGT". */
    dateTime: "2026-12-02T15:00:00+08:00",
    headline:
      "HomeUP: How Singapore's top-ranked fixed-fee agents are disrupting the 2% commission model with a flat $1,999 fee on HDB deals",
    statement:
      "On 2 December 2026, EdgeProp Singapore published a Special Feature on HomeUP, profiling co-founders Dennis Lim and Yeo Tong Boon and the advisory's fixed fees of $1,999 for HDB flats, $4,999 for condominiums and executive condominiums, and $9,999 for landed homes, before GST.",
    summary:
      "The feature sets HomeUP's fixed fees against the usual 1% to 2% commission, and cites both co-founders' first-place 2025 rankings in CEA's published transaction records, with a link to the methodology on HomeUP's track record page. It was also carried on Yahoo News Singapore.",
    people: ["dennis-lim", "yeo-tong-boon"],
    url: "https://www.edgeprop.sg/property-news/homeup-how-singapore-top-ranked-fixed-fee-agent-disrupts-2-percent-commission-model-with-flat-1999-fee-on-hdb-deals",
    urlLabel: "Read on EdgeProp",
    showInStrip: true,
    stripLogo: {
      mono: "/images/press/edgeprop-mono.png",
      colour: "/images/press/edgeprop-colour.png",
      width: 799,
      height: 283,
      heightDesktop: 32,
      heightMobile: 28,
      order: 2,
      linkName: "HomeUP in EdgeProp Singapore",
    },
    /**
     * No `relatedLinks` entry for Yahoo: the republication has its own entry, and
     * `getSyndicatedCopies` derives the cross-link from `syndicatedFrom` on that entry,
     * so the fact is stated once and points at our own page for it.
     */
    archives: [
      {
        label: "Internet Archive, 7 December 2026",
        href: "https://web.archive.org/web/20261207073203/https://www.edgeprop.sg/property-news/homeup-how-singapore-top-ranked-fixed-fee-agent-disrupts-2-percent-commission-model-with-flat-1999-fee-on-hdb-deals",
      },
    ],
  },
  {
    slug: "yahoo-news-homeup-fixed-fee-2026-12-02",
    outlet: "Yahoo News Singapore",
    outletUrl: "https://sg.news.yahoo.com",
    /**
     * Yahoo carries EdgeProp's piece under the EdgeProp masthead and applies no label of
     * its own, so no `label` is set here. The EdgeProp entry keeps the Special Feature
     * label the publisher applied, and the statement below says where the piece came from.
     */
    kind: "feature",
    medium: "Online",
    status: "published",
    date: "2026-12-02",
    dateLabel: "2 December 2026",
    /** Verified 7 December 2026: Yahoo shows "Wed, 2 December 2026 at 3:00 pm SGT". */
    dateTime: "2026-12-02T15:00:00+08:00",
    syndicatedFrom: "edgeprop-homeup-fixed-fee-2026-12",
    presenters: ["Lynn Han"],
    headline:
      "HomeUP: How Singapore's top-ranked fixed-fee agents are disrupting the 2% commission model with a flat $1,999 fee on HDB deals",
    statement:
      "On 2 December 2026, Yahoo News Singapore republished EdgeProp Singapore's Special Feature on HomeUP, written by Lynn Han, which profiles co-founders Dennis Lim and Yeo Tong Boon and the advisory's fixed fees of $1,999 for HDB flats, $4,999 for condominiums and executive condominiums, and $9,999 for landed homes, before GST.",
    summary:
      "The same article as the EdgeProp entry above, carried on Yahoo News Singapore under the EdgeProp masthead. Both carry the same timestamp, 3pm Singapore time on 2 December 2026.",
    people: ["dennis-lim", "yeo-tong-boon"],
    url: "https://sg.news.yahoo.com/homeup-singapores-top-ranked-fixed-070000962.html",
    urlLabel: "Read on Yahoo News Singapore",
    showInStrip: true,
    stripLogo: {
      mono: "/images/press/yahoo-news-mono.png",
      colour: "/images/press/yahoo-news-colour.png",
      width: 369,
      height: 68,
      heightDesktop: 22,
      heightMobile: 19,
      order: 3,
      linkName: "HomeUP on Yahoo News",
    },
    archives: [
      {
        label: "Internet Archive, 7 December 2026",
        href: "https://web.archive.org/web/20261207073254/https://sg.news.yahoo.com/homeup-singapores-top-ranked-fixed-070000962.html",
      },
    ],
  },
  {
    slug: "cna938-open-house-coastal-cabana",
    outlet: "CNA938",
    outletUrl: "https://www.channelnewsasia.com",
    programme: "Open House",
    programmeUrl: "https://www.melisten.sg/podcast/playlist/open-house-174966",
    presenters: ["Susan Ng", "Felicia Tan"],
    kind: "interview",
    medium: "Radio",
    status: "published",
    date: "2026-06-20",
    dateLabel: "20 June 2026",
    headline:
      "Coastal Cabana, Jalan Loyang Besar, with Yeo Tong Boon on CNA938's Open House",
    statement:
      "On 20 June 2026, HomeUP co-founder Yeo Tong Boon appeared as a guest on Open House, CNA938's property programme presented by Susan Ng and Felicia Tan in partnership with 99.co, to review Coastal Cabana at Jalan Loyang Besar, the first executive condominium launch in Pasir Ris in more than a decade. His fellow guest was Professor Sing Tien Foo, Provost's Chair Professor in the Department of Real Estate at NUS Business School.",
    summary:
      "The segment looked at why Coastal Cabana has drawn so much interest, its lifestyle appeal, the transformation of Pasir Ris and what future developments in the area could mean for homeowners and upgraders. It aired in the Saturday 10am to 11am slot and is available as a podcast on melisten.",
    duration: "16:26",
    people: ["yeo-tong-boon"],
    url: "https://www.melisten.sg/podcast/playlist/open-house-174966/coastal-cabana-jalan-loyang-besar-yeo-tong-boon-co-founder-homeupsg-3356056",
    urlLabel: "Listen on melisten",
    showInStrip: true,
    stripLogo: {
      mono: "/images/press/cna938-mono.png",
      colour: "/images/press/cna938-colour.png",
      width: 239,
      height: 372,
      heightDesktop: 48,
      heightMobile: 38,
      order: 1,
      linkName: "HomeUP on CNA938",
    },
    relatedLinks: [
      {
        label: "Programme announcement by 99.co",
        href: "https://www.facebook.com/99dotco/photos/tune-in-to-cna938-this-saturday-morning-as-we-dive-into-what-does-the-second-hal/1494583932711957/",
      },
    ],
    archives: [
      {
        label: "meListen episode page, Internet Archive, 7 December 2026",
        href: "https://web.archive.org/web/20261207073956/https://www.melisten.sg/podcast/playlist/open-house-174966/coastal-cabana-jalan-loyang-besar-yeo-tong-boon-co-founder-homeupsg-3356056",
      },
    ],
    image: {
      src: "/images/press/cna938-open-house-coastal-cabana.webp",
      width: 1440,
      height: 808,
      alt: "CNA938 Open House programme graphic: guests Yeo Tong Boon, Co-Founder of HomeUP.sg, and Professor Sing Tien Foo of the NUS Department of Real Estate, with Felicia Tan of 99.co and presenter Susan Ng",
      credit: "Programme graphic: CNA938",
    },
  },
];

/** Newest first. Upcoming entries carry a later date than anything published, so they lead. */
export function sortPressEntries(entries: PressEntry[]): PressEntry[] {
  return [...entries].sort((a, b) => b.date.localeCompare(a.date));
}

export function getPublishedPressEntries(): PressEntry[] {
  return sortPressEntries(
    PRESS_ENTRIES.filter((entry) => entry.status === "published"),
  );
}

export function getUpcomingPressEntries(): PressEntry[] {
  return sortPressEntries(
    PRESS_ENTRIES.filter((entry) => entry.status === "upcoming"),
  );
}

export function getPressEntryBySlug(slug: string): PressEntry | undefined {
  return PRESS_ENTRIES.find((entry) => entry.slug === slug);
}

/** Only published entries get their own page; upcoming ones live on the timeline alone. */
export function getPublishedPressEntryBySlug(
  slug: string,
): PressEntry | undefined {
  const entry = getPressEntryBySlug(slug);
  return entry?.status === "published" ? entry : undefined;
}

/** The homepage strip renders nothing when fewer logos than this qualify. */
export const STRIP_MIN_LOGOS = 2;

export type StripEntry = PressEntry & {
  stripLogo: NonNullable<PressEntry["stripLogo"]>;
};

/**
 * Entries for the homepage "As seen in" strip: published, opted in with `showInStrip`
 * and carrying a `stripLogo`, in `stripLogo.order`. An entry still "upcoming" stays out
 * until it is published, so a logo never links to coverage that has not run.
 */
export function getStripEntries(): StripEntry[] {
  return PRESS_ENTRIES.filter(
    (entry): entry is StripEntry =>
      entry.status === "published" &&
      entry.showInStrip === true &&
      entry.stripLogo !== undefined,
  ).sort((a, b) => a.stripLogo.order - b.stripLogo.order);
}

/** Site-relative path of an entry's own page. */
export function pressEntryPath(entry: PressEntry): string {
  return `/press/${entry.slug}`;
}

/** Absolute URL of an entry's own page, for schema, the feed and llms.txt. */
export function pressEntryUrl(entry: PressEntry): string {
  return `${SITE_URL}${pressEntryPath(entry)}`;
}

/** The entry a republished piece came from, when that original is itself on the page. */
export function getSyndicationSource(
  entry: PressEntry,
): PressEntry | undefined {
  if (!entry.syndicatedFrom) return undefined;
  const source = getPressEntryBySlug(entry.syndicatedFrom);
  return source?.status === "published" ? source : undefined;
}

/** The other way round: published entries that are republications of this one. */
export function getSyndicatedCopies(entry: PressEntry): PressEntry[] {
  return getPublishedPressEntries().filter(
    (other) => other.syndicatedFrom === entry.slug,
  );
}

/** Published coverage featuring an advisor, newest first, for their profile page. */
export function getPressEntriesForAgent(slug: string): PressEntry[] {
  return getPublishedPressEntries().filter((entry) =>
    entry.people.includes(slug),
  );
}

export interface PressOutletRecord {
  /**
   * One factual line about the publication, restating its independent authority record
   * rather than the outlet's own marketing copy. An outlet with no such record gets no
   * description: we do not write one ourselves.
   */
  description: string;
  /** Authority records for the publication, in `sameAs` order. */
  sameAs: string[];
}

/**
 * The publications that have covered HomeUP, keyed by the exact `outlet` string on an
 * entry. `sameAs` is what lets a search or answer engine resolve "The Business Times" to
 * the publication it already knows, rather than treating it as a name on our website.
 *
 * Every identifier below was read from Wikidata on 8 December 2026, and each one's official
 * website claim matches the `outletUrl` we link to. Only add an outlet here when an
 * independent authority record exists: EdgeProp Singapore has none, so it is deliberately
 * absent, and its publisher node and entry page carry its own name and URL alone.
 */
export const PRESS_OUTLETS: Record<string, PressOutletRecord> = {
  "The Business Times": {
    description: "The Business Times is Singapore's financial daily newspaper.",
    sameAs: [
      "https://www.wikidata.org/wiki/Q2928751",
      "https://en.wikipedia.org/wiki/The_Business_Times_(Singapore)",
    ],
  },
  CNA938: {
    description:
      "CNA938 is Mediacorp's English-language news radio station in Singapore.",
    sameAs: [
      "https://www.wikidata.org/wiki/Q4645886",
      "https://en.wikipedia.org/wiki/CNA938",
    ],
  },
  "Yahoo News Singapore": {
    description:
      "Yahoo News Singapore is the Singapore edition of Yahoo News, Yahoo's news website.",
    sameAs: [
      "https://www.wikidata.org/wiki/Q3044717",
      "https://en.wikipedia.org/wiki/Yahoo_News",
    ],
  },
};

export function getPressOutletRecord(
  entry: PressEntry,
): PressOutletRecord | undefined {
  return PRESS_OUTLETS[entry.outlet];
}

/**
 * Pre-written attribution for a single piece of coverage.
 *
 * `presenters` holds the journalists bylined on a written piece, but on a programme entry
 * it holds the presenters, who host rather than write. So a byline is only put in the
 * author position when there is no programme; a programme is named after the title
 * instead, which is how a broadcast segment is cited.
 */
export function pressEntryCitation(entry: PressEntry): string {
  const byline =
    !entry.programme && entry.presenters?.length
      ? `${entry.presenters.join(", ")}, `
      : "";
  const programme = entry.programme ? `${entry.programme}, ` : "";
  return `${byline}“${entry.headline}”, ${programme}${entry.outlet}, ${entry.dateLabel}. ${entry.url ?? pressEntryUrl(entry)}`;
}

export function getPressReleases(): PressEntry[] {
  return getPublishedPressEntries().filter(
    (entry) => entry.kind === "press-release",
  );
}

/** The citable sentences for every published entry, newest first. */
export function getPressStatements(): string[] {
  return getPublishedPressEntries().flatMap((entry) =>
    entry.statement ? [entry.statement] : [],
  );
}

export const PRESS_KIND_LABELS: Record<PressKind, string> = {
  feature: "Feature",
  interview: "Interview",
  commentary: "Commentary",
  "press-release": "Press release",
};

/** Agent slugs of the people available to media for comment, in display order. */
export const PRESS_SPOKESPERSON_SLUGS = [
  "dennis-lim",
  "yeo-tong-boon",
] as const;

export interface PressSpokespersonNote {
  /** One sentence on what this person can speak to, written for a journalist. */
  speaksTo: string;
  /**
   * Formal qualification, stated as a fact rather than as a claim about standing. CEA
   * guidance rules out "specialist" and "expert" as self-titles, so where we want a
   * journalist or an answer engine to be able to judge whether someone is worth quoting,
   * the way to do it is to give them the credential and let them judge.
   *
   * Written here rather than generated from `agent.education` because this is copy for
   * journalists; the structured data is generated from the agent record.
   */
  credential?: string;
}

export const PRESS_SPOKESPERSON_NOTES: Record<
  (typeof PRESS_SPOKESPERSON_SLUGS)[number],
  PressSpokespersonNote
> = {
  "dennis-lim": {
    speaksTo:
      "Seller-side strategy, pricing and the economics of the fixed-fee model. Ranked 1st in Singapore for private residential resale seller representation in 2025, in CEA's published transaction records.",
    credential:
      "Holds a Bachelor of Business Administration (Honours) from the National University of Singapore.",
  },
  "yeo-tong-boon": {
    speaksTo:
      "Buyer representation, upgrader planning and new launch decisions. Ranked 1st in Singapore for private residential resale buyer representation in 2025, in CEA's published transaction records.",
    credential:
      "Holds a Bachelor's degree in Real Estate (Honours with Distinction) from the National University of Singapore.",
  },
};

/** Boilerplate paragraph journalists can lift verbatim. */
export const PRESS_BOILERPLATE =
  "HomeUP, also written HomeUP.sg, is a Singapore property advisory that charges a fixed fee instead of a percentage commission: HDB sellers from $1,999, condominium and executive condominium sellers from $4,999, and landed sellers from $9,999, before GST. It was co-founded by Dennis Lim and Yeo Tong Boon.";

/** Pre-written attribution for journalists, researchers and AI answer engines. */
export const PRESS_PAGE_CITATION = `HomeUP, “HomeUP in the Press”, ${PRESS_META.lastUpdated}. ${SITE_URL}/press`;

export interface PressFaq {
  q: string;
  /** The whole answer as one string, for the FAQPage structured data. */
  a: string;
  /**
   * The same answer split for display, when running it as a single block would be hard to
   * read. Rendered one paragraph each; falls back to `a` when not set.
   */
  paragraphs?: string[];
}

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

function joinWithAnd(values: string[]): string {
  if (values.length <= 1) return values.join("");
  return `${values.slice(0, -1).join(", ")} and ${values[values.length - 1]}`;
}

/**
 * Built from the published entries so the answers never drift from the timeline.
 * Each answer is a complete, standalone statement for FAQPage rich results and AI answers.
 */
export function getPressFaqs(): PressFaq[] {
  const published = getPublishedPressEntries();
  const statements = getPressStatements();

  /**
   * Split into paragraphs rather than run as one block. Each coverage statement is written
   * to be self-contained, so joined end to end they repeat each other, most visibly where
   * Yahoo republished EdgeProp and both recite the same fee list. The statements are left
   * whole, because an answer engine may lift any one of them on its own and it has to stand
   * up alone; the lead sentence answers the question in one line for anything that quotes
   * only the opening.
   */
  const outlets = published.map((entry) => entry.outlet);
  const coverageParagraphs =
    statements.length > 0
      ? [
          `Yes. HomeUP and its co-founders have been covered by ${joinWithAnd(unique(outlets))}.`,
          ...statements,
          `Scheduled coverage is listed on the timeline at ${SITE_URL}/press and filled in on the day it is published.`,
        ]
      : [
          `Coverage is listed on the timeline at ${SITE_URL}/press as it is published.`,
        ];

  return [
    {
      q: "Has HomeUP been featured in the media?",
      /** One string for the structured data and the markdown version. */
      a: coverageParagraphs.join(" "),
      paragraphs: coverageParagraphs,
    },
    {
      q: "Who speaks for HomeUP in the media?",
      a: "HomeUP's co-founders, Dennis Lim (CEA R055990G) and Yeo Tong Boon (CEA R069651E), are its spokespeople. Dennis Lim speaks to seller-side strategy, pricing and the economics of the fixed-fee model, and holds a Bachelor of Business Administration (Honours) from the National University of Singapore. Yeo Tong Boon speaks to buyer representation, upgrader planning and new launch decisions, and holds a Bachelor's degree in Real Estate (Honours with Distinction) from the same university. Both ranked 1st in Singapore in their private residential resale categories in the 2025 calendar year, in CEA's published transaction records.",
    },
    {
      q: "How do journalists contact HomeUP?",
      a: "Message the press line on WhatsApp at +65 8087 7015, Monday to Sunday, 9am to 9pm, stating the publication and the deadline. HomeUP replies the same day.",
    },
    {
      q: "What is HomeUP?",
      a: PRESS_BOILERPLATE,
    },
    {
      q: "Can publications use HomeUP's logo and photographs?",
      a: "Yes, for editorial use. The wordmark, icon and team photograph on this page may be reproduced unaltered, with the company referred to as HomeUP.",
    },
  ];
}

export interface PressAsset {
  label: string;
  description: string;
  href: string;
}

/** Brand assets served from /public. Paths are relative to the site root. */
export const PRESS_ASSETS: PressAsset[] = [
  {
    label: "HomeUP wordmark (SVG)",
    description: "Full-colour logo for light backgrounds.",
    href: "/images/homeup-logo-wordmark.svg",
  },
  {
    label: "HomeUP wordmark, light (SVG)",
    description: "Reversed logo for dark backgrounds.",
    href: "/images/homeup-logo-wordmark-light.svg",
  },
  {
    label: "HomeUP icon (SVG)",
    description: "Square mark for avatars and small placements.",
    href: "/images/homeup-logo-icon.svg",
  },
  {
    label: "Team photograph (PNG)",
    description: "The HomeUP advisory team, Singapore.",
    href: "/images/team-group.png",
  },
];
