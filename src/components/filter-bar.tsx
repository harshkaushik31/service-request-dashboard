"use client";

import { useEffect, useState } from "react";
import { PRIORITIES, STATUSES, type Priority, type RequestFilters, type Status } from "@/lib/types";

interface FilterBarProps {
  filters: Required<RequestFilters>;
  onChange: (patch: Partial<RequestFilters>) => void;
  onClear: () => void;
}

const SEARCH_DEBOUNCE_MS = 300;

export function FilterBar({ filters, onChange, onClear }: FilterBarProps) {
  // Local state so typing feels instant; the URL is updated after a short pause.
  const [search, setSearch] = useState(filters.q);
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
    <section aria-label="Filters" className="space-y-3">
      <div>
        <label htmlFor="search" className="sr-only">
          Search by title
        </label>
        <input
          id="search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title…"
          className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div role="group" aria-label="Filter by status" className="flex gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
          {(["", ...STATUSES] as const).map((s) => {
            const active = filters.status === s;
            return (
              <button
                key={s || "all"}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ status: s as Status | "" })}
                className={`h-9 shrink-0 rounded-md px-3 text-sm font-medium transition ${
                  active ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {s || "All"}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 sm:ml-auto">
          <label htmlFor="priority" className="text-sm text-slate-600">
            Priority
          </label>
          <select
            id="priority"
            value={filters.priority}
            onChange={(e) => onChange({ priority: e.target.value as Priority | "" })}
            className="h-10 flex-1 rounded-lg border border-slate-300 bg-white px-2 text-sm sm:flex-none"
          >
            <option value="">All</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          {hasFilters && (
            <button
              type="button"
              onClick={onClear}
              className="h-10 rounded-lg px-3 text-sm font-medium text-blue-700 hover:bg-blue-50"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </section>
  );
}