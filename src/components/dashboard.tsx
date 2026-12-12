"use client";

import { useEffect, useRef } from "react";
import { useDelayedFlag } from "@/hooks/use-delayed-flag";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { useRequestFilters } from "@/hooks/use-request-filters";
import { useRequestSummary } from "@/hooks/use-request-summary";
import { useServiceRequests } from "@/hooks/use-service-requests";
import { FilterBar } from "./filter-bar";
import { RequestCard } from "./request-card";
import { EmptyState, ErrorState, ListSkeleton, SlowNotice } from "./states";
import { WorkloadBento } from "./workload-bento";

const SLOW_AFTER_MS = 3000;

export function Dashboard() {
  const { filters, setFilters, clearFilters } = useRequestFilters();
  const { requests, isLoading, error, reload } = useServiceRequests(filters);
  const summary = useRequestSummary();
  const isSlow = useDelayedFlag(isLoading, SLOW_AFTER_MS);
  const online = useOnlineStatus();

  // When the connection comes back after a failed load, retry automatically.
  const wasOnline = useRef(online);
  useEffect(() => {
    if (online && !wasOnline.current && error) reload();
    wasOnline.current = online;
  }, [online, error, reload]);

  const hasFilters = Boolean(filters.q || filters.status || filters.priority);

  return (
    <div className="space-y-6">
      <WorkloadBento summary={summary} filters={filters} onChange={setFilters} />

      <FilterBar filters={filters} onChange={setFilters} onClear={clearFilters} />

      {/* Announced to screen readers when results change */}
      <p aria-live="polite" className="font-bold">
        {isLoading
          ? "Loading requests…"
          : error
            ? ""
            : `${requests.length} request${requests.length === 1 ? "" : "s"}`}
      </p>

      {isLoading ? (
        <>
          {isSlow && <SlowNotice />}
          <ListSkeleton />
        </>
      ) : error ? (
        <ErrorState
          title="Couldn't load your requests"
          message={online ? error : "You're offline. We'll try again when your connection is back."}
          onRetry={reload}
        />
      ) : requests.length === 0 ? (
        hasFilters ? (
          <EmptyState
            title="No matching requests"
            message="No requests match the selected search or filters."
            action={{ label: "Clear filters", onClick: clearFilters }}
          />
        ) : (
          <EmptyState title="You're all caught up" message="There are no service requests assigned to you." />
        )
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {requests.map((r) => (
            <li key={r.id}>
              <RequestCard request={r} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
