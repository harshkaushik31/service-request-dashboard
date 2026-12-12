import { expect, test } from "@playwright/test";
import { continueSafely, useFastApi, wait } from "./helpers";

test.describe("Task 2: updating a request's status", () => {
  test("sends only one request when the button is pressed repeatedly", async ({ page }) => {
    await useFastApi(page);

    // Slow the save down so the extra clicks happen while it's still in flight.
    let patchCount = 0;
    await page.route("**/api/requests/SR-1011", async (route) => {
      if (route.request().method() === "PATCH") {
        patchCount += 1;
        await wait(1000);
      }
      await continueSafely(route);
    });

    await page.goto("/requests/SR-1011");
    await page.locator("label", { hasText: "In Progress" }).click();

    const save = page.getByRole("button", { name: "Change to In Progress" });
    await save.dblclick();
    await page.getByRole("button", { name: /Saving/ }).click({ force: true });

    await expect(page.getByText("Status updated to In Progress.")).toBeVisible();
    expect(patchCount).toBe(1);
  });

  test("clearly reports a failed update, keeps the saved status, and can retry", async ({ page }) => {
    await useFastApi(page);

    // First save fails with a server error, the retry succeeds.
    let attempts = 0;
    await page.route("**/api/requests/SR-1007", async (route) => {
      if (route.request().method() === "PATCH") {
        attempts += 1;
        if (attempts === 1) {
          await route.fulfill({ status: 503, json: { error: "Could not save the update. Please try again." } });
          return;
        }
      }
      await continueSafely(route);
    });

    await page.goto("/requests/SR-1007");
    await page.locator("label", { hasText: "Completed" }).click();
    await page.getByRole("button", { name: "Change to Completed" }).click();

    await expect(page.getByText("Not saved.")).toBeVisible();
    // The request still shows its real, saved status.
    await expect(page.locator("label", { hasText: "Pending" })).toContainText("(current)");

    await page.getByRole("button", { name: "Try again" }).click();

    await expect(page.getByText("Status updated to Completed.")).toBeVisible();
    await expect(page.getByText("Not saved.")).toBeHidden();
    await expect(page.locator("label", { hasText: "Completed" })).toContainText("(current)");
    expect(attempts).toBe(2);
  });
});
