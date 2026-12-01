import {
  getMediaListing,
  isUuid,
  json,
  parseSoldDetails,
  requireMediaAdmin,
  requireMediaViewer,
  updateSoldDetails,
} from "@/lib/media/server";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

/** GET /api/media/listings/:id: one listing (admins and Marketing; Marketing gets the filtered view). */
export async function GET(request: Request, { params }: Ctx) {
  const { view, error } = await requireMediaViewer(request);
  if (error) return error;
  if (!isUuid(params.id)) return json({ error: "Not found" }, 404);

  try {
    const listing = await getMediaListing(params.id, view);
    if (!listing) return json({ error: "Not found" }, 404);
    return json({ listing });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Could not load listing" }, 500);
  }
}

/** PATCH /api/media/listings/:id: sold details and consent (admins only). */
export async function PATCH(request: Request, { params }: Ctx) {
  const { error } = await requireMediaAdmin();
  if (error) return error;
  if (!isUuid(params.id)) return json({ error: "Not found" }, 404);

  const body = await request.json().catch(() => null);
  const parsed = parseSoldDetails(body);
  if ("error" in parsed) return json({ error: parsed.error }, 400);

  try {
    const listing = await updateSoldDetails(params.id, parsed.value);
    if (!listing) return json({ error: "Not found" }, 404);
    return json({ listing });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Could not save" }, 500);
  }
}
