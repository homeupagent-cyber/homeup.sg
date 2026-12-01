import { json, listMediaCards, requireMediaAdmin } from "@/lib/media/server";
import { FLAT_TYPES } from "@/lib/media/types";

export const dynamic = "force-dynamic";

const STATUSES = new Set(["all", "live", "delisted", "sold"]);

/** GET /api/media/listings?status=&flat_type=&listed_as=&q= */
export async function GET(request: Request) {
  const { error } = await requireMediaAdmin();
  if (error) return error;

  const params = new URL(request.url).searchParams;
  const status = params.get("status");
  const flatType = params.get("flat_type");
  const listedAs = params.get("listed_as");

  try {
    const items = await listMediaCards({
      status: status && STATUSES.has(status) ? status : null,
      flatType: flatType && (FLAT_TYPES as readonly string[]).includes(flatType) ? flatType : null,
      listedAs: listedAs === "sell" || listedAs === "rent" ? listedAs : null,
      q: params.get("q")?.slice(0, 100) ?? null,
    });
    return json({ items });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Could not load the library" }, 500);
  }
}
