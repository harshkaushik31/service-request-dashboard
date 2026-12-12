import Link from "next/link";
import { formatShortDate } from "@/lib/format";
import type { ServiceRequest } from "@/lib/types";
import { PriorityBadge, StatusBadge } from "./badges";

export function RequestCard({ request }: { request: ServiceRequest }) {
  return (
    <Link href={`/requests/${request.id}`} className="brut brut-press flex h-full flex-col bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <StatusBadge status={request.status} />
        <span className="text-sm font-bold tabular-nums">{request.id}</span>
      </div>

      <h2 className="mt-3 text-lg leading-snug font-bold">{request.title}</h2>
      <p className="mt-1 line-clamp-2 text-[15px] leading-relaxed text-ink-soft">{request.description}</p>

      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 pt-4 text-sm">
        <PriorityBadge priority={request.priority} />
        <span className="font-medium">{request.category}</span>
        <span className="ml-auto text-ink-soft">Updated {formatShortDate(request.lastUpdated)}</span>
      </div>
    </Link>
  );
}
