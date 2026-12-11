"use client";

import { useRequestFilters } from "@/hooks/use-request-filters";
import { useServiceRequests } from "@/hooks/use-service-requests";
import { FilterBar } from "./filter-bar";
import { RequestCard } from "./request-card";

export function Dashboard() {
  const { filters, setFilters, clearFilters } = useRequestFilters();
  const { requests, isLoading, error } = useServiceRequests(filters);

  return (
    <div className="space-y-4">
      <FilterBar filters={filters} onChange={setFilters} onClear={clearFilters} />

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {isLoading ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : (
        <>
          <p className="text-sm text-slate-500">
            {requests.length} request{requests.length === 1 ? "" : "s"}
          </p>
          <ul className="space-y-3">
            {requests.map((r) => (
              <li key={r.id}>
                <RequestCard request={r} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}