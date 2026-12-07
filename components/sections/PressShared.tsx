import type { ReactNode } from "react";
import { type PressEntry } from "@/lib/data/press";

/**
 * Presentation shared by the coverage timeline on /press and the single-entry pages at
 * /press/<slug>. Both are server components by design: every headline, date and citable
 * statement must be in the server-rendered HTML so a journalist or an answer engine can
 * read it without JavaScript.
 */

export const PRESS_SECTION_RULE = "border-t border-neutral-200";
export const PRESS_PROSE = "text-base leading-relaxed text-neutral-700";
export const PRESS_INLINE_LINK =
  "font-medium text-primary-600 underline underline-offset-2 transition-colors hover:text-primary-700";
export const PRESS_ACTION_LINK =
  "inline-flex items-center gap-1 text-sm font-semibold text-primary-600 transition-colors hover:text-primary-700";

export function PressBadge({
  children,
  tone,
}: {
  children: ReactNode;
  tone: "brand" | "muted";
}) {
  const toneClass =
    tone === "brand"
      ? "border-primary-200 bg-primary-50 text-primary-700"
      : "border-neutral-200 bg-white text-neutral-600";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${toneClass}`}
    >
      {children}
    </span>
  );
}

/** "16:26" -> "16m 26s", "1:02:05" -> "1h 2m 5s". */
export function formatPressDuration(duration: string): string {
  const parts = duration.split(":").map(Number);
  if (parts.some(Number.isNaN)) return duration;
  const units = parts.length === 3 ? ["h", "m", "s"] : ["m", "s"];
  return parts.map((value, index) => `${value}${units[index]}`).join(" ");
}

export function joinNames(names: string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/**
 * The line under a headline naming the programme and its presenters, or the journalists
 * bylined on a written piece. Returns null when the outlet published neither.
 */
export function pressProgrammeLine(entry: PressEntry): string | null {
  if (entry.programme) {
    return entry.presenters?.length
      ? `${entry.programme}, presented by ${joinNames(entry.presenters)}`
      : entry.programme;
  }
  return entry.presenters?.length ? `By ${joinNames(entry.presenters)}` : null;
}

/** The `datetime` attribute for a <time> element: the outlet's timestamp when it gave one. */
export function pressDateTimeAttr(entry: PressEntry): string {
  return entry.dateTime ?? entry.date;
}
