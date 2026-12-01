import { getMediaListing, isUuid, json, requireMediaAdmin, signOriginals } from "@/lib/media/server";

export const dynamic = "force-dynamic";

/** GET /api/media/listings/:id/originals: download links that expire in 10 minutes. */
export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const { error } = await requireMediaAdmin();
  if (error) return error;
  if (!isUuid(params.id)) return json({ error: "Not found" }, 404);

  try {
    const listing = await getMediaListing(params.id);
    if (!listing) return json({ error: "Not found" }, 404);
    const files = await signOriginals(listing.original_paths);
    return json({ files });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Could not load originals" }, 500);
  }
}
