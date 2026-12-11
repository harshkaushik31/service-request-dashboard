"use client";

import { useEffect, useState } from "react";
import { fetchRequests } from "@/lib/api-client";
import type { RequestFilters, ServiceRequest } from "@/lib/types";

export function useServiceRequests(filters: RequestFilters) {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { q = "", status = "", priority = "" } = filters;

  useEffect(() => {
    setIsLoading(true);
    setError(null);

    fetchRequests({ q, status, priority })
      .then((data) => setRequests(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, [q, status, priority]);

  return { requests, isLoading, error };
}