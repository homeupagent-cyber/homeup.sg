# Brief: Buyer and HDB track record pages

Two new public pages on homeup.sg, built from two approved designs:

| Page | What it proves | Approved design | Data file |
|---|---|---|---|
| **Private property buyers** | Tong Boon's private condo and EC buyer record: 56 homes, #1 rankings, 20 districts | `reference/private-buyers.reference.html` | `data/private-buyers-track-record.json` |
| **HDB track record** | Sellers and buyers combined: 74 HDB resale deals since 2025, top 0.5% of agents, 21 towns | `reference/hdb.reference.html` | `data/hdb-track-record.json` |

Copy everything in this folder into `docs/briefs/track-record-pages/` in the repo first, so the brief, references and data sit together.

The reference files are design canvas exports (`.dc.html`). Treat them as the approved layout and copy, not as code to reuse: rebuild each page in the site's own stack (Next.js 14 App Router, React, Tailwind, existing components). Ignore `support.js`, `<x-dc>`, `<helmet>`, `<sc-for>`, `<sc-if>` and the `data-dc-script` block; the HDB reference's lists come from the script's `DATA`, which is the same data as `data/hdb-track-record.json`.

---

## 1. Controls (same as every brief)

1. **Stage 0: stop before editing.** Do the checks in section 2, report your plan, and wait for a go-ahead.
2. **No database writes.** All content lives in data files in the repo (`lib/data/`). No Supabase tables, no migrations.
3. **No merging.** One branch and one pull request per page, against `master`, then stop. Tong Boon checks each Vercel preview and merges.

## 2. Stage 0: what to check and report

1. **Existing track record work.** Read `docs/briefs/2026-08-21-track-record-page.md`, `lib/data/track-record.ts` and whatever route renders it (search `app/` for "track-record"). Report: does a `/track-record` page exist, is it merged, and what does it show today (founders' rankings, HDB 2025 section, fee model)?
2. **Proposed routes.** Recommended: `/track-record/private-buyers` and `/track-record/hdb`, with the existing track record page linking to both. If the current page structure suggests better routes, propose them. Do not move or rename any route that is already live.
3. **Navigation.** Propose where links go (track record page, Buy pages, HDB selling page, footer Company column). Do not add main-menu items without approval.
4. **Shared pieces you will reuse.** Name the existing components for: section headers, the WhatsApp enquiry button, stat tiles, and the page footer/disclaimer. Use the site's real WhatsApp button and link everywhere the references show "WhatsApp Us" (the references use `href="#"` placeholders).
5. **Licence line.** Both references end their footnote with "C&H Properties Pte Ltd, Licence L3007139C." The Record Sales briefs ban that line on record pages. Report what the existing track record page does and follow the same convention on these two pages. Flag it at Stage 0 so Tong Boon can confirm.
6. **List any TODO facts** you cannot find in this folder.

Then stop and wait.

## 3. Page 1: Private property buyers

Rebuild `reference/private-buyers.reference.html`, section by section, with the copy exactly as written there:

1. **Hero:** "56 private homes bought. / Every one on public record." with the intro, WhatsApp button and "No commitment · Free 30-min planning session". Right side: the #1 ranking card (out of about 6,100 active agents, 12 months to June 2026).
2. **Dark proof strip:** 56 purchases, $102.71M secured, 20 districts.
3. **Standout purchases:** "Chosen as homes. Growing in value too." The ranked list of 12 from `standoutPurchases` (rank, project, segment, district, month bought, price paid, indicative growth %, est. now with asterisk, and the green progress bar scaled to the top entry).
4. **Bought to live in:** the mint section with its three cards (The right home, A fair price, A clear exit).
5. **Across Singapore:** "20 of 28 districts." The two #1 claims box (from `rankings[1]` and `rankings[2]`, with the source line), then 28 district tiles from `districtTiles`: green with the count where `purchases > 0`, grey dashed otherwise.
6. **Every project, by name:** chips from `projects`.
7. **Dark call to action** and the **footnote** exactly as in the reference (it explains the indicative growth method and that highlights are selected from 56, with how many could be marked and how many are up).

The district claims were re-checked on 15 Dec 2026 to Oct 2026, the latest complete CEA month. The reference and the JSON carry these numbers (11,246 agents and 5,921 agents). Use the JSON, never older figures from chat or other docs.

## 4. Page 2: HDB track record (sellers and buyers)

Rebuild `reference/hdb.reference.html`, section by section:

1. **Hero:** "74 HDB deals since 2025. / Every one on public record." Right side: the "Top 0.5% of agents for HDB resale deals" card with the sold/bought split bar (50 sold, 24 bought; widths 67.6% and 32.4%) and the ranking detail line.
2. **Dark proof strip:** #34 of 11,603 for seller deals, 21 towns (top 0.2%), 44 HDB deals in 2026 so far.
3. **Both sides of the table:** the seller panel (50 flats sold, Top 0.4%) and buyer panel (24 flats bought, Top 1.2%), three points each, then the dark "Selling to buy?" strip.
4. **Across Singapore:** 26 HDB town tiles from `towns`: green with "N sold" and "N bought" pills where either is above 0, grey dashed otherwise.
5. **The full record:** two year cards (2026 to Nov: 28 sold, 16 bought; 2025: 22 sold, 8 bought), each row date, town and a Sold or Bought tag, from `deals`.
6. **Call to action** and **footnote** exactly as in the reference.

**Two periods on this page, on purpose.** The deal counts and the full record come from the CEA public register and run to Nov 2026. The rankings use the data.gov.sg dataset only to Oct 2026: Nov 2026 is still incomplete, because HDB deals only reach CEA records after the whole sale completes (private deals are recorded when the OTP is exercised). Keep both periods exactly as the copy states them. Percentages are rounded up, never down (see `roundingRule` in the JSON).

## 5. Data files

- Convert each JSON in `data/` to a typed module: `lib/data/track-record-private-buyers.ts` and `lib/data/track-record-hdb.ts` (export the object with a TypeScript type). Keep `asOf`.
- Compute display values (counts per year, tile states, bar widths) from the data at build time, not by hand, so a later refresh is a data-only change.
- Do not add these numbers to `lib/data/track-record.ts` unless Stage 0 shows the existing page reads its figures from there; if so, propose how to share them.

## 6. SEO, AEO and structured data

- `generateMetadata`: titles "Private Property Buyer Track Record | HomeUP" and "HDB Track Record: Sellers and Buyers | HomeUP"; write a one-sentence meta description for each from the hero copy.
- One AI-quotable sentence near the top of each page (visible text, not hidden), for example: "From January 2025 to October 2026, Tong Boon ranked in the top 0.5% of Singapore agents for HDB resale deals, with 74 HDB resale deals listed on his CEA public register since 2025." Propose the private page's sentence at Stage 0.
- Structured data: `BreadcrumbList` (Home > Track record > page). An `ItemList` of the deal records is optional; propose it at Stage 0. Do not invent schema types or fields.
- Add both pages to `app/sitemap.ts` and `public/llms.txt`.
- Everything, including every record row and footnote, must be in the server-rendered HTML.

## 7. Wording rules (non-negotiable)

- HomeUP is a **property advisory**, never an "agency". No "specialist" or "expert". `npm run check:cea-terminology` must pass.
- Copy comes from the references word for word. If something reads wrong, flag it in the pull request rather than rewriting it.
- No em dashes (Unicode U+2014) anywhere in copy.
- Every ranking keeps its period, denominator and source exactly as written.
- "Past results do not guarantee future prices." stays in the HDB footnote; add the same line to the private page footnote.
- No other agents' or competitors' names.

## 8. Design notes

Match homeup.sg: Plus Jakarta Sans (800 for headings, tight tracking), ink `#1E1812`, greens `#009A44` / `#007A36`, mint `#F0FAF4`, borders `#E8E3DB`, muted text `#6B5F52` / `#4E4439`, dark panels `#1E1812` with `#0F3D24` / `#7EE2A8` pills, radius 16 to 20, pill buttons. Map these to the existing Tailwind tokens where they exist rather than hard-coding hex values. Both pages must work at 375px: hero stacks, proof strips become single columns, tile grids wrap, the record lists stay readable.

## 9. Build order

1. Pull request 1: HDB track record page.
2. Pull request 2: Private buyers page, reusing PR 1's components where they fit.
3. Internal links and navigation only as approved at Stage 0 (can be part of PR 2).

Stop after each pull request.

## 10. Checks before each pull request

1. `npx tsc --noEmit`, `npx next lint` and `npm run check:cea-terminology` pass.
2. Fetch the built HTML with JavaScript off: every heading, number, record row, tile and footnote is present.
3. Search the built HTML for: "agency", "specialist", "expert", U+2014, `href="#"`. No matches (the WhatsApp buttons must point at the real link).
4. Spot-check against the JSON: HDB page shows 74 deals, 50 sold, 24 bought, 21 towns, 26 town tiles, 74 record rows (44 in 2026, 30 in 2025); private page shows 56 homes, 12 standout rows, 28 district tiles (20 green), 50 project chips.
5. Desktop and 375px mobile screenshots of both pages in the pull request description.
