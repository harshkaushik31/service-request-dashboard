import { Suspense } from "react";
import { Dashboard } from "@/components/dashboard";

export default function HomePage() {
  return (
    <>
      <h1 className="mb-4 text-xl font-bold text-slate-900 sm:text-2xl">My service requests</h1>
      {/* useSearchParams() needs a Suspense boundary in the App Router */}
      <Suspense fallback={<p className="text-sm text-slate-500">Loading…</p>}>
        <Dashboard />
      </Suspense>
    </>
  );
}