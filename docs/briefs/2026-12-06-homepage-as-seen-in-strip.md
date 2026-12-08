# Brief: "As seen in" logo strip on the homeup.sg homepage

- **Date:** 6 December 2026
- **Owner:** Yeo Tong Boon (approves the look and the final merge)
- **Save this file to:** `docs/briefs/2026-12-06-homepage-as-seen-in-strip.md`
- **Repo:** `homeupagent-cyber/homeup.sg`, default branch `master`
- **Approved design:** "Homepage strip v2" on the design canvas https://claude.ai/artifact/8dJYnLbF3duU4msxcnSq8Z (artboards "Homepage strip v2: flat row (desktop)" and "Homepage strip v2 on a phone")
- **Run after:** the Press page (`docs/briefs/2026-12-07-press-page.md`, merged to `master` on 8 December 2026 as `4d0a28c`). This strip reads the same press data and links to the Press page. The `2026-12-04-press-clippings.md` brief this line used to name was never added to the repo; the Press page work replaced it.

---

## 1. Goal

Add a slim strip directly under the homepage hero showing the logos of the media outlets HomeUP has appeared in. It should take very little height (about 85 px on desktop), so visitors reach the savings calculator quickly.

Outlets:

| Outlet | Slug on the Press page | Status | Logo files (supplied) |
|---|---|---|---|
| CNA938 | `cna938-open-house-coastal-cabana` | Published | `cna938-mono.png`, `cna938-colour.png` |
| EdgeProp Singapore | `edgeprop-homeup-fixed-fee-2026-12` | Published, 2 December 2026 | `edgeprop-mono.png`, `edgeprop-colour.png` |
| Yahoo News Singapore | `yahoo-news-homeup-fixed-fee-2026-12-02` | Published, 2 December 2026 (republishes the EdgeProp piece) | `yahoo-news-mono.png`, `yahoo-news-colour.png` |
| The Business Times | `business-times-homeup-fixed-fees-2026-11-30` | Published, 30 November 2026 | `business-times-mono.png`, `business-times-colour.png` |

Table corrected on 8 December 2026 against `lib/data/press.ts` on `master`; that file is the source of truth if the two ever disagree. A logo shows only when its Press entry is published. All four are published, so the strip launches with all four logos.

## 2. Non-negotiable rules

1. **No "Sponsored" labels.** Standing decision by Tong Boon (6 December 2026): no "Sponsored", "Paid", "Advertorial" or similar wording on the strip, in captions, accessible names, schema or `llms.txt`.
2. **Terminology (CEA).** HomeUP is a property **advisory**, never an "agency". No "specialist" or "expert" as self-titles. Run `npm run check:cea-terminology`.
3. **Logo files.** Use only the files Tong Boon puts in `public/images/press/`. Do **not** download logos from the internet, trace or redraw them. If a file is missing, show the outlet name in text in that slot and report it.
4. **Single source of truth.** The strip reads from `lib/data/press.ts`, the same data as the Press page. No second hard-coded list of outlets.
5. **Homepage only.** Do not add the strip to any other page in this build.

## 3. The design (match the canvas)

### Desktop and tablet (768 px and wider)

- **Position:** directly below `<Hero />` in `app/(public)/page.tsx`, above the savings calculator.
- **Container:** the same container as the hero (`max-w-[1200px]` with the hero's side padding), so the "As seen in" label lines up with the left edge of the hero headline.
- **Band:** white background, a 1 px line above and below in `#f3f0eb` (HomeUP `neutral-100`), vertical padding 20 px. No other background, no heading.
- **One row, left to right:**
  1. Label "As seen in": 14 px, weight 500, letter-spacing 0.04em, colour `#6b5f52` (`neutral-600`), no wrapping.
  2. A thin vertical divider: 1 px wide, 32 px tall, `#e8e3db` (`neutral-200`), 32 px gap either side.
  3. The logos in a **grid of equal-width columns, one column per visible logo**, each logo centred in its column, column gap 24 px. (Equal columns are what keep the narrow CNA938 logo from looking squeezed next to the divider. Do not use "space-between".)
- **Logo heights (width follows each file's proportions):**
  - CNA938: 48 px
  - EdgeProp: 32 px
  - Yahoo News: 22 px
  - The Business Times: 16 px

### Phone (below 768 px)

- Label "As seen in" centred on its own line: 12 px, weight 500, same colour.
- Logos in a **2 × 2 grid** below it (10 px top margin): two equal columns, each cell 40 px tall with the logo centred, row gap 10 px, column gap 16 px. Order: CNA938, EdgeProp on the first row; Yahoo News, The Business Times on the second. With an odd number of visible logos, centre the last one across both columns.
- Band padding 14 px top, 20 px sides, 16 px bottom; same lines above and below.
- **Logo heights:** CNA938 38 px, EdgeProp 28 px, Yahoo News 19 px, The Business Times 14 px.

### Colour behaviour: single colour, real colours on hover

- **At rest:** every logo shows its single-colour version (HomeUP dark brown `#342c23`, already baked into the `-mono.png` files) at 85% opacity.
- **On hover or keyboard focus (desktop):** that logo goes to 100% opacity and cross-fades to its `-colour.png` version over 250 ms. It fades back when the pointer or focus leaves.
- **How:** stack the two images in the same box (colour image on top at opacity 0). The colour image has `alt=""` and `aria-hidden="true"`; the mono image carries the alt text. CSS only, no JavaScript.
- Wrap the hover rule in `@media (hover: hover)` so phones never get stuck in colour after a tap. Phones always show single colour.
- Respect `prefers-reduced-motion`: swap instantly, no fade.
- Visible focus ring: 2 px HomeUP green `#009A44`, 8 px offset, rounded.

### Links

> **Changed 8 December 2026 by Tong Boon: the logos are not links.** They only turn colour on hover, with no click-through to `/press`. Because there is nothing to tab to, there is no keyboard focus state or focus ring either. Each single-colour logo's alt text is the outlet name. The original instructions below are kept for the record.

- Each logo links to its entry on the Press page: `/press#<slug>`, so visitors stay on homeup.sg and the Press page shows the full piece and the outbound link.
- Make sure each clipping on the Press page has `id="<slug>"` so the link lands on it. If the Press page is not live yet, report it in Stage 0.
- Accessible name for each link: "HomeUP on CNA938", "HomeUP in EdgeProp Singapore", "HomeUP on Yahoo News", "HomeUP in The Business Times".

## 4. Claude Code controls (every stage)

1. **Stage 0 first.** Read and report, change nothing, stop and wait.
2. **No database writes.**
3. **No merging and no pushes to `master`.** Branch, pull request, stop.
4. **No new npm packages.**
5. Do not touch `.env.local`, `next.config.mjs` caching rules, middleware or keys.
6. Report back in plain English. Tong Boon has no coding background.

## 5. Stage 0: investigate and report (no edits)

1. **Press work status.** Has the press-clippings work (`docs/briefs/2026-12-04-press-clippings.md`) been built? On which branch, and is it merged? Does `lib/data/press.ts` exist there, with the Yahoo News entry?
2. **Slugs.** List the exact slug of each of the four entries, and whether the Press page gives each clipping a matching `id`.
3. **Logo files.** List what is in `public/images/press/`. Confirm all eight files from section 6 are there and give each file's pixel width and height.
4. **Homepage.** Confirm the order in `app/(public)/page.tsx` and the exact container classes the hero uses, so the strip can match them.
5. **Proposed plan** in plain English: files to create or change, and the branch.

Then stop and wait.

## 6. Logo files Tong Boon supplies

Tong Boon puts these eight files into `public/images/press/` before Stage 1. They are trimmed, transparent PNGs made from the logos he provided:

```
cna938-mono.png           cna938-colour.png
edgeprop-mono.png         edgeprop-colour.png
yahoo-news-mono.png       yahoo-news-colour.png
business-times-mono.png   business-times-colour.png
```

Proportions (width ÷ height): CNA938 0.64, EdgeProp 2.82, Yahoo News 5.43, The Business Times 9.50. If official SVG versions arrive later, they can replace these files without code changes as long as the names stay the same (or the data file is updated).

## 7. Stage 1: data

Branch `feat/homepage-media-strip`, created from the press-clippings branch (or from `master` if that work is merged).

Add optional fields to `PressEntry` in `lib/data/press.ts`:

```ts
/** Logo files and sizes for the homepage "As seen in" strip. */
stripLogo?: {
  mono: string;          // e.g. "/images/press/cna938-mono.png"
  colour: string;        // e.g. "/images/press/cna938-colour.png"
  aspect: number;        // width ÷ height, from section 6
  heightDesktop: number; // px, from section 3
  heightMobile: number;  // px, from section 3
};
/** Show this entry in the homepage strip. Default false. */
showInStrip?: boolean;
```

Add `getStripEntries(): PressEntry[]`: entries with `status === "published"`, `showInStrip === true` and `stripLogo` set, in this fixed order: CNA938, EdgeProp, Yahoo News, The Business Times. Add `STRIP_MIN_LOGOS = 2`: the strip renders nothing below that.

Fill in `stripLogo` and `showInStrip: true` for all four entries.

As built (8 December 2026): `stripLogo` stores each PNG's pixel `width` and `height` in place of `aspect`, plus `order` (the strip's left-to-right position, so the order lives in the data rather than in a second list of outlets). There is no link name, since the logos are not links (see section 3). `lib/data/press.ts` documents each field.

## 8. Stage 2: the component

Create `components/sections/MediaStrip.tsx`:

- **Server component** (no `"use client"`). Hover and focus effects in CSS only.
- `<section aria-label="Media coverage">`, label as a `<p>`, logos as a `<ul>` of links.
- `next/image` for both images, explicit width and height, no layout shift, no lazy-loading delay that makes logos pop in late (it sits just below the hero).
- Number of grid columns on desktop equals the number of visible logos.
- Uses existing Tailwind tokens; no new colours.

## 9. Stage 3: placement

Add `<MediaStrip />` to `app/(public)/page.tsx` directly after `<Hero />`. Nowhere else.

## 10. Checks before opening the pull request

1. `npx tsc --noEmit`
2. `npx next lint` on changed files
3. `npm run check:cea-terminology`
4. Run locally; screenshot the top of the homepage at **1280 px**, **768 px** and **390 px** wide.
5. Temporarily mark all four entries as published to screenshot the full four-logo layout on desktop and phone, then revert. Never commit that change.

Acceptance:

- [ ] Desktop strip is one slim row, about 85 px tall, label aligned with the hero headline.
- [ ] Logos are evenly spaced in equal columns; CNA938 does not look squeezed against the divider.
- [ ] Phone shows a tidy 2 × 2 grid with comfortable spacing.
- [ ] Logos are single colour at rest and fade to real colours on hover and keyboard focus on desktop; phones stay single colour.
- [ ] ~~Each logo opens the matching entry on `/press`.~~ Logos are not links (section 3).
- [ ] Only published entries appear; nothing appears with fewer than 2.
- [ ] No "Sponsored" wording anywhere.
- [ ] No layout shift, no new npm packages, no database changes, nothing pushed to `master`.

Push the branch, open a pull request with the screenshots and the Vercel preview link, and **stop**. Tong Boon merges.

## 11. Prompt to paste into the Claude Code tab

```
Read docs/briefs/2026-12-06-homepage-as-seen-in-strip.md and work through it.
Start with Stage 0 and report back in plain English before making any changes.
No database writes, no merging, nothing pushed to master.
```
