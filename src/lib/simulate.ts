// Network simulation for the mock API, so we can reproduce slow connections, races and failures on demand.
// The client sends these headers (set from the in-app simulator panel):
//   x-sim-latency: "fast" | "normal" | "slow"
//   x-sim-fail:    "none" | "list" | "update" | "all"

export type SimLatency = "fast" | "normal" | "slow";
export type SimFail = "none" | "list" | "update" | "all";

const LATENCY_RANGES: Record<SimLatency, [number, number]> = {
  fast: [50, 150],
  normal: [300, 1500], // wide random range: responses can arrive out of order
  slow: [3000, 6000],
};

export function getSimSettings(req: Request): { latency: SimLatency; fail: SimFail } {
  const latency = (req.headers.get("x-sim-latency") ?? "normal") as SimLatency;
  const fail = (req.headers.get("x-sim-fail") ?? "none") as SimFail;
  return {
    latency: latency in LATENCY_RANGES ? latency : "normal",
    fail: ["none", "list", "update", "all"].includes(fail) ? fail : "none",
  };
}

export function simulateLatency(latency: SimLatency): Promise<void> {
  const [min, max] = LATENCY_RANGES[latency];
  const ms = min + Math.random() * (max - min);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function shouldFail(fail: SimFail, kind: "list" | "update"): boolean {
  return fail === "all" || fail === kind;
}