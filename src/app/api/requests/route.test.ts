import { beforeEach, describe, expect, it } from "vitest";
import { GET } from "./route";
import { PATCH } from "./[id]/route";

// Fast simulated latency so the tests don't wait 0.3–1.5s per call.
const headers = { "content-type": "application/json", "x-sim-latency": "fast" };

function patch(id: string, body: unknown, extraHeaders: Record<string, string> = {}) {
  const req = new Request(`http://localhost/api/requests/${id}`, {
    method: "PATCH",
    headers: { ...headers, ...extraHeaders },
    body: JSON.stringify(body),
  });
  return PATCH(req, { params: Promise.resolve({ id }) });
}

describe("mock API", () => {
  beforeEach(() => {
    // Fresh copy of the seed data for every test.
    delete (globalThis as { __serviceRequests?: unknown }).__serviceRequests;
  });

  it("filters the list by assignee, status and priority from the query string", async () => {
    const res = await GET(
      new Request("http://localhost/api/requests?assignedTo=Alex&status=Pending&priority=High", { headers }),
    );
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.data.map((r: { id: string }) => r.id)).toEqual(["SR-1001", "SR-1005"]);
  });

  it("saves a valid status change and returns the updated request", async () => {
    const res = await patch("SR-1001", { status: "In Progress" });
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.data.status).toBe("In Progress");
    expect(new Date(body.data.lastUpdated).getTime()).toBeGreaterThan(Date.parse("2026-12-10T09:30:00.000Z"));
  });

  it("rejects invalid statuses and unknown requests without changing data", async () => {
    expect((await patch("SR-1001", { status: "Done" })).status).toBe(400);
    expect((await patch("SR-9999", { status: "Completed" })).status).toBe(404);

    const list = await GET(new Request("http://localhost/api/requests?q=network", { headers }));
    expect((await list.json()).data[0].status).toBe("Pending");
  });

  it("returns 503 and leaves the request unchanged when the simulator makes updates fail", async () => {
    const res = await patch("SR-1001", { status: "Completed" }, { "x-sim-fail": "update" });
    expect(res.status).toBe(503);

    const list = await GET(new Request("http://localhost/api/requests?q=network", { headers }));
    expect((await list.json()).data[0].status).toBe("Pending");
  });
});