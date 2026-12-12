import type { Page, Route } from "@playwright/test";

/** Fast, failure-free mock API for tests that don't need the random 0.3–1.5s latency. */
export async function useFastApi(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem("sim-settings", JSON.stringify({ latency: "fast", fail: "none" }));
  });
}

/** Continue a request, ignoring the error thrown if the app already cancelled it. */
export async function continueSafely(route: Route) {
  try {
    await route.continue();
  } catch {
    // The page aborted this request (e.g. a newer filter replaced it). That's expected.
  }
}

export const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
