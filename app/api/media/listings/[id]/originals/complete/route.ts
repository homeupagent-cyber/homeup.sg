import { isUuid, json, requireMediaAdmin, syncOriginalPaths } from "@/lib/media/server";

export const dynamic = "force-dynamic";

/**
 * POST /api/media/listings/:id/originals/complete
 * Called after a batch of uploads: records every file now in the listing's
 * originals folder. Safe to call more than once.
 */
export async function POST(_request: Request, { params }: { params: { id: string } }) {
  const { error } = await requireMediaAdmin();
  if (error) return error;
  if (!isUuid(params.id)) return json({ error: "Not found" }, 404);

  try {
    const original_paths = await syncOriginalPaths(params.id);
    return json({ original_paths });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Could not record uploads";
    return json({ error: message }, message === "Listing not found" ? 404 : 500);
  }
}
