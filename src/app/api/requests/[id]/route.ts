import { NextResponse } from "next/server";
import { getRequestById, updateRequestStatus } from "@/lib/mock-db";
import { getSimSettings, shouldFail, simulateLatency } from "@/lib/simulate";
import { isStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

// GET /api/requests/SR-1001
export async function GET(req: Request, { params }: Context) {
  const { id } = await params;
  const sim = getSimSettings(req);
  await simulateLatency(sim.latency);

  if (shouldFail(sim.fail, "list")) {
    return NextResponse.json({ error: "Service temporarily unavailable" }, { status: 503 });
  }

  const request = getRequestById(id);
  if (!request) {
    return NextResponse.json({ error: `Request ${id} not found` }, { status: 404 });
  }
  return NextResponse.json({ data: request });
}

// PATCH /api/requests/SR-1001  body: { "status": "In Progress" }
export async function PATCH(req: Request, { params }: Context) {
  const { id } = await params;
  const sim = getSimSettings(req);
  await simulateLatency(sim.latency);

  if (shouldFail(sim.fail, "update")) {
    return NextResponse.json({ error: "Could not save the update. Please try again." }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  if (!body || !isStatus(body.status)) {
    return NextResponse.json(
      { error: "Invalid status. Use Pending, In Progress or Completed." },
      { status: 400 },
    );
  }

  const updated = updateRequestStatus(id, body.status);
  if (!updated) {
    return NextResponse.json({ error: `Request ${id} not found` }, { status: 404 });
  }
  return NextResponse.json({ data: updated });
}