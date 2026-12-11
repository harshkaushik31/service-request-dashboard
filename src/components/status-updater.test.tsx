import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, updateRequestStatus } from "@/lib/api-client";
import type { ServiceRequest } from "@/lib/types";
import { StatusUpdater } from "./status-updater";

// Keep the real ApiError class, mock only the network call.
vi.mock("@/lib/api-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api-client")>()),
  updateRequestStatus: vi.fn(),
}));
const mockedUpdate = vi.mocked(updateRequestStatus);

const request: ServiceRequest = {
  id: "SR-1001",
  title: "Replace network equipment",
  description: "Network connection is unstable",
  category: "IT Support",
  priority: "High",
  status: "Pending",
  assignedTo: "Alex",
  lastUpdated: "2026-12-10T09:30:00.000Z",
};

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe("StatusUpdater", () => {
  beforeEach(() => {
    mockedUpdate.mockReset();
  });

  it("sends one request when clicked repeatedly and clearly reports a failed update", async () => {
    const user = userEvent.setup();
    const onUpdated = vi.fn();
    const call = deferred<ServiceRequest>();
    mockedUpdate.mockImplementation(() => call.promise);

    render(<StatusUpdater request={request} onUpdated={onUpdated} />);

    await user.click(screen.getByRole("radio", { name: /completed/i }));
    const button = screen.getByRole("button", { name: "Change to Completed" });

    // Impatient employee: three clicks before the server answers.
    await user.click(button);
    await user.click(button);
    await user.click(button);

    expect(mockedUpdate).toHaveBeenCalledTimes(1);
    expect(mockedUpdate).toHaveBeenCalledWith("SR-1001", "Completed", expect.anything());
    expect(screen.getByRole("button", { name: /saving/i })).toBeDisabled();

    // The server rejects the update.
    call.reject(new ApiError("Could not save the update. Please try again.", 503));

    expect(await screen.findByText(/not saved/i)).toBeInTheDocument();
    expect(screen.getByText(/could not save the update/i)).toBeInTheDocument();
    // The parent is never told about a status that wasn't saved.
    expect(onUpdated).not.toHaveBeenCalled();
    expect(screen.getByRole("radio", { name: /pending/i }).closest("label")).toHaveTextContent("(current)");
  });

  it("lets the employee retry after a failure and confirms success", async () => {
    const user = userEvent.setup();
    const onUpdated = vi.fn();
    const saved: ServiceRequest = { ...request, status: "In Progress", lastUpdated: "2026-12-11T10:00:00.000Z" };
    mockedUpdate
      .mockRejectedValueOnce(new ApiError("Service temporarily unavailable", 503))
      .mockResolvedValueOnce(saved);

    render(<StatusUpdater request={request} onUpdated={onUpdated} />);

    await user.click(screen.getByRole("radio", { name: /in progress/i }));
    await user.click(screen.getByRole("button", { name: "Change to In Progress" }));
    await user.click(await screen.findByRole("button", { name: /try again/i }));

    await waitFor(() => expect(onUpdated).toHaveBeenCalledWith(saved));
    expect(screen.getByText(/status updated to in progress/i)).toBeInTheDocument();
    expect(screen.queryByText(/not saved/i)).not.toBeInTheDocument();
    expect(mockedUpdate).toHaveBeenCalledTimes(2);
  });
});