"use client";

import { useState } from "react";
import { useStatusUpdate } from "@/hooks/use-status-update";
import { STATUSES, type ServiceRequest, type Status } from "@/lib/types";
import { useOnlineStatus } from "@/hooks/use-online-status";

interface StatusUpdaterProps {
  request: ServiceRequest;
  onUpdated: (updated: ServiceRequest) => void;
  onUncertain?: () => void;
}

export function StatusUpdater({ request, onUpdated, onUncertain }: StatusUpdaterProps) {
  const [selected, setSelected] = useState<Status>(request.status);
  const { state, update, reset, isSaving } = useStatusUpdate(request.id, {
    onSuccess: onUpdated,
    onUncertain,
  });

  const online = useOnlineStatus();
  const unchanged = selected === request.status;

  return (
    <section aria-labelledby="update-status-heading" className="space-y-3">
      <h2 id="update-status-heading" className="font-semibold text-slate-900">
        Update status
      </h2>

      <fieldset disabled={isSaving} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <legend className="sr-only">New status</legend>
        {STATUSES.map((s) => (
          <label
            key={s}
            className={`flex h-12 cursor-pointer items-center justify-center rounded-lg border text-sm font-medium transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-300 ${selected === s
                ? "border-blue-600 bg-blue-50 text-blue-800"
                : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
              } ${isSaving ? "cursor-not-allowed opacity-60" : ""}`}
          >
            <input
              type="radio"
              name="status"
              value={s}
              checked={selected === s}
              onChange={() => {
                setSelected(s);
                if (state.phase !== "saving") reset();
              }}
              className="sr-only"
            />
            {s}
            {s === request.status && <span className="ml-1 text-xs font-normal text-slate-500">(current)</span>}
          </label>
        ))}
      </fieldset>

      <button
        type="button"
        onClick={() => update(selected)}
        disabled={isSaving || unchanged || !online}
        aria-busy={isSaving}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
      >
        {isSaving && (
          <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
        )}
        {isSaving
          ? "Saving…"
          : !online
            ? "Offline: reconnect to update"
            : unchanged
              ? "Choose a new status"
              : `Change to ${selected}`}
      </button>

      {/* Screen readers announce changes in this region */}
      <div aria-live="polite" role="status">
        {state.phase === "success" && (
          <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">✓ {state.message}</p>
        )}
        {state.phase === "error" && (
          <div className="flex flex-col gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between">
            <p>
              <strong>Not saved.</strong> {state.message}
            </p>
            <button
              type="button"
              onClick={() => update(state.status)}
              className="h-10 shrink-0 rounded-md border border-red-300 bg-white px-3 font-medium text-red-800 hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        )}
      </div>
    </section>
  );
}