"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { isPriority, isStatus, type RequestFilters } from "@/lib/types";

// Filters live in the URL (?q=&status=&priority=) so they survive opening a request and pressing Back, and can be shared as a link.

export function useRequestFilters() {
  const searchParams = useSearchParams();
  const router = useRouter();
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
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value) params.set(key, value);
        else params.delete(key);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [searchParams, router, pathname],
  );

  const clearFilters = useCallback(() => {
    router.replace(pathname, { scroll: false });
  }, [router, pathname]);

  return { filters, setFilters, clearFilters };
}       