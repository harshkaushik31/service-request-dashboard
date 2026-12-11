import { NextResponse } from "next/server";
import { filterRequests } from "@/lib/filter-requests";
import { getAllRequests } from "@/lib/mock-db";
import { getSimSettings, shouldFail, simulateLatency } from "@/lib/simulate";
import { isPriority, isStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

// GET /api/requests?assignedTo=Alex&status=Pending&priority=High&q=network
export async function GET(req: Request) {
  const sim = getSimSettings(req);
  await simulateLatency(sim.latency);

  if (shouldFail(sim.fail, "list")) {
    return NextResponse.json({ error: "Service temporarily unavailable" }, { status: 503 });
  }

  const params = new URL(req.url).searchParams;
  const status = params.get("status");
  const priority = params.get("priority");

  const data = filterRequests(getAllRequests(), {
    assignedTo: params.get("assignedTo") ?? undefined,
    q: params.get("q") ?? undefined,
    status: isStatus(status) ? status : undefined,
    priority: isPriority(priority) ? priority : undefined,
  });

  return NextResponse.json({ data });
}