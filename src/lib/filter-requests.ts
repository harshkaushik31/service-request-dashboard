import type { RequestFilters, ServiceRequest } from "./types";

// Pure filtering function used by the API.
// Kept separate from the route handler so it can be unit tested.

export function filterRequests(
  requests: ServiceRequest[],
  filters: RequestFilters & { assignedTo?: string },
): ServiceRequest[] {
  const q = filters.q?.trim().toLowerCase() ?? "";

  return requests
    .filter((r) => !filters.assignedTo || r.assignedTo === filters.assignedTo)
    .filter((r) => !filters.status || r.status === filters.status)
    .filter((r) => !filters.priority || r.priority === filters.priority)
    .filter((r) => !q || r.title.toLowerCase().includes(q))
    .sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated));
}