"use client";

import { useState } from "react";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { useStatusUpdate } from "@/hooks/use-status-update";
import { STATUSES, type ServiceRequest, type Status } from "@/lib/types";
import { STATUS_BG, StatusIcon } from "./status-icon";

const STATUS_HINT: Record<Status, string> = {
  Pending: "Not started yet",
  "In Progress": "Work has started",
  Completed: "Work is finished",
};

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
    <section aria-labelledby="update-status-heading" className="space-y-4">
      <h2 id="update-status-heading" className="text-lg font-bold">
        Update status
      </h2>

      <fieldset disabled={isSaving} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <legend className="sr-only">New status</legend>
        {STATUSES.map((s) => {
          const isSelected = selected === s;
          return (
            <label
              key={s}
              className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border-2 border-ink px-3 py-2 transition-[transform,box-shadow] duration-100 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-ink motion-reduce:transition-none sm:flex-col sm:items-start sm:gap-1 ${
                isSelected
                  ? `${STATUS_BG[s]} translate-x-[3px] translate-y-[3px] shadow-[1px_1px_0_0_#000]`
                  : "bg-white shadow-[4px_4px_0_0_#000] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#000]"
              } ${isSaving ? "cursor-not-allowed opacity-60" : ""}`}
            >
              <input
                type="radio"
                name="status"
                value={s}
                checked={isSelected}
                onChange={() => {
                  setSelected(s);
                  if (state.phase !== "saving") reset();
                }}
                className="sr-only"
              />
              <StatusIcon status={s} size={22} />
              <span className="flex flex-1 flex-col">
                <span className="font-bold">
                  {s}
                  {s === request.status && <span className="ml-1.5 text-sm font-medium">(current)</span>}
                </span>
                <span className="text-sm font-medium text-ink-soft">{STATUS_HINT[s]}</span>
              </span>
            </label>
          );
        })}
      </fieldset>

      {/* On phones the action stays in reach at the bottom of the screen */}
      <div className="sticky bottom-0 -mx-4 space-y-3 border-t-2 border-ink bg-cream px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:border-0 sm:p-0">
        <button
          type="button"
          onClick={() => update(selected)}
          disabled={isSaving || unchanged || !online}
          aria-busy={isSaving}
          className="brut brut-press flex h-13 w-full items-center justify-center gap-2 bg-ink px-5 text-[17px] font-bold text-white shadow-[4px_4px_0_0_var(--color-accent)] hover:shadow-[6px_6px_0_0_var(--color-accent)] disabled:cursor-not-allowed disabled:border-ink-soft disabled:bg-low disabled:text-ink-soft disabled:shadow-none sm:w-auto sm:min-w-60"
        >
          {isSaving && (
            <span
              aria-hidden
              className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none"
            />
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
            <p className="brut flex items-center gap-2 bg-done p-3 font-bold">
              <StatusIcon status="Completed" size={18} />
              {state.message}
            </p>
          )}
          {state.phase === "error" && (
            <div className="brut flex flex-col gap-3 bg-high p-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-medium">
                <strong>Not saved.</strong> {state.message}
              </p>
              <button
                type="button"
                onClick={() => update(state.status)}
                className="brut brut-press h-11 shrink-0 bg-white px-4 font-bold"
              >
                Try again
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
