import { describe, expect, it } from "vitest";
import { filterRequests } from "./filter-requests";
import { SEED_REQUESTS } from "./seed-data";
import { summarize } from "./summarize";

describe("summarize", () => {
  it("counts the employee's requests by status and priority", () => {
    const mine = filterRequests(SEED_REQUESTS, { assignedTo: "Alex" });

    expect(summarize(mine)).toEqual({
      total: 12,
      byStatus: { Pending: 5, "In Progress": 3, Completed: 4 },
      open: 8,
      highPriority: 5,
    });
  });

  it("returns zeros for an empty list", () => {
    expect(summarize([])).toEqual({
      total: 0,
      byStatus: { Pending: 0, "In Progress": 0, Completed: 0 },
      open: 0,
      highPriority: 0,
    });
  });
});
