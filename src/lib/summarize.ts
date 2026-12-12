import { STATUSES, type ServiceRequest, type Status } from "./types";

export interface RequestSummary {
  total: number;
  byStatus: Record<Status, number>;
  open: number; // not completed
  highPriority: number;
}

/** Counts used by the workload overview at the top of the dashboard. */
export function summarize(requests: ServiceRequest[]): RequestSummary {
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<Status, number>;
  let highPriority = 0;

  for (const r of requests) {
    byStatus[r.status] += 1;
    if (r.priority === "High") highPriority += 1;
  }

  return {
    total: requests.length,
    byStatus,
    open: requests.length - byStatus.Completed,
    highPriority,
  };
}
