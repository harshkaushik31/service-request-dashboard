"use client";

import { useOnlineStatus } from "@/hooks/use-online-status";

export function OfflineBanner() {
  const online = useOnlineStatus();
  if (online) return null;
  return (
    <div role="status" className="border-t-2 border-ink bg-medium px-4 py-2 text-center text-sm font-bold text-ink">
      You&apos;re offline. New data can&apos;t be loaded and status changes can&apos;t be saved until you reconnect.
    </div>
  );
}
