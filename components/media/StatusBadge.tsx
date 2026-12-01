import { STATUS_LABEL } from "@/lib/media/format";
import type { MediaStatus } from "@/lib/media/types";
import { cn } from "@/lib/utils";

const STYLES: Record<MediaStatus, string> = {
  live: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  delisted: "bg-neutral-100 text-neutral-700 ring-neutral-200",
  sold: "bg-primary-50 text-primary-700 ring-primary-200",
};

export function StatusBadge({ status, className }: { status: MediaStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset",
        STYLES[status],
        className,
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
