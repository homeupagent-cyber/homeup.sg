"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";

interface ReferVideoProps {
  /** YouTube video ID, or null to show the placeholder. */
  videoId: string | null;
  title: string;
}

function PlayIcon({ label }: { label?: string }) {
  return (
    <svg
      width="88"
      height="88"
      viewBox="0 0 88 88"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <circle cx="44" cy="44" r="42" fill="#12803A" />
      <path d="M36 28 L62 44 L36 60 Z" fill="#FBFBF8" />
    </svg>
  );
}

/**
 * The 16:9 video slot. With no video set, it shows the dark placeholder.
 * With a video set, YouTube only loads after a tap, so the page stays fast.
 */
export function ReferVideo({ videoId, title }: ReferVideoProps) {
  const [playing, setPlaying] = useState(false);

  if (!videoId) {
    return (
      <div className="flex aspect-video flex-col items-center justify-center gap-4 rounded-[20px] bg-[#1E2126]">
        <PlayIcon label="Video coming soon" />
        <span className="text-[15px] text-[#BFC5CB]">[VIDEO: Referral VSL, about 3 min]</span>
      </div>
    );
  }

  if (playing) {
    const src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0&modestbranding=1`;
    return (
      <div className="aspect-video overflow-hidden rounded-[20px] bg-[#1E2126]">
        <iframe
          src={src}
          title={title}
          className="h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        trackEvent("refer_video_play", { source_page: "/refer", video_id: videoId });
        setPlaying(true);
      }}
      className="group relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-[20px] bg-[#1E2126] bg-cover bg-center"
      style={{ backgroundImage: `url(https://i.ytimg.com/vi/${videoId}/hqdefault.jpg)` }}
      aria-label={`Play video: ${title}`}
    >
      <span className="absolute inset-0 bg-[#1E2126]/35" aria-hidden="true" />
      <span className="relative transition-transform group-hover:scale-105">
        <PlayIcon />
      </span>
    </button>
  );
}
