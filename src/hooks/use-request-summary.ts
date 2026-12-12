"use client";

import { useEffect, useState } from "react";
import { fetchRequests } from "@/lib/api-client";
import { summarize, type RequestSummary } from "@/lib/summarize";

/**
 * Loads all of the employee's requests (no filters) once, to show the
 * workload counts. Independent of the filtered list, so counts don't change
 * while the employee searches or filters. Returns null until loaded or if it
 * fails; the list below has its own error handling.
 */
export function useRequestSummary(): RequestSummary | null {
  const [summary, setSummary] = useState<RequestSummary | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchRequests({}, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setSummary(summarize(data));
      })
      .catch(() => {
        // Counts are a nice-to-have: show placeholders rather than a second error.
      });
    return () => controller.abort();
  }, []);

  return summary;
}
