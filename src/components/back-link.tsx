"use client";

import { useRouter } from "next/navigation";

// Goes back so the dashboard keeps its filters; falls back to "/" on a direct visit.
export function BackLink() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
      className="-ml-2 inline-flex h-10 items-center gap-1 rounded-lg px-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
    >
      <span aria-hidden>←</span> Back to requests
    </button>
  );
}