"use client";

import { useEffect, useState } from "react";
import { PRIORITIES, type Priority, type RequestFilters } from "@/lib/types";

interface FilterBarProps {
  filters: Required<RequestFilters>;
  onChange: (patch: Partial<RequestFilters>) => void;
  onClear: () => void;
}

const SEARCH_DEBOUNCE_MS = 300;

/** Search and priority. Status filtering lives in the workload tiles above. */
export function FilterBar({ filters, onChange, onClear }: FilterBarProps) {
  // Local state so typing feels instant; the URL is updated after a short pause.
  const [search, setSearch] = useState(filters.q);

  // If the URL query is cleared elsewhere (e.g. "Clear filters" in the empty
  // state, or browser Back), empty the box too. Adjusting state during render
  // is React's recommended pattern for syncing with a changed prop.
  const [lastUrlQuery, setLastUrlQuery] = useState(filters.q);
  if (filters.q !== lastUrlQuery) {
    setLastUrlQuery(filters.q);
    if (filters.q === "") setSearch("");
  }

  useEffect(() => {
    if (search === filters.q) return;
    const timer = setTimeout(() => onChange({ q: search }), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [search, filters.q, onChange]);

  const hasFilters = Boolean(filters.q || filters.status || filters.priority);

  return (
    <section aria-label="Search and filters" className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <label htmlFor="search" className="sr-only">
          Search by title
        </label>
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2"
        >
          <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
          <path d="M13 13l4 4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
        <input
          id="search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title"
          className="brut h-12 w-full bg-white pr-3 pl-10 text-base font-medium outline-none placeholder:text-ink-soft"
        />
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="priority" className="font-bold">
          Priority
        </label>
        <select
          id="priority"
          value={filters.priority}
          onChange={(e) => onChange({ priority: e.target.value as Priority | "" })}
          className="brut h-12 flex-1 bg-white px-2 text-base font-medium sm:flex-none"
        >
          <option value="">All</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        {hasFilters && (
          <button type="button" onClick={onClear} className="brut brut-press h-12 bg-white px-4 font-bold">
            Clear
          </button>
        )}
      </div>
    </section>
  );
}
