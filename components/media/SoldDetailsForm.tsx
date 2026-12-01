"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CONSENT_OPTIONS, PRICE_SOURCES, type MediaListing, type SoldDetailsInput } from "@/lib/media/types";

const FIELD =
  "w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-200";

type FormState = Omit<SoldDetailsInput, "sold_price"> & { sold_price: string };

function fromListing(l: MediaListing): FormState {
  return {
    sold_confirmed: l.sold_confirmed,
    sold_date: l.sold_date,
    sold_price: l.sold_price != null ? String(l.sold_price) : "",
    price_source: l.price_source,
    storey_range: l.storey_range,
    seller_consent: l.seller_consent,
    consent_date: l.consent_date,
    consent_note: l.consent_note,
    marketing_notes: l.marketing_notes,
  };
}

export function SoldDetailsForm({
  listing,
  onSaved,
}: {
  listing: MediaListing;
  onSaved: (listing: MediaListing) => void;
}) {
  const [form, setForm] = useState<FormState>(() => fromListing(listing));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  useEffect(() => setForm(fromListing(listing)), [listing]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setMessage(null);
  };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/media/listings/${listing.listing_id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, sold_price: form.sold_price.replace(/[^\d.]/g, "") || null }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Could not save");
      onSaved(body.listing as MediaListing);
      setMessage({ kind: "ok", text: "Saved" });
    } catch (err) {
      setMessage({ kind: "error", text: err instanceof Error ? err.message : "Could not save" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-3 rounded-xl border border-neutral-200 bg-white p-4">
      <h2 className="text-sm font-semibold text-neutral-900">Sold details</h2>

      <label className="flex items-center gap-2 text-sm text-neutral-800">
        <input
          type="checkbox"
          checked={form.sold_confirmed}
          onChange={(e) => set("sold_confirmed", e.target.checked)}
          className="h-4 w-4 rounded border-neutral-300"
        />
        Sold (confirmed by staff)
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="space-y-1 text-xs text-neutral-600">
          Sold date{form.sold_confirmed ? " (required)" : ""}
          <input
            type="date"
            value={form.sold_date ?? ""}
            onChange={(e) => set("sold_date", e.target.value || null)}
            className={FIELD}
          />
        </label>
        <label className="space-y-1 text-xs text-neutral-600">
          Sold price (SGD)
          <input
            inputMode="numeric"
            value={form.sold_price}
            onChange={(e) => set("sold_price", e.target.value)}
            placeholder="e.g. 688000"
            className={FIELD}
          />
        </label>
      </div>

      <label className="block space-y-1 text-xs text-neutral-600">
        Price source{form.sold_price ? " (required)" : ""}
        <select
          value={form.price_source ?? ""}
          onChange={(e) => set("price_source", (e.target.value || null) as FormState["price_source"])}
          className={FIELD}
        >
          <option value="">Choose a source</option>
          {PRICE_SOURCES.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1 text-xs text-neutral-600">
        Storey range (shown instead of the unit number)
        <input
          value={form.storey_range ?? ""}
          onChange={(e) => set("storey_range", e.target.value || null)}
          placeholder="e.g. 10 to 12"
          className={FIELD}
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="space-y-1 text-xs text-neutral-600">
          Seller consent
          <select
            value={form.seller_consent}
            onChange={(e) => set("seller_consent", e.target.value as FormState["seller_consent"])}
            className={FIELD}
          >
            {CONSENT_OPTIONS.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-xs text-neutral-600">
          Consent date
          <input
            type="date"
            value={form.consent_date ?? ""}
            onChange={(e) => set("consent_date", e.target.value || null)}
            className={FIELD}
          />
        </label>
      </div>

      <label className="block space-y-1 text-xs text-neutral-600">
        Consent note (who agreed and how)
        <input
          value={form.consent_note ?? ""}
          onChange={(e) => set("consent_note", e.target.value || null)}
          placeholder="e.g. WhatsApp, 2 Nov 2026"
          className={FIELD}
        />
      </label>

      <label className="block space-y-1 text-xs text-neutral-600">
        Marketing notes
        <textarea
          rows={3}
          value={form.marketing_notes ?? ""}
          onChange={(e) => set("marketing_notes", e.target.value || null)}
          placeholder="Hooks for the video, e.g. 3 offers in the first weekend"
          className={FIELD}
        />
      </label>

      <p className="text-xs text-neutral-500">
        Marketing only sees the sold price and date when consent is Yes. Units with consent No are hidden from
        Marketing.
      </p>

      <div className="flex items-center gap-3">
        <Button type="submit" size="sm" disabled={saving}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save
        </Button>
        {message && (
          <span className={message.kind === "ok" ? "text-sm text-emerald-700" : "text-sm text-red-600"}>
            {message.text}
          </span>
        )}
      </div>
    </form>
  );
}
