import type { CSSProperties } from "react";
import Image from "next/image";
import { getStripEntries, STRIP_MIN_LOGOS, type StripEntry } from "@/lib/data/press";
import { MediaStripWave } from "@/components/sections/MediaStripWave";

/**
 * "As seen in" strip under the homepage hero.
 * Brief: docs/briefs/2026-12-06-homepage-as-seen-in-strip.md
 *
 * Reads lib/data/press.ts, the same data as /press, so a logo appears only once its
 * entry is published. Server component: the hover cross-fade is CSS only.
 *
 * The logos are not links, by decision of Tong Boon on 8 December 2026: they only turn
 * colour on hover. The Press page is reached from the navigation and footer.
 *
 * Each logo is two stacked images: the single-colour file (HomeUP dark brown, carries the
 * alt text) and the outlet's own colours on top at opacity 0 (decorative). On devices
 * with a real hover, hovering swaps them over 250 ms. Touch screens never match
 * `(hover: hover)`, so a tap cannot leave a logo stuck in colour.
 *
 * The first time the strip comes into view in a session, a one-time colour wave runs on
 * every device, phones included (see MediaStripWave and `.media-strip-wave` in
 * app/globals.css). `--wave-i` on each logo sets its place in the wave.
 */

function StripLogo({
  entry,
  index,
  spanBoth,
}: {
  entry: StripEntry;
  index: number;
  spanBoth: boolean;
}) {
  const logo = entry.stripLogo;
  // Rendered at its desktop height, so next/image serves a file sized for the display
  // (with a 2x version for sharp screens) instead of the full source PNG.
  const width = Math.round((logo.heightDesktop * logo.width) / logo.height);
  // The logo box takes the logo's width at its set height, capped at the column width, and
  // the images fill it with their height following their proportions. A wide logo in a
  // narrow column (The Business Times at 768 px) shrinks to fit instead of spilling into
  // the gap or being squashed.
  const aspect = logo.width / logo.height;
  const sizes = {
    "--logo-w-mobile": `${(logo.heightMobile * aspect).toFixed(1)}px`,
    "--logo-w-desktop": `${(logo.heightDesktop * aspect).toFixed(1)}px`,
    "--wave-i": index,
  } as CSSProperties;

  return (
    <li
      className={`flex h-10 min-w-0 items-center justify-center md:h-auto ${
        spanBoth ? "max-md:col-span-2" : ""
      }`}
    >
      <span
        className="group relative block w-[min(100%,var(--logo-w-mobile))] md:w-[min(100%,var(--logo-w-desktop))]"
        style={sizes}
      >
        <Image
          src={logo.mono}
          alt={entry.outlet}
          width={width}
          height={logo.heightDesktop}
          loading="eager"
          className="media-strip-mono block h-auto w-full opacity-[0.85] transition-opacity [transition-duration:250ms] motion-reduce:transition-none [@media(hover:hover)]:group-hover:opacity-0"
        />
        <Image
          src={logo.colour}
          alt=""
          aria-hidden="true"
          width={width}
          height={logo.heightDesktop}
          loading="eager"
          className="media-strip-colour absolute inset-0 h-full w-full opacity-0 transition-opacity [transition-duration:250ms] motion-reduce:transition-none [@media(hover:hover)]:group-hover:opacity-100"
        />
      </span>
    </li>
  );
}

export function MediaStrip() {
  const entries = getStripEntries();
  if (entries.length < STRIP_MIN_LOGOS) return null;

  const oddCount = entries.length % 2 === 1;
  const columns = { "--strip-cols": entries.length } as CSSProperties;

  return (
    <section aria-label="Media coverage" className="border-y border-neutral-100 bg-white">
      {/* Same width and side padding as the hero from 768 px, so the label lines up with the headline. */}
      <div className="mx-auto w-full max-w-[1200px] px-5 pb-4 pt-3.5 md:flex md:items-center md:px-12 md:py-5 xl:px-20">
        <p className="whitespace-nowrap text-center text-xs font-medium tracking-[0.04em] text-neutral-600 md:text-left md:text-sm">
          As seen in
        </p>
        <div aria-hidden="true" className="mx-8 hidden h-8 w-px shrink-0 bg-neutral-200 md:block" />
        <MediaStripWave
          className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2.5 md:mt-0 md:flex-1 md:items-center md:gap-x-6 md:[grid-template-columns:repeat(var(--strip-cols),minmax(0,1fr))]"
          style={columns}
        >
          {entries.map((entry, i) => (
            <StripLogo
              key={entry.slug}
              entry={entry}
              index={i}
              spanBoth={oddCount && i === entries.length - 1}
            />
          ))}
        </MediaStripWave>
      </div>
    </section>
  );
}
