"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Download, ExternalLink, FileArchive, Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/media/StatusBadge";
import { SoldDetailsForm } from "@/components/media/SoldDetailsForm";
import { SoldInfo } from "@/components/media/SoldInfo";
import { createClient } from "@/lib/supabase/client";
import { downloadFile, downloadZip } from "@/lib/media/download";
import {
  daysOnMarket,
  fileExtension,
  fileNameFromPath,
  flatTypeLabel,
  formatDate,
  formatPrice,
  listedAsLabel,
  listingLabel,
  mediaStatus,
  photoUrl,
  zipFileName,
} from "@/lib/media/format";
import { MAX_ORIGINAL_BYTES, SHOW_ORIGINALS, type MediaListing, type SignedFile } from "@/lib/media/types";

const pad = (n: number) => String(n).padStart(2, "0");

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  if (value === null || value === undefined || value === "") return null;
  return (
    <div className="flex justify-between gap-4 border-b border-neutral-100 py-2 text-sm last:border-0">
      <dt className="text-neutral-500">{label}</dt>
      <dd className="text-right font-medium text-neutral-900">{value}</dd>
    </div>
  );
}

type UploadState = { name: string; state: "waiting" | "uploading" | "done" | "error"; message?: string };

export function MediaListingView({
  listingId,
  backHref,
  mode = "admin",
}: {
  listingId: string;
  backHref: string;
  /** "marketing": read-only, and the API returns the Marketing version. */
  mode?: "admin" | "marketing";
}) {
  const isAdmin = mode === "admin";
  const [listing, setListing] = useState<MediaListing | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [uploads, setUploads] = useState<UploadState[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/media/listings/${listingId}${isAdmin ? "" : "?view=marketing"}`, { cache: "no-store" });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error ?? "Could not load listing");
    setListing(body.listing as MediaListing);
  }, [listingId, isAdmin]);

  useEffect(() => {
    load().catch((e: unknown) => setLoadError(e instanceof Error ? e.message : "Could not load listing"));
  }, [load]);

  if (loadError) {
    return (
      <div className="space-y-4">
        <BackLink href={backHref} />
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{loadError}</p>
      </div>
    );
  }
  if (!listing) {
    return (
      <div className="flex items-center gap-2 py-12 text-sm text-neutral-500">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading listing
      </div>
    );
  }

  const status = mediaStatus(listing);
  const label = listingLabel(listing);
  const photos = listing.photo_paths.map((p, i) => ({
    url: photoUrl(p),
    name: `${pad(i + 1)}.${fileExtension(fileNameFromPath(p))}`,
  }));
  const dom = daysOnMarket(listing.first_seen_at, listing.sold_date);

  async function run(key: string, task: () => Promise<void>) {
    setBusy(key);
    setActionError(null);
    try {
      await task();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(null);
    }
  }

  async function signedOriginals(): Promise<SignedFile[]> {
    const res = await fetch(`/api/media/listings/${listingId}/originals`, { cache: "no-store" });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error ?? "Could not load originals");
    return body.files as SignedFile[];
  }

  function zipWeb() {
    if (!listing) return;
    return run("zip-web", () =>
      downloadZip(photos, zipFileName(listing, status, "web"), (d, t) => setBusy(`zip-web:${d}/${t}`)),
    );
  }

  function zipOriginals() {
    if (!listing) return;
    return run("zip-originals", async () => {
      const files = await signedOriginals();
      await downloadZip(
        files.map((f, i) => ({ url: f.url, name: `${pad(i + 1)}_${f.name}` })),
        zipFileName(listing, status, "originals"),
        (d, t) => setBusy(`zip-originals:${d}/${t}`),
      );
    });
  }

  function downloadOriginal(path: string) {
    return run(`orig:${path}`, async () => {
      const file = (await signedOriginals()).find((f) => f.path === path);
      if (!file) throw new Error("File not found");
      await downloadFile(file.url, file.name);
    });
  }

  async function uploadOriginals(fileList: FileList | null) {
    const files = Array.from(fileList ?? []);
    if (!files.length) return;
    setActionError(null);
    setUploads(
      files.map((f) => ({
        name: f.name,
        state: f.size > MAX_ORIGINAL_BYTES ? "error" : "waiting",
        message: f.size > MAX_ORIGINAL_BYTES ? "Over 50 MB" : undefined,
      })),
    );
    setBusy("upload");
    const supabase = createClient();
    const update = (i: number, patch: Partial<UploadState>) =>
      setUploads((prev) => prev.map((u, j) => (j === i ? { ...u, ...patch } : u)));

    // Two at a time keeps a phone connection responsive.
    let next = 0;
    async function worker() {
      while (next < files.length) {
        const i = next++;
        const file = files[i];
        if (file.size > MAX_ORIGINAL_BYTES) continue;
        update(i, { state: "uploading" });
        try {
          const res = await fetch(`/api/media/listings/${listingId}/originals/upload`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fileName: file.name, size: file.size }),
          });
          const body = await res.json();
          if (!res.ok) throw new Error(body.error ?? "Could not prepare upload");
          const { error } = await supabase.storage
            .from(body.bucket)
            .uploadToSignedUrl(body.path, body.token, file, {
              contentType: file.type || "application/octet-stream",
            });
          if (error) throw new Error(error.message);
          update(i, { state: "done" });
        } catch (e) {
          update(i, { state: "error", message: e instanceof Error ? e.message : "Upload failed" });
        }
      }
    }
    await Promise.all([worker(), worker()]);

    try {
      await fetch(`/api/media/listings/${listingId}/originals/complete`, { method: "POST" });
      await load();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Could not record uploads");
    }
    setBusy(null);
    if (fileInput.current) fileInput.current.value = "";
  }

  const progress = (key: string) => (busy?.startsWith(`${key}:`) ? busy.slice(key.length + 1) : null);

  return (
    <div className="space-y-6">
      <BackLink href={backHref} />

      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={status} />
          <span className="text-sm text-neutral-600">
            {[flatTypeLabel(listing.flat_type), listedAsLabel(listing.listed_as)].filter(Boolean).join(" · ")}
          </span>
        </div>
        <h1 className="text-xl font-semibold text-neutral-900 sm:text-2xl">{label}</h1>
        {listing.title && listing.title !== label && <p className="text-sm text-neutral-600">{listing.title}</p>}
      </header>

      <section className="flex flex-wrap gap-2">
        <Button onClick={zipWeb} disabled={!!busy || photos.length === 0}>
          {busy?.startsWith("zip-web") ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileArchive className="mr-2 h-4 w-4" />}
          Web photos ({photos.length}){progress("zip-web") ? ` ${progress("zip-web")}` : ""}
        </Button>
        {SHOW_ORIGINALS && (
          <Button variant="outline" onClick={zipOriginals} disabled={!!busy || listing.original_paths.length === 0}>
            {busy?.startsWith("zip-originals") ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileArchive className="mr-2 h-4 w-4" />}
            Originals ({listing.original_paths.length}){progress("zip-originals") ? ` ${progress("zip-originals")}` : ""}
          </Button>
        )}
      </section>

      {/* On phones the panels sit below every photo, so offer a shortcut. */}
      <nav aria-label="Jump to" className="flex flex-wrap gap-x-4 gap-y-1 text-sm lg:hidden">
        <span className="text-neutral-500">Jump to:</span>
        <a href="#details" className="text-primary-700 hover:underline">Details</a>
        <a href="#sold-details" className="text-primary-700 hover:underline">
          {isAdmin ? "Sold details" : "Sold details and notes"}
        </a>
        {SHOW_ORIGINALS && (
          <a href="#originals" className="text-primary-700 hover:underline">Originals</a>
        )}
      </nav>

      {actionError && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{actionError}</p>}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section aria-label="Photos" className="space-y-4">
          {photos.length === 0 && (
            <p className="rounded-lg border border-dashed border-neutral-300 px-4 py-10 text-center text-sm text-neutral-500">
              No photos saved for this listing.
            </p>
          )}
          {photos.map((p) => (
            <figure key={p.url} className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt="" loading="lazy" className="w-full bg-neutral-100" />
              <figcaption className="flex items-center justify-between px-3 py-2 text-sm text-neutral-600">
                <span>{p.name}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busy === `photo:${p.url}`}
                  onClick={() => run(`photo:${p.url}`, () => downloadFile(p.url, p.name))}
                >
                  <Download className="mr-1.5 h-4 w-4" /> Download
                </Button>
              </figcaption>
            </figure>
          ))}
        </section>

        <aside className="space-y-6">
          <section id="details" className="scroll-mt-4 rounded-xl border border-neutral-200 bg-white p-4">
            <h2 className="mb-2 text-sm font-semibold text-neutral-900">Details</h2>
            <dl>
              <Detail label="Last asking price" value={formatPrice(listing.last_asking_price)} />
              <Detail label="Rooms" value={listing.rooms} />
              <Detail label="Bathrooms" value={listing.bathrooms} />
              <Detail label="Size" value={listing.area_sqft ? `${Math.round(listing.area_sqft).toLocaleString("en-SG")} sqft` : null} />
              <Detail label="Tenure" value={listing.is_freehold ? "Freehold" : listing.tenure ? `${listing.tenure} years` : null} />
              <Detail label="Agent" value={listing.agent_slug} />
              <Detail label="First seen" value={formatDate(listing.first_seen_at)} />
              <Detail label="Delisted" value={formatDate(listing.delisted_at)} />
              <Detail label="Relisted" value={formatDate(listing.relisted_at)} />
              <Detail label="Record removed from site" value={formatDate(listing.record_deleted_at)} />
              {isAdmin && (
                <Detail
                  label="Days on market"
                  value={
                    dom !== null ? (
                      <>
                        {dom} days
                        <span className="block text-xs font-normal text-neutral-500">
                          approx., from HomeUP&apos;s sync date
                        </span>
                      </>
                    ) : null
                  }
                />
              )}
              <Detail
                label="PropertyGuru"
                value={
                  listing.source_pg_url ? (
                    <a
                      href={listing.source_pg_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-primary-700 hover:underline"
                    >
                      {listing.source_pg_listing_id ?? "Open"} <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : null
                }
              />
            </dl>
          </section>

          <div id="sold-details" className="scroll-mt-4">
            {isAdmin ? <SoldDetailsForm listing={listing} onSaved={setListing} /> : <SoldInfo listing={listing} />}
          </div>

          {SHOW_ORIGINALS && isAdmin && (
          <section id="originals" className="scroll-mt-4 space-y-3 rounded-xl border border-neutral-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-neutral-900">Originals</h2>
              <Button size="sm" variant="outline" disabled={!!busy} onClick={() => fileInput.current?.click()}>
                <Upload className="mr-1.5 h-4 w-4" /> Upload
              </Button>
              <input
                ref={fileInput}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => uploadOriginals(e.target.files)}
              />
            </div>
            <p className="text-xs text-neutral-500">
              Full-size files from the photographer, up to 50 MB each. Stored privately.
            </p>
            {uploads.length > 0 && (
              <ul className="space-y-1 text-xs">
                {uploads.map((u, i) => (
                  <li key={`${u.name}-${i}`} className="flex justify-between gap-2">
                    <span className="truncate text-neutral-700">{u.name}</span>
                    <span
                      className={
                        u.state === "error" ? "text-red-600" : u.state === "done" ? "text-emerald-700" : "text-neutral-500"
                      }
                    >
                      {u.state === "error" ? u.message ?? "Failed" : u.state === "done" ? "Uploaded" : u.state === "uploading" ? "Uploading" : "Waiting"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {listing.original_paths.length === 0 ? (
              <p className="text-sm text-neutral-500">No originals yet.</p>
            ) : (
              <ul className="divide-y divide-neutral-100 text-sm">
                {listing.original_paths.map((path) => (
                  <li key={path} className="flex items-center justify-between gap-2 py-1.5">
                    <span className="truncate text-neutral-700">{fileNameFromPath(path)}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={!!busy}
                      onClick={() => downloadOriginal(path)}
                      aria-label={`Download ${fileNameFromPath(path)}`}
                    >
                      {busy === `orig:${path}` ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </section>
          )}
        </aside>
      </div>
    </div>
  );
}

function BackLink({ href }: { href: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-sm text-neutral-600 hover:text-neutral-900">
      <ArrowLeft className="h-4 w-4" /> Back to library
    </Link>
  );
}
