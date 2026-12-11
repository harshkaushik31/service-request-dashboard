import type { SimFail, SimLatency } from "./simulate";

// Client-side storage for the network simulator settings. They are sent to the mock API as headers by api-client.ts.
export interface SimSettings {
  latency: SimLatency;
  fail: SimFail;
}

const STORAGE_KEY = "sim-settings";
export const DEFAULT_SIM_SETTINGS: SimSettings = { latency: "normal", fail: "none" };

export function getSimSettings(): SimSettings {
  if (typeof window === "undefined") return DEFAULT_SIM_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_SIM_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SIM_SETTINGS;
  } catch {
    return DEFAULT_SIM_SETTINGS;
  }
}

export function saveSimSettings(settings: SimSettings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Storage can be unavailable (private mode); the simulator just won't persist between sessions.
  }
}