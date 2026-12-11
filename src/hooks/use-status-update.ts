"use client";

import { useCallback, useRef, useState } from "react";
import { ApiError, updateRequestStatus } from "@/lib/api-client";
import type { ServiceRequest, Status } from "@/lib/types";

const UPDATE_TIMEOUT_MS = 10_000;

export type UpdateState =
  | { phase: "idle" }
  | { phase: "saving"; status: Status }
  | { phase: "success"; message: string }
  | { phase: "error"; message: string; status: Status };

interface Options {
  onSuccess: (updated: ServiceRequest) => void;
  onUncertain?: () => void;
}


//  Sends a status change to the API.

//  - Not optimistic: the UI only shows a new status once the server confirms it,
//    so the employee never sees a status that wasn't actually saved.
//  - A ref blocks duplicate submits immediately, even before React has
//    re-rendered the button as disabled (e.g. a fast double tap).

export function useStatusUpdate(id: string, { onSuccess, onUncertain }: Options) {
  const [state, setState] = useState<UpdateState>({ phase: "idle" });
  const inFlight = useRef(false);

  const update = useCallback(
    async (status: Status) => {
      if (inFlight.current) return;
      inFlight.current = true;
      setState({ phase: "saving", status });

      try {
        const updated = await updateRequestStatus(id, status, AbortSignal.timeout(UPDATE_TIMEOUT_MS));
        onSuccess(updated);
        setState({ phase: "success", message: `Status updated to ${updated.status}.` });
      } catch (err) {
        const timedOut = err instanceof DOMException && err.name === "TimeoutError";
        const networkDown = err instanceof ApiError && err.status === 0;

        if (timedOut || networkDown) {
          // The request may have reached the server. Re-check instead of guessing.
          setState({
            phase: "error",
            status,
            message: timedOut
              ? "The update is taking too long and could not be confirmed. Showing the latest saved status."
              : "You appear to be offline. The status was not updated.",
          });
          onUncertain?.();
        } else {
          setState({
            phase: "error",
            status,
            message: err instanceof Error ? err.message : "The status could not be updated.",
          });
        }
      } finally {
        inFlight.current = false;
      }
    },
    [id, onSuccess, onUncertain],
  );

  const reset = useCallback(() => setState({ phase: "idle" }), []);

  return { state, update, reset, isSaving: state.phase === "saving" };
}