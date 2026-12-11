"use client";

import { useEffect, useState } from "react";
import { fetchRequests } from "@/lib/api-client";
import type { RequestFilters, ServiceRequest } from "@/lib/types";

// Loads the employee's service requests for the given filters.
// Every filter change starts a new request. Older requests are cancelled with an AbortController, and their results are ignored if they still arrive, so the list always matches the filters currently selected.
export function useServiceRequests(filters: RequestFilters) {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { q = "", status = "", priority = "" } = filters;

  useEffect(() => {
    const controller = new AbortController();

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
        // Cancelled on purpose: not an error the employee needs to see.
        if (controller.signal.aborted) return;
        setError(err.message);
        setIsLoading(false);
      });

    // Runs before the next effect (filter changed) and on unmount.
    return () => controller.abort();
  }, [q, status, priority]);

  return { requests, isLoading, error };
}