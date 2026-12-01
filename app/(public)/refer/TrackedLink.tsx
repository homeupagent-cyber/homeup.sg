"use client";

import type { AnchorHTMLAttributes } from "react";
import { trackEvent } from "@/lib/analytics";

type TrackedLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** GA4 event name sent when the link is tapped. */
  event: string;
};

/** A normal link that also tells Google Analytics it was tapped. */
export function TrackedLink({ event, onClick, children, ...rest }: TrackedLinkProps) {
  return (
    <a
      {...rest}
      onClick={(e) => {
        trackEvent(event, { source_page: "/refer" });
        onClick?.(e);
      }}
    >
      {children}
    </a>
  );
}
