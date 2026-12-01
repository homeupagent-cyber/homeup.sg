/**
 * Server-only access to listing_media_archive and the listing-originals
 * bucket. Uses the service role key, so import this only from API routes.
 */
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { listingLabel, mediaStatus, photoUrl, stripUnitNumbers } from "@/lib/media/format";
import { hasMarketingSession } from "@/lib/media/marketing-session";
import {
  CONSENT_OPTIONS,
  MAX_ORIGINAL_BYTES,
  PRICE_SOURCES,
  type MediaCard,
  type MediaListing,
  type SignedFile,
  type SoldDetailsInput,
} from "@/lib/media/types";

export const ORIGINALS_BUCKET = "listing-originals";
const SIGNED_URL_SECONDS = 600; // 10 minutes

const NO_INDEX_HEADERS = { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store" };

export function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: NO_INDEX_HEADERS });
}

/**
 * Who is asking:
 *   admin     any signed-in Supabase user, the same rule as every other
 *             /admin page (decision 2026-12-01)
 *   marketing a valid /media-library cookie (view and download only)
 */
export type MediaView = "admin" | "marketing";

async function isAdmin(): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  return !error && !!user;
}

export async function getMediaAccess(): Promise<MediaView | null> {
  if (await isAdmin()) return "admin";
  if (await hasMarketingSession()) return "marketing";
  return null;
}

/** Edits and uploads: admins only. A Marketing cookie gets 403. */
export async function requireMediaAdmin(): Promise<{ error: NextResponse | null }> {
  const access = await getMediaAccess();
  if (access === "admin") return { error: null };
  return { error: json({ error: access ? "Forbidden" : "Unauthorized" }, access ? 403 : 401) };
}

/**
 * Viewing: admins or Marketing. `?view=marketing` lets an admin see exactly
 * what Marketing sees; it can only ever reduce what is returned.
 */
export async function requireMediaViewer(request: Request): Promise<{ view: MediaView; error: NextResponse | null }> {
  const access = await getMediaAccess();
  if (!access) return { view: "marketing", error: json({ error: "Unauthorized" }, 401) };
  const asked = new URL(request.url).searchParams.get("view");
  return { view: access === "admin" && asked !== "marketing" ? "admin" : "marketing", error: null };
}

/**
 * The Marketing version of a row (brief Part D):
 *   - consent No: hidden entirely (null)
 *   - unit numbers removed from title and address
 *   - sold price, date and source only when consent is Yes
 *   - consent notes and originals never sent
 */
export function marketingView(row: MediaListing): MediaListing | null {
  if (row.seller_consent === "no") return null;
  const consented = row.seller_consent === "yes";
  return {
    ...row,
    title: stripUnitNumbers(row.title),
    address_line_1: stripUnitNumbers(row.address_line_1),
    slug: null,
    sold_date: consented ? row.sold_date : null,
    sold_price: consented ? row.sold_price : null,
    price_source: consented ? row.price_source : null,
    consent_date: null,
    consent_note: null,
    original_paths: [],
    sold_details_hidden: row.sold_confirmed && !consented,
  };
}

function forView(row: MediaListing, view: MediaView): MediaListing | null {
  return view === "marketing" ? marketingView(row) : row;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}

const COLUMNS =
  "listing_id, source_pg_listing_id, source_pg_url, slug, title, address_line_1, flat_type, listed_as, " +
  "rooms, bathrooms, area_sqft, tenure, is_freehold, condition, last_asking_price, agent_slug, photo_paths, " +
  "first_seen_at, delisted_at, relisted_at, record_deleted_at, updated_at, sold_confirmed, sold_date, " +
  "sold_price, price_source, storey_range, seller_consent, consent_date, consent_note, marketing_notes, " +
  "original_paths";

export interface ListFilters {
  status: string | null;
  flatType: string | null;
  listedAs: string | null;
  q: string | null;
}

function toCard(row: MediaListing): MediaCard {
  return {
    listing_id: row.listing_id,
    label: listingLabel(row),
    flat_type: row.flat_type,
    listed_as: row.listed_as,
    status: mediaStatus(row),
    cover_url: row.photo_paths[0] ? photoUrl(row.photo_paths[0]) : null,
    photo_count: row.photo_paths.length,
    original_count: row.original_paths.length,
    first_seen_at: row.first_seen_at,
    delisted_at: row.delisted_at,
    sold_date: row.sold_date,
  };
}

/**
 * The archive holds a few hundred rows, so it's read whole and filtered here.
 * Status depends on comparing two date columns, which the Supabase API
 * can't filter on directly.
 */
export async function listMediaCards(filters: ListFilters, view: MediaView): Promise<MediaCard[]> {
  const supabase = createServiceClient();
  let query = supabase.from("listing_media_archive").select(COLUMNS).eq("hidden", false).limit(5000);
  if (filters.flatType) query = query.eq("flat_type", filters.flatType);
  if (filters.listedAs) query = query.eq("listed_as", filters.listedAs);

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  const q = filters.q?.trim().toLowerCase() ?? "";
  // Filter for the viewer first, so Marketing can't find hidden units or
  // unit numbers through the search box.
  const rows = ((data ?? []) as unknown as MediaListing[])
    .map((row) => forView(row, view))
    .filter((row): row is MediaListing => row !== null);

  return rows
    .filter((row) => {
      if (q) {
        const haystack = `${row.address_line_1 ?? ""} ${row.title ?? ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    })
    .map(toCard)
    .filter((card) => !filters.status || filters.status === "all" || card.status === filters.status)
    .sort((a, b) => {
      // Most recently delisted first; live listings (no date) after, newest first.
      const ad = a.delisted_at ? new Date(a.delisted_at).getTime() : -Infinity;
      const bd = b.delisted_at ? new Date(b.delisted_at).getTime() : -Infinity;
      if (ad !== bd) return bd - ad;
      return new Date(b.first_seen_at).getTime() - new Date(a.first_seen_at).getTime();
    });
}

export async function getMediaListing(listingId: string, view: MediaView = "admin"): Promise<MediaListing | null> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("listing_media_archive")
    .select(COLUMNS)
    .eq("listing_id", listingId)
    .eq("hidden", false)
    .maybeSingle();
  if (error) throw new Error(error.message);
  const row = (data as unknown as MediaListing) ?? null;
  return row ? forView(row, view) : null;
}

// ── Sold details (Part D) ────────────────────────────────────────────────────

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : null;
}

function cleanDate(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  return DATE_RE.test(value.trim()) ? value.trim() : "invalid";
}

/** Validates the admin form. Mirrors the table's check constraints. */
export function parseSoldDetails(body: unknown): { value: SoldDetailsInput } | { error: string } {
  if (!body || typeof body !== "object") return { error: "Invalid request" };
  const b = body as Record<string, unknown>;

  const soldConfirmed = b.sold_confirmed === true;
  const soldDate = cleanDate(b.sold_date);
  const consentDate = cleanDate(b.consent_date);
  if (soldDate === "invalid" || consentDate === "invalid") return { error: "Dates must be YYYY-MM-DD" };

  let soldPrice: number | null = null;
  if (b.sold_price !== null && b.sold_price !== undefined && b.sold_price !== "") {
    const n = Number(b.sold_price);
    if (!Number.isFinite(n) || n <= 0) return { error: "Sold price must be a positive number" };
    soldPrice = Math.round(n);
  }

  const priceSource = PRICE_SOURCES.some((p) => p.value === b.price_source)
    ? (b.price_source as SoldDetailsInput["price_source"])
    : null;
  const consent = CONSENT_OPTIONS.some((c) => c.value === b.seller_consent)
    ? (b.seller_consent as SoldDetailsInput["seller_consent"])
    : "unknown";

  if (soldConfirmed && !soldDate) return { error: "Add the sold date when marking a unit sold" };
  if (soldPrice !== null && !priceSource) return { error: "Choose where the sold price came from" };

  return {
    value: {
      sold_confirmed: soldConfirmed,
      sold_date: soldDate,
      sold_price: soldPrice,
      price_source: soldPrice !== null ? priceSource : null,
      storey_range: cleanText(b.storey_range, 40),
      seller_consent: consent,
      consent_date: consentDate,
      consent_note: cleanText(b.consent_note, 500),
      marketing_notes: cleanText(b.marketing_notes, 2000),
    },
  };
}

export async function updateSoldDetails(listingId: string, input: SoldDetailsInput): Promise<MediaListing | null> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("listing_media_archive")
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq("listing_id", listingId)
    .select(COLUMNS)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as unknown as MediaListing) ?? null;
}

// ── Originals (private bucket) ───────────────────────────────────────────────

export function safeOriginalName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "";
  const cleaned = base
    .normalize("NFKD")
    .replace(/[^\w.\- ]+/g, "")
    .replace(/\s+/g, "-")
    .replace(/^\.+/, "")
    .slice(-120);
  return cleaned || `original-${Date.now()}`;
}

async function listOriginalNames(listingId: string): Promise<string[]> {
  const supabase = createServiceClient();
  const names: string[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await supabase.storage
      .from(ORIGINALS_BUCKET)
      .list(listingId, { limit: 1000, offset, sortBy: { column: "name", order: "asc" } });
    if (error) throw new Error(error.message);
    for (const item of data ?? []) {
      if (item.id && item.name !== ".emptyFolderPlaceholder") names.push(item.name);
    }
    if (!data || data.length < 1000) break;
  }
  return names;
}

/**
 * Signed upload URL for one original. Never overwrites: if the name is taken,
 * a number is added (photo.jpg -> photo-2.jpg).
 */
export async function createOriginalUpload(
  listingId: string,
  fileName: string,
  size: number,
): Promise<{ path: string; token: string } | { error: string }> {
  if (!Number.isFinite(size) || size <= 0) return { error: "Empty file" };
  if (size > MAX_ORIGINAL_BYTES) return { error: "Files over 50 MB can't be uploaded" };

  const existing = new Set(await listOriginalNames(listingId));
  const safe = safeOriginalName(fileName);
  const dot = safe.lastIndexOf(".");
  const stem = dot > 0 ? safe.slice(0, dot) : safe;
  const ext = dot > 0 ? safe.slice(dot) : "";
  let name = safe;
  for (let i = 2; existing.has(name); i++) name = `${stem}-${i}${ext}`;

  const path = `${listingId}/${name}`;
  const supabase = createServiceClient();
  const { data, error } = await supabase.storage.from(ORIGINALS_BUCKET).createSignedUploadUrl(path);
  if (error || !data) return { error: error?.message ?? "Could not prepare upload" };
  return { path: data.path, token: data.token };
}

/**
 * After uploads finish: add every file now in the listing's originals folder
 * to original_paths. Reading the folder (not trusting the browser) means
 * parallel uploads can't overwrite each other's entries. Never removes paths.
 */
export async function syncOriginalPaths(listingId: string): Promise<string[]> {
  const names = await listOriginalNames(listingId);
  const listing = await getMediaListing(listingId);
  if (!listing) throw new Error("Listing not found");

  const merged = [...listing.original_paths];
  for (const name of names) {
    const path = `${listingId}/${name}`;
    if (!merged.includes(path)) merged.push(path);
  }
  if (merged.length !== listing.original_paths.length) {
    const supabase = createServiceClient();
    const { error } = await supabase
      .from("listing_media_archive")
      .update({ original_paths: merged, updated_at: new Date().toISOString() })
      .eq("listing_id", listingId);
    if (error) throw new Error(error.message);
  }
  return merged;
}

/** 10-minute download links for a listing's originals. */
export async function signOriginals(paths: string[]): Promise<SignedFile[]> {
  if (!paths.length) return [];
  const supabase = createServiceClient();
  const { data, error } = await supabase.storage.from(ORIGINALS_BUCKET).createSignedUrls(paths, SIGNED_URL_SECONDS);
  if (error) throw new Error(error.message);
  return (data ?? [])
    .filter((d) => d.signedUrl && d.path)
    .map((d) => ({
      path: d.path as string,
      name: (d.path as string).slice((d.path as string).indexOf("/") + 1),
      url: d.signedUrl as string,
    }));
}
