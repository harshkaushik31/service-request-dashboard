"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { isPriority, isStatus, type RequestFilters } from "@/lib/types";

// Filters live in the URL (?q=&status=&priority=) so they survive opening a request and pressing Back, and can be shared as a link. The URL is updated with the native History API rather than router.replace(): Next.js keeps useSearchParams in sync with it, and it doesn't make a server round trip, so filters keep working on slow or offline connections.
export function useRequestFilters() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const filters = useMemo<Required<RequestFilters>>(() => {
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    return {
      q: searchParams.get("q") ?? "",
      status: isStatus(status) ? status : "",
      priority: isPriority(priority) ? priority : "",
    };
  }, [searchParams]);

  const setFilters = useCallback(
    (patch: Partial<RequestFilters>) => {
      // Start from the current URL so quick successive changes don't overwrite each other.
      const params = new URLSearchParams(window.location.search);
      for (const [key, value] of Object.entries(patch)) {
        if (value) params.set(key, value);
        else params.delete(key);
      }
      const qs = params.toString();
      window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
    },
    [pathname],
  );

  const clearFilters = useCallback(() => {
    window.history.replaceState(null, "", pathname);
  }, [pathname]);

  return { filters, setFilters, clearFilters };
}