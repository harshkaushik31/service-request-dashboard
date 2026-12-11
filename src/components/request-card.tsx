import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { ServiceRequest } from "@/lib/types";
import { PriorityBadge, StatusBadge } from "./badges";

export function RequestCard({ request }: { request: ServiceRequest }) {
  return (
    <Link
      href={`/requests/${request.id}`}
      className="block rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">
            {request.id} · {request.category}
          </p>
          <h2 className="mt-0.5 font-semibold text-slate-900">{request.title}</h2>
        </div>
        <StatusBadge status={request.status} />
      </div>
      <p className="mt-2 line-clamp-2 text-sm text-slate-600">{request.description}</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <PriorityBadge priority={request.priority} />
        <span className="text-xs text-slate-500">Updated {formatDate(request.lastUpdated)}</span>
      </div>
    </Link>
  );
}