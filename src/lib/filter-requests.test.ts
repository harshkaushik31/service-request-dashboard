import { describe, expect, it } from "vitest";
import { filterRequests } from "./filter-requests";
import { SEED_REQUESTS } from "./seed-data";

describe("filterRequests", () => {
  it("shows only the employee's high-priority pending requests (example from the brief)", () => {
    const result = filterRequests(SEED_REQUESTS, {
      assignedTo: "Alex",
      status: "Pending",
      priority: "High",
    });

    expect(result.map((r) => r.id)).toEqual(["SR-1001", "SR-1005"]);
    expect(result.every((r) => r.assignedTo === "Alex" && r.status === "Pending" && r.priority === "High")).toBe(true);
  });

  it("never includes requests assigned to someone else", () => {
    const result = filterRequests(SEED_REQUESTS, { assignedTo: "Alex" });

    expect(result).toHaveLength(12);
    expect(result.some((r) => r.assignedTo !== "Alex")).toBe(false);
  });

  it("searches titles case-insensitively and ignores surrounding spaces", () => {
    const result = filterRequests(SEED_REQUESTS, { assignedTo: "Alex", q: "  REPLACE " });

    expect(result.map((r) => r.title)).toEqual([
      "Replace network equipment",
      "Replace door access card reader",
      "Replace flickering lights",
    ]);
  });

  it("combines search with filters and returns nothing when nothing matches", () => {
    expect(filterRequests(SEED_REQUESTS, { assignedTo: "Alex", q: "replace", status: "Completed" })).toHaveLength(1);
    expect(filterRequests(SEED_REQUESTS, { assignedTo: "Alex", q: "zzz" })).toEqual([]);
  });

  it("lists the most recently updated requests first", () => {
    const dates = filterRequests(SEED_REQUESTS, { assignedTo: "Alex" }).map((r) => r.lastUpdated);
    expect(dates).toEqual([...dates].sort().reverse());
  });
});