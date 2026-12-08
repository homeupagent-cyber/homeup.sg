"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/** Set once the wave has played, so it runs once per browser session, not on every visit to the homepage. */
const PLAYED_KEY = "homeup-media-strip-wave";

/**
 * The logo list of the homepage "As seen in" strip, with a one-time colour wave: the
 * first time the strip is mostly on screen, it sets `data-wave="play"` and the CSS in
 * app/globals.css (`.media-strip-wave`) lights each logo up in its own colours, left to
 * right, then settles it back to single colour. The logos themselves stay server-rendered;
 * this only watches for the strip coming into view.
 *
 * Visitors who ask for reduced motion never see it: the CSS only animates under
 * `prefers-reduced-motion: no-preference`.
 */
export function MediaStripWave({
  className,
  style,
  children,
}: {
  className: string;
  style: CSSProperties;
  children: ReactNode;
}) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = ref.current;
    if (!list || typeof IntersectionObserver === "undefined") return;
    try {
      if (sessionStorage.getItem(PLAYED_KEY)) return;
    } catch {
      // Storage blocked (private mode, strict settings): play it, just not remembered.
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        list.dataset.wave = "play";
        try {
          sessionStorage.setItem(PLAYED_KEY, "1");
        } catch {
          // See above.
        }
        observer.disconnect();
      },
      { threshold: 0.6 },
    );
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  return (
    <ul ref={ref} className={`media-strip-wave ${className}`} style={style}>
      {children}
    </ul>
  );
}
