import { daysOnMarket, formatDate, formatPrice } from "@/lib/media/format";
import { PRICE_SOURCES, type MediaListing } from "@/lib/media/types";

/** Read-only sold details for Marketing. The API has already removed anything without consent. */
export function SoldInfo({ listing }: { listing: MediaListing }) {
  const dom = daysOnMarket(listing.first_seen_at, listing.sold_date);
  const source = PRICE_SOURCES.find((p) => p.value === listing.price_source)?.label;
  const hasAnything = listing.sold_confirmed || listing.storey_range || listing.marketing_notes;
  if (!hasAnything) return null;

  return (
    <section className="space-y-3 rounded-xl border border-neutral-200 bg-white p-4">
      <h2 className="text-sm font-semibold text-neutral-900">{listing.sold_confirmed ? "Sold details" : "Notes"}</h2>

      {listing.sold_details_hidden && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800 ring-1 ring-inset ring-amber-200">
          Consent not recorded: check with the agent before using the sold price or date.
        </p>
      )}

      <dl className="space-y-2 text-sm">
        {listing.sold_date && (
          <div className="flex justify-between gap-4">
            <dt className="text-neutral-500">Sold date</dt>
            <dd className="font-medium text-neutral-900">{formatDate(listing.sold_date)}</dd>
          </div>
        )}
        {listing.sold_price != null && (
          <div className="flex justify-between gap-4">
            <dt className="text-neutral-500">Sold price</dt>
            <dd className="text-right font-medium text-neutral-900">
              {formatPrice(listing.sold_price)}
              {source && <span className="block text-xs font-normal text-neutral-500">{source}</span>}
            </dd>
          </div>
        )}
        {dom !== null && (
          <div className="flex justify-between gap-4">
            <dt className="text-neutral-500">Days on market</dt>
            <dd className="text-right font-medium text-neutral-900">
              {dom} days
              <span className="block text-xs font-normal text-neutral-500">approx., from HomeUP&apos;s sync date</span>
            </dd>
          </div>
        )}
        {listing.storey_range && (
          <div className="flex justify-between gap-4">
            <dt className="text-neutral-500">Storey</dt>
            <dd className="font-medium text-neutral-900">{listing.storey_range}</dd>
          </div>
        )}
      </dl>

      {listing.marketing_notes && (
        <div>
          <p className="text-xs text-neutral-500">Marketing notes</p>
          <p className="whitespace-pre-line text-sm text-neutral-800">{listing.marketing_notes}</p>
        </div>
      )}
    </section>
  );
}
