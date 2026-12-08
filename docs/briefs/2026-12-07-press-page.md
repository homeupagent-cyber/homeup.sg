# Brief: Press page (homeup.sg/press)

Status: **built** in PR #44 (`feat/press-page`). This brief records what the page is, the rules it follows, and how to add new coverage. Use it for any future change to the press page.

## Terminology: non-negotiable

- HomeUP is a **property advisory**, not an agency. Never describe HomeUP as an "agency". "C & H Properties Pte Ltd" is the licensed estate agency HomeUP operates under; that is the only correct use of the word.
- Do not use "specialist" or "expert" as self-titles (CEA guidance).
- Run `npm run check:cea-terminology` before committing. It must pass.

## Controls for any Claude Code session working from this brief

1. **Stage 0: stop before editing.** Read this brief, `lib/data/press.ts` and `components/sections/PressContent.tsx`, then report back what you plan to change and wait for a go-ahead.
2. **No database writes.** The press page has no database. All content lives in `lib/data/press.ts`.
3. **No merging.** Open or update a pull request against `master` and stop. Tong Boon checks the Vercel preview and merges.

## What the page is

- Routes: `app/(public)/press/page.tsx` (the hub), `app/(public)/press/[slug]/page.tsx` (one page per published piece), `app/(public)/press/feed.xml/route.ts` (RSS).
- Content in `components/sections/PressContent.tsx` and `components/sections/PressEntryContent.tsx`, sharing `components/sections/PressShared.tsx`. All data in `lib/data/press.ts`.
- Linked from: About dropdown (navbar), footer Company column, About page, each advisor's profile ("<name> in the media", derived from `people`), `app/sitemap.ts`, `public/llms.txt`, `.well-known/api-catalog`.
- Hub sections: coverage timeline (newest first, upcoming items at the top as dashed cards), spokespeople, media kit (boilerplate, facts for citation, brand assets), FAQ, media enquiries (WhatsApp).
- Entry page sections: the citable statement, who is featured and what they speak to, the publication and its authority records, permanent copies, a ready-made citation, boilerplate, and the rest of the coverage.
- Structured data (`lib/seo/schema.ts`): `pressPageSchema` builds CollectionPage + ItemList + a NewsArticle or PodcastEpisode per entry; `pressEntryPageSchema` builds the ItemPage for one entry. A coverage node keeps the same `@id` (`/press#<slug>`) on both pages, because it is one piece of coverage described twice, and `mainEntityOfPage` names the entry page as the one about it. Advisors' Person nodes carry `subjectOf` on `/press`, on the entry pages and on their own profile pages.
- Markdown version for AI agents, for both `/press` and `/press/<slug>`: `lib/agent-discovery/markdown-negotiation.ts`.

### Why there is a page per entry

An anchor such as `/press#cna938-...` is almost always collapsed to `/press` when a search or
answer engine cites it, so every citation landed on one URL. A page per piece gives each one a
URL that can be cited for that piece alone, its own sitemap entry and its own markdown and feed
item. The pages are only worth having while they carry more than the timeline card does, so if a
section is ever stripped out of them, revisit whether they still earn their place.

## Coverage on the page (as of 7 December 2026)

| Date | Outlet | Label shown | Featuring | Archived copy |
|---|---|---|---|---|
| 2 Dec 2026 | EdgeProp Singapore | Special Feature | Dennis Lim, Yeo Tong Boon | Internet Archive 7 Dec 2026 |
| 2 Dec 2026 | Yahoo News Singapore | Feature, republished from EdgeProp, by Lynn Han | Dennis Lim, Yeo Tong Boon | Internet Archive 7 Dec 2026 |
| 30 Nov 2026 | The Business Times | Feature (the outlet's own label is not shown, see rule 2) | Dennis Lim, Yeo Tong Boon | Internet Archive 7 Dec 2026 |
| 20 Jun 2026 | CNA938 *Open House* (with 99.co) | Interview | Yeo Tong Boon (fellow guest: Prof Sing Tien Foo, NUS) | meListen page, Internet Archive 7 Dec 2026 |

The CNA938 card also shows CNA938's programme graphic (`public/images/press/cna938-open-house-coastal-cabana.webp`), credited "Programme graphic: CNA938".

## Rules for every entry

1. **Verifiable only.** Every entry needs a public link, or a copy Tong Boon has supplied. Do not write a headline, date or byline from memory or from the URL slug. Copy the headline exactly as the outlet published it.
2. **Labels are Tong Boon's call, per entry.** Where an outlet marks a piece as "Branded Content", "Special Feature", "Sponsored", "Partner content" or similar, do not copy or drop that label on your own. Ask him. Decision of 7 December 2026, replacing the earlier rule that always copied the outlet's label: EdgeProp's "Special Feature" is shown, The Business Times' label is not, even though the Business Times page still displays it. When a label is used, reproduce the outlet's exact wording and casing in the `label` field.
3. **Syndicated copies get their own entry, marked as republications.** Decision by Tong Boon, 7 December 2026, replacing the earlier rule that kept them as a `relatedLinks` item on the original. When another site republishes the same article (for example Yahoo News Singapore carrying EdgeProp), give it its own entry so the outlet is visible, and set `syndicatedFrom` to the original entry's slug. That prints "Republished from <outlet>" on the card, links the two, and emits `isBasedOn` in the structured data, so the same article is never presented as two separate pieces of coverage. Do not copy the original's `label` onto the republication unless the republishing outlet displays that label itself. Keep each outlet's archive snapshot on its own entry.
4. **Summaries in our own words.** Do not paste paragraphs from the article. No quote longer than 15 words, and at most one quote per article.
5. **Only claims we can back.** Rankings must match the track record page (`lib/data/track-record.ts`). Do not repeat figures from an article that HomeUP has not verified (team size, listing counts, response times, review counts, "1,000+ transactions").
6. **Archive on the day you add it.** Save the article at https://web.archive.org/save, then add the snapshot link to the entry's `archives` field. Facebook and some paywalled sites cannot be archived; keep a screenshot or saved copy in the company Google Drive instead.
7. **Images.** Only use images HomeUP owns, or the outlet's own promotional graphic for the piece, credited in `image.credit`. Never put the full article text or a screenshot of the full article on the site unless the outlet has given written reprint permission.
8. **Timestamps, where the outlet gives one.** Set `dateTime` to the outlet's own publication time with the Singapore offset, copied exactly, e.g. `"2026-11-30T05:50:00+08:00"`. It becomes `datePublished` in the structured data and the `pubDate` in the feed. This matters because a bare date can be read as UTC midnight: the Business Times article carries `2026-11-29T21:50Z` in its own metadata, so anything reading UTC dates it to 29 November while the outlet prints 30 November. Leave `dateTime` unset when the outlet publishes no time, as meListen does for the CNA938 episode; the date alone is then used.
9. **Outlets are identified, not just named.** `PRESS_OUTLETS` in `lib/data/press.ts` holds, per outlet, a one-line description and the `sameAs` authority records that let an engine resolve the publication to the entity it already knows. Add an outlet there only when an independent record exists, and read the identifier from Wikidata rather than guessing it: check that the record's official-website claim matches the `outletUrl` on the entry. Outlets without a record, such as EdgeProp Singapore, are deliberately absent and show their name and link alone. Never write the description from the outlet's own marketing copy.

## How to add a new piece of coverage

1. Collect from Tong Boon: link, exact headline, publication date, outlet label (if any), who is featured, and whether it was paid.
2. Add an object to the top of `PRESS_ENTRIES` in `lib/data/press.ts`. Required fields: `slug`, `outlet`, `outletUrl`, `kind`, `medium`, `status`, `date` (YYYY-MM-DD, or YYYY-MM if the day is unknown), `dateLabel`, `headline`, `statement` (one self-contained sentence an AI engine could quote), `summary`, `people` (agent slugs), `url`, `urlLabel`. Optional: `dateTime`, `label`, `programme`, `presenters`, `syndicatedFrom`, `duration`, `relatedLinks`, `archives`, `image`.
3. If the outlet is new and has an independent authority record, add it to `PRESS_OUTLETS` (see rule 9).
4. For coverage that is confirmed but not out yet, use `status: "upcoming"` and update it on the day it is published. Upcoming entries get no page of their own and stay out of the feed, the sitemap and the structured data until they are published.
5. Update `PRESS_META.lastUpdated` and `lastUpdatedIso`.
6. Nothing else needs editing by hand: the entry's page, sitemap URL, feed item, markdown version, the advisors' profile pages and the FAQ answer are all derived from the entry. Only `public/llms.txt` is written by hand, so add the new piece there too.
7. Run `npx tsc --noEmit`, `npx next lint`, and `npm run check:cea-terminology`. All must pass.
8. Run the site locally and check both the timeline card and the entry page, on desktop and on a phone-width screen.
9. Commit on a new branch, push, open a pull request against `master`, and stop.

## Open items

- Ask The Business Times and EdgeProp whether HomeUP may republish each article as a PDF. If yes, add a download button to each card.
- EdgeProp interview answers and photos supplied by Tong Boon can go on the EdgeProp card as HomeUP's own material.
- Keep private full copies (PDF or saved page) of every article in the company Google Drive.
- The 99.co Facebook announcement of the CNA938 episode could not be archived. Keep a screenshot in Google Drive.
