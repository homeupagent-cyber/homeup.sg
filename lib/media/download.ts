"use client";

/**
 * Browser-side downloads. Files are fetched straight from Storage and zipped
 * on the device, so nothing passes through Vercel (4.5 MB response limit).
 */
import { Zip, ZipPassThrough } from "fflate";

export interface ZipEntry {
  name: string;
  url: string;
}

async function fetchBytes(url: string): Promise<Uint8Array> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Download failed (${res.status})`);
  return new Uint8Array(await res.arrayBuffer());
}

export function saveBlob(blob: Blob, fileName: string) {
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = fileName;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 60_000);
}

/** Download one file under a chosen name (works for cross-origin URLs). */
export async function downloadFile(url: string, fileName: string) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Download failed (${res.status})`);
  saveBlob(await res.blob(), fileName);
}

/**
 * Fetch every entry in order and build one zip. Photos are stored, not
 * re-compressed: JPEGs don't shrink, and storing is far faster on a phone.
 */
export async function downloadZip(
  entries: ZipEntry[],
  zipName: string,
  onProgress?: (done: number, total: number) => void,
) {
  const chunks: Uint8Array[] = [];
  let failed: Error | null = null;
  const zip = new Zip((err, chunk) => {
    if (err) failed = err;
    else chunks.push(chunk);
  });

  for (let i = 0; i < entries.length; i++) {
    const bytes = await fetchBytes(entries[i].url);
    const file = new ZipPassThrough(entries[i].name);
    zip.add(file);
    file.push(bytes, true);
    onProgress?.(i + 1, entries.length);
  }
  zip.end();
  if (failed) throw failed;

  // fflate's chunks are plain Uint8Arrays; newer TS lib types just can't prove
  // they aren't backed by a SharedArrayBuffer.
  saveBlob(new Blob(chunks as unknown as BlobPart[], { type: "application/zip" }), zipName);
}
