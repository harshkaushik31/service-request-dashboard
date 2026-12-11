"use client";

import { useEffect, useState } from "react";

// Becomes true only after `active` has stayed true for `delayMs`. Used to show a "slow connection" message without flashing it on fast loads.
export function useDelayedFlag(active: boolean, delayMs: number): boolean {
  const [elapsed, setElapsed] = useState(false);

  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => setElapsed(true), delayMs);
    return () => {
      clearTimeout(timer);
      setElapsed(false);
    };
  }, [active, delayMs]);

  return active && elapsed;
}