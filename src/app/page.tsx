import { Suspense } from "react";
import { Dashboard } from "@/components/dashboard";
import { ListSkeleton } from "@/components/states";

export default function HomePage() {
  return (
    <>
      <h1 className="sr-only">My service requests</h1>
      {/* useSearchParams() needs a Suspense boundary in the App Router */}
      <Suspense fallback={<ListSkeleton />}>
        <Dashboard />
      </Suspense>
    </>
  );
}
