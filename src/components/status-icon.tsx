import type { Status } from "@/lib/types";

/**
 * Status glyph: an empty ring (not started), a half-filled ring (in progress)
 * and a filled check (done). Status reads by shape as well as colour.
 */
export function StatusIcon({ status, size = 16 }: { status: Status; size?: number }) {
  const svgProps = { width: size, height: size, viewBox: "0 0 16 16", "aria-hidden": true, className: "shrink-0" };

  if (status === "Completed") {
    return (
      <svg {...svgProps}>
        <circle cx="8" cy="8" r="7" fill="currentColor" />
        <path
          d="M4.8 8.3l2.1 2.1 4.3-4.6"
          fill="none"
          stroke="white"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg {...svgProps}>
      <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.75" />
      {status === "In Progress" && <path d="M8 3.5a4.5 4.5 0 0 1 0 9z" fill="currentColor" />}
    </svg>
  );
}

/** Background colour for each status. Text on these is always black. */
export const STATUS_BG: Record<Status, string> = {
  Pending: "bg-pending",
  "In Progress": "bg-progress",
  Completed: "bg-done",
};
