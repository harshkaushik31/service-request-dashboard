"use client";

import type { ReactNode } from "react";
import { CURRENT_EMPLOYEE } from "@/lib/config";
import type { RequestSummary } from "@/lib/summarize";
import type { Priority, RequestFilters, Status } from "@/lib/types";
import { PriorityMeter } from "./badges";
import { STATUS_BG, StatusIcon } from "./status-icon";

interface WorkloadBentoProps {
  summary: RequestSummary | null;
  filters: Required<RequestFilters>;
  onChange: (patch: Partial<RequestFilters>) => void;
}

/**
 * Bento grid at the top of the dashboard: a greeting with the open count,
 * then one tile per status (each tile is also the filter for that status)
 * and a high-priority tile.
 */
export function WorkloadBento({ summary, filters, onChange }: WorkloadBentoProps) {
  const count = (n: number | undefined) => (summary ? n : "–");
  const toggleStatus = (s: Status | "") => onChange({ status: filters.status === s ? "" : s });
  const togglePriority = (p: Priority) => onChange({ priority: filters.priority === p ? "" : p });

  return (
    <section aria-label="Your workload" className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      <div className="brut col-span-2 flex flex-col justify-between gap-4 bg-accent p-4 sm:row-span-2 sm:p-5">
        <p className="text-lg font-bold">Hi, {CURRENT_EMPLOYEE}</p>
        <p className="text-[28px] leading-tight font-bold sm:text-4xl">
          {summary ? (
            <>
              {summary.open} open request{summary.open === 1 ? "" : "s"}
            </>
          ) : (
            "Loading your workload…"
          )}
        </p>
        {summary && (
          <p className="text-[15px] font-medium">
            {summary.byStatus.Pending} waiting to start, {summary.byStatus["In Progress"]} in progress
          </p>
        )}
      </div>

      <Tile
        label="All requests"
        value={count(summary?.total)}
        active={filters.status === ""}
        onClick={() => toggleStatus("")}
        className="bg-white"
      />
      {(["Pending", "In Progress", "Completed"] as const).map((s) => (
        <Tile
          key={s}
          label={s}
          icon={<StatusIcon status={s} size={18} />}
          value={count(summary?.byStatus[s])}
          active={filters.status === s}
          onClick={() => toggleStatus(s)}
          className={STATUS_BG[s]}
        />
      ))}
    </section>
  );
}

interface TileProps {
  label: string;
  value: ReactNode;
  active: boolean;
  onClick: () => void;
  className: string;
  icon?: ReactNode;
  wide?: boolean;
}

function Tile({ label, value, active, onClick, className, icon, wide }: TileProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`brut brut-press flex min-h-24 p-3 text-left text-ink sm:p-4 ${
        wide ? "items-center justify-between" : "flex-col justify-between"
      } ${className}`}
    >
      <span className="flex items-center gap-1.5 text-[15px] font-bold">
        {icon}
        {label}
      </span>
      <span className="flex items-end justify-between gap-2">
        <span className="text-4xl leading-none font-bold tabular-nums">{value}</span>
        {active && (
          <span className="rounded-full border-2 border-ink bg-white px-2 py-0.5 text-xs font-bold">Showing</span>
        )}
      </span>
    </button>
  );
}
