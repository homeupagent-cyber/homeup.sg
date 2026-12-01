/** Pure helpers for the media library (safe to import in client code). */
import type { MediaListing, MediaStatus } from "@/lib/media/types";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

/** Storage path in `listing-images` (or a full outside URL) -> public URL. */
export function photoUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${SUPABASE_URL}/storage/v1/object/public/listing-images/${pathOrUrl
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

/**
 * Sold if staff confirmed it. Delisted if the record was purged, or it left
 * PropertyGuru and has not come back since. Otherwise live.
 */
export function mediaStatus(
  row: Pick<MediaListing, "sold_confirmed" | "delisted_at" | "relisted_at" | "record_deleted_at">,
): MediaStatus {
  if (row.sold_confirmed) return "sold";
  if (row.record_deleted_at) return "delisted";
  if (row.delisted_at) {
    if (!row.relisted_at) return "delisted";
    return new Date(row.relisted_at) > new Date(row.delisted_at) ? "live" : "delisted";
  }
  return "live";
}

export const STATUS_LABEL: Record<MediaStatus, string> = {
  live: "Live",
  delisted: "Delisted",
  sold: "Sold",
};

export const FLAT_TYPE_LABEL: Record<string, string> = {
  hdb: "HDB",
  condominium: "Condo",
  landed: "Landed",
  apartment: "Apartment",
};

export function flatTypeLabel(flatType: string | null): string {
  if (!flatType) return "Unknown type";
  return FLAT_TYPE_LABEL[flatType] ?? flatType;
}

export function listedAsLabel(listedAs: string | null): string {
  if (listedAs === "sell") return "Sale";
  if (listedAs === "rent") return "Rent";
  return "";
}

/**
 * Removes unit numbers for the Marketing view: "#10-123", "# 05 - 12A",
 * "#B1-23", "Unit 10-123". Tidies the commas and spaces left behind.
 */
export function stripUnitNumbers(value: string | null): string | null {
  if (!value) return value;
  return value
    .replace(/#\s*[A-Z]?\d{1,3}\s*-\s*\d{1,5}[A-Z]?\b/gi, "")
    .replace(/\bunit\s+[A-Z]?\d{1,3}\s*-\s*\d{1,5}[A-Z]?\b/gi, "")
    .replace(/\s+,/g, ",")
    .replace(/,\s*,/g, ",")
    .replace(/\(\s*\)/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/^[\s,]+|[\s,]+$/g, "")
    .trim();
}

export function listingLabel(row: Pick<MediaListing, "address_line_1" | "title" | "listing_id">): string {
  return row.address_line_1?.trim() || row.title?.trim() || `Listing ${row.listing_id.slice(0, 8)}`;
}

export function formatDate(value: string | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-SG", { day: "numeric", month: "short", year: "numeric" });
}

export function formatPrice(value: number | null): string {
  if (value == null) return "";
  return `S$${Math.round(value).toLocaleString("en-SG")}`;
}

/** Whole days from first sync to sold date, or null if either is missing. */
export function daysOnMarket(firstSeenAt: string, soldDate: string | null): number | null {
  if (!soldDate) return null;
  const start = new Date(firstSeenAt).getTime();
  const end = new Date(soldDate).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return null;
  return Math.round((end - start) / 86_400_000);
}

/** Last path segment, for display and download names. */
export function fileNameFromPath(path: string): string {
  const clean = path.split("?")[0];
  return decodeURIComponent(clean.slice(clean.lastIndexOf("/") + 1));
}

export function fileExtension(name: string, fallback = "jpg"): string {
  const m = /\.([a-z0-9]{1,5})$/i.exec(name);
  return m ? m[1].toLowerCase() : fallback;
}

/** Safe for file names on Windows, macOS and iOS. */
export function safeFilePart(value: string): string {
  return value
    .replace(/[\\/:*?"<>|#%&{}$!'@+`=]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/ /g, "-")
    .slice(0, 80);
}

/** `<address>_<HDB or condo>_<status>.zip`, as the brief names it. */
export function zipFileName(
  row: Pick<MediaListing, "address_line_1" | "title" | "listing_id" | "flat_type">,
  status: MediaStatus,
  kind: "web" | "originals",
): string {
  const parts = [
    safeFilePart(listingLabel(row).split(",")[0]),
    safeFilePart(flatTypeLabel(row.flat_type)),
    STATUS_LABEL[status],
  ];
  if (kind === "originals") parts.push("originals");
  return `${parts.filter(Boolean).join("_")}.zip`;
}
