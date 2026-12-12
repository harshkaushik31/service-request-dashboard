"use client";

import type { ReactNode } from "react";
import { useDelayedFlag } from "@/hooks/use-delayed-flag";
import { useServiceRequest } from "@/hooks/use-service-request";
import { ApiError } from "@/lib/api-client";
import { formatDate } from "@/lib/format";
import { BackLink } from "./back-link";
import { PRIORITY_BG, PriorityMeter } from "./badges";
import { DetailsSkeleton, ErrorState, SlowNotice } from "./states";
import { STATUS_BG, StatusIcon } from "./status-icon";
import { StatusUpdater } from "./status-updater";

export function RequestDetails({ id }: { id: string }) {
  const { request, setRequest, isLoading, error, reload } = useServiceRequest(id);
  const isSlow = useDelayedFlag(!request && isLoading, 3000);

  if (!request && isLoading) {
    return (
      <div className="space-y-5">
        <BackLink />
        <p className="sr-only" role="status">
          Loading request…
        </p>
        {isSlow && <SlowNotice />}
        <DetailsSkeleton />
      </div>
    );
  }

  if (!request) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className="space-y-5">
        <BackLink />
        <ErrorState
          title={notFound ? "Request not found" : "Couldn't load this request"}
          message={error?.message ?? "Something went wrong."}
          onRetry={notFound ? undefined : reload}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <BackLink />

      {/* Bento grid: 2 columns on phones, 4 on wider screens */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <header className="brut col-span-2 bg-white p-4 sm:col-span-4 sm:p-5">
          <p className="flex gap-3 text-[15px] font-bold text-ink-soft">
            <span className="tabular-nums">{request.id}</span>
            <span>{request.category}</span>
          </p>
          <h1 className="mt-1 text-[28px] leading-tight font-bold sm:text-4xl">{request.title}</h1>
        </header>

        <Tile label="Status" className={STATUS_BG[request.status]}>
          <span className="flex items-center gap-2">
            <StatusIcon status={request.status} size={22} />
            {request.status}
          </span>
        </Tile>
        <Tile label="Priority" className={PRIORITY_BG[request.priority]}>
          <span className="flex items-center gap-2">
            <PriorityMeter priority={request.priority} />
            {request.priority}
          </span>
        </Tile>
        <Tile label="Assigned to" className="bg-white">
          {request.assignedTo}
        </Tile>
        <Tile label="Last updated" className="bg-white">
          {formatDate(request.lastUpdated)}
        </Tile>

        <section className="brut col-span-2 bg-white p-4 sm:col-span-4 sm:p-5">
          <h2 className="text-lg font-bold">Description</h2>
          <p className="mt-1 max-w-prose text-[17px] leading-relaxed">{request.description}</p>
        </section>

        <div className="brut col-span-2 bg-cream p-4 sm:col-span-4 sm:p-5">
          <StatusUpdater request={request} onUpdated={setRequest} onUncertain={reload} />
        </div>
      </div>
    </div>
  );
}

function Tile({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  return (
    <div className={`brut flex min-h-24 flex-col justify-between gap-2 p-3 sm:p-4 ${className}`}>
      <p className="text-sm font-bold">{label}</p>
      <p className="text-lg leading-tight font-bold">{children}</p>
    </div>
  );
}
