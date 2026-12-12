"use client";

import { useRouter } from "next/navigation";

/** Goes back so the dashboard keeps its filters; falls back to "/" on a direct visit. */
export function BackLink() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
      className="brut brut-press inline-flex h-11 items-center gap-1.5 bg-white px-3 font-bold"
    >
      <svg aria-hidden viewBox="0 0 16 16" className="size-4">
        <path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Back to requests
    </button>
  );
}
