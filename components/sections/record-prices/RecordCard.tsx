import { formatMoney, type RecordCardData } from "@/lib/data/record-prices-shared";

/**
 * One record card, shared by the HDB and condo record-price pages. A server component, so the
 * card is always in the HTML. It describes the sale as it stood when HomeUP sold it.
 */

const BADGE_TONE: Record<RecordCardData["badge"]["tone"], string> = {
  record: "bg-amber-50 text-amber-900 ring-amber-300",
  tie: "bg-primary-50 text-primary-800 ring-primary-200",
};

function CompareBar({
  label,
  price,
  percent,
  tone,
}: {
  label: string;
  price: number;
  percent: number;
  tone: "ours" | "prev";
}) {
  const fill = tone === "ours" ? "bg-amber-400" : "bg-neutral-300";
  return (
    <div className="flex items-center gap-3">
      <span className="w-[4.5rem] shrink-0 text-xs text-neutral-600 sm:w-20">{label}</span>
      <div className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-neutral-100" aria-hidden="true">
        <div className={`h-full rounded-full ${fill}`} style={{ width: `${percent}%` }} />
      </div>
      <span className="w-[5.5rem] shrink-0 text-right text-xs tabular-nums text-neutral-700">
        {formatMoney(price)}
      </span>
    </div>
  );
}

export function RecordCard({ card }: { card: RecordCardData }) {
  const { badge, comparison, comparisonPercent, caption } = card;

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg font-bold leading-snug text-neutral-900">{card.title}</h3>
          <p className="mt-0.5 text-sm text-neutral-600">{card.subtitle}</p>
        </div>
        <span
          className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ring-1 ${BADGE_TONE[badge.tone]}`}
        >
          {badge.label}
        </span>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-3">
        {card.figures.map((figure) => (
          <div key={figure.label}>
            <p className="text-xl font-bold leading-none tabular-nums text-neutral-900">
              {figure.dateTime ? <time dateTime={figure.dateTime}>{figure.value}</time> : figure.value}
            </p>
            <p className="mt-1.5 text-xs uppercase tracking-wide text-neutral-600">{figure.label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <CompareBar label="Our sale" price={card.price} percent={100} tone="ours" />
        <CompareBar label={comparison.label} price={comparison.price} percent={comparisonPercent} tone="prev" />
      </div>

      <p className="border-t border-neutral-200 pt-3 text-sm leading-relaxed text-neutral-700">
        <strong className="font-semibold text-neutral-900">{caption.lead}</strong>
        {caption.rest}
      </p>
    </article>
  );
}
