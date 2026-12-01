/** Shared types for the media library (safe to import in client code). */

export type MediaStatus = "live" | "delisted" | "sold";
export type SellerConsent = "unknown" | "yes" | "no";
export type PriceSource = "hdb_resale" | "ura_caveat" | "agent_reported";

export const FLAT_TYPES = ["hdb", "condominium", "landed", "apartment"] as const;
export type FlatType = (typeof FLAT_TYPES)[number];

export const PRICE_SOURCES: { value: PriceSource; label: string }[] = [
  { value: "hdb_resale", label: "HDB resale data (data.gov.sg)" },
  { value: "ura_caveat", label: "URA caveat" },
  { value: "agent_reported", label: "Agent reported" },
];

export const CONSENT_OPTIONS: { value: SellerConsent; label: string }[] = [
  { value: "unknown", label: "Unknown" },
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

/** One row of listing_media_archive, as the media API returns it. */
export interface MediaListing {
  listing_id: string;
  source_pg_listing_id: string | null;
  source_pg_url: string | null;
  slug: string | null;
  title: string | null;
  address_line_1: string | null;
  flat_type: string | null;
  listed_as: string | null;
  rooms: number | null;
  bathrooms: number | null;
  area_sqft: number | null;
  tenure: number | null;
  is_freehold: boolean | null;
  condition: string | null;
  last_asking_price: number | null;
  agent_slug: string | null;
  photo_paths: string[];
  first_seen_at: string;
  delisted_at: string | null;
  relisted_at: string | null;
  record_deleted_at: string | null;
  updated_at: string;
  sold_confirmed: boolean;
  sold_date: string | null;
  sold_price: number | null;
  price_source: PriceSource | null;
  storey_range: string | null;
  seller_consent: SellerConsent;
  consent_date: string | null;
  consent_note: string | null;
  marketing_notes: string | null;
  original_paths: string[];
  /** Marketing view only: sold, but price and date withheld (consent not Yes). */
  sold_details_hidden?: boolean;
}

/** A card in the library grid. */
export interface MediaCard {
  listing_id: string;
  label: string;
  flat_type: string | null;
  listed_as: string | null;
  status: MediaStatus;
  cover_url: string | null;
  photo_count: number;
  original_count: number;
  first_seen_at: string;
  delisted_at: string | null;
  sold_date: string | null;
}

/** Fields an admin can edit (Part D). */
export interface SoldDetailsInput {
  sold_confirmed: boolean;
  sold_date: string | null;
  sold_price: number | null;
  price_source: PriceSource | null;
  storey_range: string | null;
  seller_consent: SellerConsent;
  consent_date: string | null;
  consent_note: string | null;
  marketing_notes: string | null;
}

export interface SignedFile {
  path: string;
  name: string;
  url: string;
}

export const MAX_ORIGINAL_BYTES = 50 * 1024 * 1024;

/**
 * Originals (photographer's full-size files) are switched off: the team uses
 * the PropertyGuru photos (decision 2026-12-01). The upload routes and the
 * private listing-originals bucket stay in place; set this to true to bring
 * the section back.
 */
export const SHOW_ORIGINALS = false;
