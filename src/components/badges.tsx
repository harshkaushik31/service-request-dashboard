import type { Priority, Status } from "@/lib/types";

const STATUS_STYLES: Record<Status, string> = {
  Pending: "bg-amber-100 text-amber-800 ring-amber-200",
  "In Progress": "bg-blue-100 text-blue-800 ring-blue-200",
  Completed: "bg-emerald-100 text-emerald-800 ring-emerald-200",
};

const PRIORITY_STYLES: Record<Priority, string> = {
  High: "bg-red-50 text-red-700 ring-red-200",
  Medium: "bg-orange-50 text-orange-700 ring-orange-200",
  Low: "bg-slate-100 text-slate-600 ring-slate-200",
};

const base = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset";

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`${base} ${STATUS_STYLES[status]}`}>{status}</span>;
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return <span className={`${base} ${PRIORITY_STYLES[priority]}`}>{priority} priority</span>;
}