import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchRequests } from "@/lib/api-client";
import type { RequestFilters, ServiceRequest, Status } from "@/lib/types";
import { useServiceRequests } from "./use-service-requests";

vi.mock("@/lib/api-client", () => ({ fetchRequests: vi.fn() }));
const mockedFetch = vi.mocked(fetchRequests);

function makeRequest(id: string, status: Status): ServiceRequest {
    return {
        id,
        title: `Request ${id}`,
        description: "",
        category: "IT Support",
        priority: "High",
        status,
        assignedTo: "Alex",
        lastUpdated: "2026-12-10T00:00:00.000Z",
    };
}

// A promise we can resolve by hand, to control the order responses "arrive" in.
function deferred<T>() {
    let resolve!: (value: T) => void;
    let reject!: (reason: unknown) => void;
    const promise = new Promise<T>((res, rej) => {
        resolve = res;
        reject = rej;
    });
    return { promise, resolve, reject };
}

describe("useServiceRequests", () => {
    beforeEach(() => {
        mockedFetch.mockReset();
    });

    it("shows results for the latest filter even when an older response arrives last", async () => {
        const pendingCall = deferred<ServiceRequest[]>();
        const completedCall = deferred<ServiceRequest[]>();
        mockedFetch.mockReturnValueOnce(pendingCall.promise).mockReturnValueOnce(completedCall.promise);

        const { result, rerender } = renderHook((filters: RequestFilters) => useServiceRequests(filters), {
            initialProps: { status: "Pending" },
        });

        // The employee quickly switches from Pending to Completed.
        rerender({ status: "Completed" });
        expect(mockedFetch).toHaveBeenCalledTimes(2);

        // Responses arrive out of order: Completed first, then the slow Pending one.
        await act(async () => completedCall.resolve([makeRequest("SR-2", "Completed")]));
        await act(async () => pendingCall.resolve([makeRequest("SR-1", "Pending")]));

        await waitFor(() => expect(result.current.isLoading).toBe(false));
        expect(result.current.requests.map((r) => r.status)).toEqual(["Completed"]);
        expect(result.current.error).toBeNull();

        // The outdated request was also cancelled, so it stops using bandwidth.
        expect(mockedFetch.mock.calls[0][1]?.aborted).toBe(true);
    });

    it("keeps showing loading until the latest request finishes", async () => {
        const first = deferred<ServiceRequest[]>();
        const second = deferred<ServiceRequest[]>();
        mockedFetch.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);

        const { result, rerender } = renderHook((filters: RequestFilters) => useServiceRequests(filters), {
            initialProps: { status: "Pending" },
        });
        rerender({ status: "Completed" });

        // The outdated request finishing must not end the loading state.
        await act(async () => first.resolve([makeRequest("SR-1", "Pending")]));
        expect(result.current.isLoading).toBe(true);
        expect(result.current.requests).toEqual([]);

        await act(async () => second.resolve([makeRequest("SR-2", "Completed")]));
        expect(result.current.isLoading).toBe(false);
    });
});