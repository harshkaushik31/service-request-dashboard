"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchRequest } from "@/lib/api-client";
import type { ServiceRequest } from "@/lib/types";

// Loads a single service request. Same cancel-on-change pattern as the list.
export function useServiceRequest(id: string) {
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    fetchRequest(id, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setRequest(data);
        setIsLoading(false);
      })
      .catch((err: Error) => {
        if (controller.signal.aborted) return;
        setError(err);
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [id, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  return { request, setRequest, isLoading, error, reload };
}