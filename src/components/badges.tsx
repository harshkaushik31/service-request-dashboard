import type { Priority, Status } from "@/lib/types";
import { STATUS_BG, StatusIcon } from "./status-icon";

const PRIORITY_LEVEL: Record<Priority, number> = { Low: 1, Medium: 2, High: 3 };

export const PRIORITY_BG: Record<Priority, string> = {
  High: "bg-high",
  Medium: "bg-medium",
  Low: "bg-low",
};

const pill = "inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-2.5 py-0.5 text-sm font-bold text-ink";

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`${pill} ${STATUS_BG[status]}`}>
      <StatusIcon status={status} />
      {status}
    </span>
  );
}

/** Three ascending bars, like a signal meter: 1 = low, 3 = high. */
export function PriorityMeter({ priority }: { priority: Priority }) {
  const level = PRIORITY_LEVEL[priority];
  return (
    <svg width="14" height="12" viewBox="0 0 14 12" aria-hidden className="shrink-0">
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={i * 5}
          y={8 - i * 4}
          width="3.5"
          height={4 + i * 4}
          rx="0.5"
          fill="currentColor"
          opacity={i < level ? 1 : 0.25}
        />
      ))}
    </svg>
  );
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={`${pill} ${PRIORITY_BG[priority]}`}>
      <PriorityMeter priority={priority} />
      {priority} priority
    </span>
  );
}
