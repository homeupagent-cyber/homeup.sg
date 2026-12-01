import {
  ORIGINALS_BUCKET,
  createOriginalUpload,
  getMediaListing,
  isUuid,
  json,
  requireMediaAdmin,
} from "@/lib/media/server";

export const dynamic = "force-dynamic";

/**
 * POST /api/media/listings/:id/originals/upload  { fileName, size }
 * Returns a signed upload token; the browser then uploads the file straight
 * to Storage, so large files never pass through Vercel.
 */
export async function POST(request: Request, { params }: { params: { id: string } }) {
  const { error } = await requireMediaAdmin();
  if (error) return error;
  if (!isUuid(params.id)) return json({ error: "Not found" }, 404);

  const body = (await request.json().catch(() => null)) as { fileName?: unknown; size?: unknown } | null;
  const fileName = typeof body?.fileName === "string" ? body.fileName : "";
  const size = typeof body?.size === "number" ? body.size : Number.NaN;
  if (!fileName) return json({ error: "fileName is required" }, 400);

  try {
    const listing = await getMediaListing(params.id);
    if (!listing) return json({ error: "Not found" }, 404);
    const result = await createOriginalUpload(params.id, fileName, size);
    if ("error" in result) return json({ error: result.error }, 400);
    return json({ bucket: ORIGINALS_BUCKET, ...result });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Could not prepare upload" }, 500);
  }
}
