"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ImageOff, Loader2, Search } from "lucide-react";
import { StatusBadge } from "@/components/media/StatusBadge";
import { flatTypeLabel, formatDate, listedAsLabel } from "@/lib/media/format";
import { SHOW_ORIGINALS, type MediaCard } from "@/lib/media/types";
import { cn } from "@/lib/utils";

const SELECT =
  "h-10 rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-800 focus:outline-none focus:ring-2 focus:ring-primary-200";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "sold", label: "Sold" },
  { value: "delisted", label: "Delisted" },
  { value: "live", label: "Live" },
];

const FLAT_OPTIONS = [
  { value: "", label: "All types" },
  { value: "hdb", label: "HDB" },
  { value: "condominium", label: "Condo" },
  { value: "landed", label: "Landed" },
  { value: "apartment", label: "Apartment" },
];

const LISTED_OPTIONS = [
  { value: "", label: "Sale and rent" },
  { value: "sell", label: "Sale" },
  { value: "rent", label: "Rent" },
];

export function MediaLibraryGrid({
  detailBase,
  view = "admin",
}: {
  detailBase: string;
  /** "marketing" asks the API for the Marketing version (even for admins). */
  view?: "admin" | "marketing";
}) {
  const [status, setStatus] = useState("all");
  const [flatType, setFlatType] = useState("");
  const [listedAs, setListedAs] = useState("");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [items, setItems] = useState<MediaCard[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Wait for typing to pause before searching.
  useEffect(() => {
    const t = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    const params = new URLSearchParams({ status });
    if (view === "marketing") params.set("view", "marketing");
    if (flatType) params.set("flat_type", flatType);
    if (listedAs) params.set("listed_as", listedAs);
    if (q) params.set("q", q);

    const controller = new AbortController();
    setItems(null);
    setError(null);
    fetch(`/api/media/listings?${params}`, { signal: controller.signal, cache: "no-store" })
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Could not load the library");
        setItems(body.items as MediaCard[]);
      })
      .catch((e: unknown) => {
        if (e instanceof DOMException && e.name === "AbortError") return;
        setError(e instanceof Error ? e.message : "Could not load the library");
      });
    return () => controller.abort();
  }, [status, flatType, listedAs, q, view]);

  return (
    <div className="space-y-5">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
        <label className="relative sm:col-span-2 lg:col-span-1">
          <span className="sr-only">Search by address or title</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search address or title"
            className={cn(SELECT, "w-full pl-9")}
          />
        </label>
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className={SELECT}>
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <select aria-label="Property type" value={flatType} onChange={(e) => setFlatType(e.target.value)} className={SELECT}>
          {FLAT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <select aria-label="Sale or rent" value={listedAs} onChange={(e) => setListedAs(e.target.value)} className={SELECT}>
          {LISTED_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {!items && !error && (
        <div className="flex items-center gap-2 py-12 text-sm text-neutral-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading listings
        </div>
      )}

      {items && (
        <>
          <p className="text-sm text-neutral-500">
            {items.length} {items.length === 1 ? "listing" : "listings"}
          </p>
          {items.length === 0 ? (
            <p className="rounded-lg border border-dashed border-neutral-300 px-4 py-10 text-center text-sm text-neutral-500">
              No listings match these filters.
            </p>
          ) : (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((item) => (
                <li key={item.listing_id}>
                  <Link
                    href={`${detailBase}/${item.listing_id}`}
                    className="group block overflow-hidden rounded-xl border border-neutral-200 bg-white transition-shadow hover:shadow-md"
                  >
                    <div className="relative aspect-[4/3] bg-neutral-100">
                      {item.cover_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.cover_url}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-neutral-400">
                          <ImageOff className="h-6 w-6" />
                        </div>
                      )}
                      <StatusBadge status={item.status} className="absolute left-2 top-2 shadow-sm" />
                    </div>
                    <div className="space-y-1 p-3">
                      <p className="line-clamp-2 text-sm font-semibold text-neutral-900 group-hover:text-primary-700">
                        {item.label}
                      </p>
                      <p className="text-xs text-neutral-600">
                        {[flatTypeLabel(item.flat_type), listedAsLabel(item.listed_as)].filter(Boolean).join(" · ")}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {item.photo_count} photos
                        {SHOW_ORIGINALS ? ` · ${item.original_count} originals` : ""}
                      </p>
                      <p className="text-xs text-neutral-500">
                        First seen {formatDate(item.first_seen_at)}
                        {item.delisted_at ? ` · Delisted ${formatDate(item.delisted_at)}` : ""}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
