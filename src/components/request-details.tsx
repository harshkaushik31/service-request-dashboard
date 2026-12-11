"use client";

import { useServiceRequest } from "@/hooks/use-service-request";
import { ApiError } from "@/lib/api-client";
import { formatDate } from "@/lib/format";
import { BackLink } from "./back-link";
import { PriorityBadge, StatusBadge } from "./badges";
import { StatusUpdater } from "./status-updater";

export function RequestDetails({ id }: { id: string }) {
  const { request, setRequest, isLoading, error, reload } = useServiceRequest(id);

  if (!request && isLoading) {
    return (
      <div className="space-y-4">
        <BackLink />
        <p className="text-sm text-slate-500">Loading request…</p>
      </div>
    );
  }

  if (!request) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className="space-y-4">
        <BackLink />
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
          <p className="font-semibold">{notFound ? "Request not found" : "Couldn't load this request"}</p>
          <p className="mt-1 text-sm">{error?.message}</p>
          {!notFound && (
            <button
              type="button"
              onClick={reload}
              className="mt-3 h-10 rounded-md border border-red-300 bg-white px-3 text-sm font-medium hover:bg-red-100"
            >
              Try again
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <BackLink />

      <article className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <header className="space-y-2">
          <p className="text-sm font-medium text-slate-500">{request.id}</p>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{request.title}</h1>
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={request.status} />
            <PriorityBadge priority={request.priority} />
          </div>
        </header>

        <section>
          <h2 className="text-sm font-semibold text-slate-900">Description</h2>
          <p className="mt-1 text-slate-700">{request.description}</p>
        </section>

        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
          <Field label="Category" value={request.category} />
          <Field label="Priority" value={request.priority} />
          <Field label="Status" value={request.status} />
          <Field label="Assigned to" value={request.assignedTo} />
          <Field label="Last updated" value={formatDate(request.lastUpdated)} />
        </dl>

        <div className="border-t border-slate-100 pt-4">
          <StatusUpdater request={request} onUpdated={setRequest} onUncertain={reload} />
        </div>
      </article>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-900">{value}</dd>
    </div>
  );
}