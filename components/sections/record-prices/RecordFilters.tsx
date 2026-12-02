"use client";

import { useState, type ReactNode } from "react";

type Filter = "all" | "standing" | "overtaken";

interface RecordFiltersProps {
  counts: Record<Filter, number>;
  /** The record cards, already rendered on the server. This component never adds or removes them. */
  children: ReactNode;
}

const OPTIONS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "standing", label: "Still standing" },
  { value: "overtaken", label: "Since overtaken" },
];

/**
 * Filter buttons for the record cards on both record-price pages. They only set a data attribute on the grid; CSS on each
 * card hides it when it does not match. With JavaScript off the attribute stays "all", so every
 * card in the server-rendered HTML stays visible.
 */
export function RecordFilters({ counts, children }: RecordFiltersProps) {
  const [filter, setFilter] = useState<Filter>("all");

  return (
    <>
      <div role="group" aria-label="Filter records" className="mb-6 flex flex-wrap gap-2">
        {OPTIONS.map((option) => {
          const on = option.value === filter;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={on}
              aria-controls="record-grid"
              onClick={() => setFilter(option.value)}
              className={[
                "inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2",
                on
                  ? "border-amber-400 bg-amber-50 text-amber-900"
                  : "border-neutral-200 bg-white text-neutral-700 hover:border-primary-600 hover:text-neutral-900",
              ].join(" ")}
            >
              {option.label}
              <span className={on ? "text-amber-800" : "text-neutral-600"}>{counts[option.value]}</span>
            </button>
          );
        })}
      </div>
      <div
        id="record-grid"
        data-filter={filter}
        className="group/records grid gap-4 md:grid-cols-2"
      >
        {children}
      </div>
    </>
  );
}
