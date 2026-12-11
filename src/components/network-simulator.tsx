"use client";

import { useEffect, useState } from "react";
import { DEFAULT_SIM_SETTINGS, getSimSettings, saveSimSettings, type SimSettings } from "@/lib/sim-settings";
import type { SimFail, SimLatency } from "@/lib/simulate";

// Demo-only panel for reviewers: makes the mock API slow or failing so the loading, slow-connection and error states can be tried out.
export function NetworkSimulator() {
  const [settings, setSettings] = useState<SimSettings>(DEFAULT_SIM_SETTINGS);

  // Read localStorage after mount so server and client render the same HTML.
  useEffect(() => setSettings(getSimSettings()), []);

  const update = (patch: Partial<SimSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSimSettings(next);
  };

  const active = settings.latency !== "normal" || settings.fail !== "none";

  return (
    <details className="rounded-xl border border-slate-200 bg-white p-3 text-sm">
      <summary className="cursor-pointer font-medium text-slate-700">
        Network simulator (demo)
        {active && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">active</span>}
      </summary>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="text-slate-600">API speed</span>
          <select
            value={settings.latency}
            onChange={(e) => update({ latency: e.target.value as SimLatency })}
            className="h-11 rounded-lg border border-slate-300 bg-white px-2 text-base sm:h-10 sm:text-sm"
          >
            <option value="fast">Fast (≈0.1s)</option>
            <option value="normal">Normal (0.3-1.5s, random)</option>
            <option value="slow">Slow (3-6s)</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-600">Simulate failure</span>
          <select
            value={settings.fail}
            onChange={(e) => update({ fail: e.target.value as SimFail })}
            className="h-11 rounded-lg border border-slate-300 bg-white px-2 text-base sm:h-10 sm:text-sm"
          >
            <option value="none">None</option>
            <option value="list">Loading requests fails</option>
            <option value="update">Status updates fail</option>
            <option value="all">API is down</option>
          </select>
        </label>
      </div>
      <p className="mt-2 text-xs text-slate-500">Applies to the next API call (change a filter or press Try again).</p>
    </details>
  );
}