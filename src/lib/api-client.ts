import { CURRENT_EMPLOYEE } from "./config";
import { getSimSettings } from "./sim-settings";
import type { RequestFilters, ServiceRequest, Status } from "./types";

// Error with a user-friendly message and the HTTP status (0 = network error).
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function apiFetch<T>(url: string, init: RequestInit = {}): Promise<T> {
  const sim = getSimSettings();
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: {
        "content-type": "application/json",
        "x-sim-latency": sim.latency,
        "x-sim-fail": sim.fail,
        ...init.headers,
      },
    });
  } catch (err) {
    // Let callers tell "cancelled on purpose" apart from real failures.
    if (err instanceof DOMException && (err.name === "AbortError" || err.name === "TimeoutError")) {
      throw err;
    }
    throw new ApiError("Can't reach the server. Check your internet connection.", 0);
  }

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(body?.error ?? `Request failed (${res.status})`, res.status);
  }
  return body.data as T;
}

export function fetchRequests(filters: RequestFilters, signal?: AbortSignal) {
  const params = new URLSearchParams({ assignedTo: CURRENT_EMPLOYEE });
  if (filters.q?.trim()) params.set("q", filters.q.trim());
  if (filters.status) params.set("status", filters.status);
  if (filters.priority) params.set("priority", filters.priority);
  return apiFetch<ServiceRequest[]>(`/api/requests?${params}`, { signal });
}

export function fetchRequest(id: string, signal?: AbortSignal) {
  return apiFetch<ServiceRequest>(`/api/requests/${encodeURIComponent(id)}`, { signal });
}

export function updateRequestStatus(id: string, status: Status, signal?: AbortSignal) {
  return apiFetch<ServiceRequest>(`/api/requests/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
    signal,
  });
}