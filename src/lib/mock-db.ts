import { SEED_REQUESTS } from "./seed-data";
import type { ServiceRequest, Status } from "./types";

// In-memory "database". Stored on globalThis so the data survives Next.js hot reloads in dev.

const globalForDb = globalThis as unknown as { __serviceRequests?: ServiceRequest[] };

function getStore(): ServiceRequest[] {
  if (!globalForDb.__serviceRequests) {
    globalForDb.__serviceRequests = structuredClone(SEED_REQUESTS);
  }
  return globalForDb.__serviceRequests;
}

export function getAllRequests(): ServiceRequest[] {
  return getStore();
}

export function getRequestById(id: string): ServiceRequest | undefined {
  return getStore().find((r) => r.id === id);
}

export function updateRequestStatus(id: string, status: Status): ServiceRequest | undefined {
  const request = getRequestById(id);
  if (!request) return undefined;
  request.status = status;
  request.lastUpdated = new Date().toISOString();
  return request;
}