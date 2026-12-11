"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchRequests } from "@/lib/api-client";
import type { RequestFilters, ServiceRequest } from "@/lib/types";

const LIST_TIMEOUT_MS = 15_000;

// Loads the employee's service requests for the given filters. Every filter change starts a new request. Older requests are cancelled with an AbortController, and their results are ignored if they still arrive, so the list always matches the filters currently selected.
export function useServiceRequests(filters: RequestFilters) {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const { q = "", status = "", priority = "" } = filters;

  useEffect(() => {
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, LIST_TIMEOUT_MS);

    setIsLoading(true);
    setError(null);

    fetchRequests({ q, status, priority }, controller.signal)
      .then((data) => {
        // A newer filter has replaced this one: drop the outdated result.
        if (controller.signal.aborted) return;
        setRequests(data);
        setIsLoading(false);
      })
      .catch((err: Error) => {
        // Cancelled because the filters changed: not an error to show.
        if (controller.signal.aborted && !timedOut) return;
        // Don't leave results from other filters on screen next to an error.
        setRequests([]);
        setError(timedOut ? "The server is taking too long to respond." : err.message);
        setIsLoading(false);
      })
      .finally(() => clearTimeout(timer));

    // Runs before the next effect (filter changed / retry) and on unmount.
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q, status, priority, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  return { requests, isLoading, error, reload };
}