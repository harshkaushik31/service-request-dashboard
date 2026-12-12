import { expect, test } from "@playwright/test";
import { continueSafely, useFastApi, wait } from "./helpers";

test.describe("Task 3: switching status filters quickly", () => {
  test("never shows results from a previous filter, even when its response arrives last", async ({ page }) => {
    await useFastApi(page);

    // Make the Pending response deliberately slow, so it arrives AFTER Completed.
    // This forces the exact out-of-order situation that caused the bug.
    await page.route(/\/api\/requests\?.*status=Pending/, async (route) => {
      await wait(1500);
      await continueSafely(route);
    });

    await page.goto("/");
    await expect(page.getByText(/^\d+ requests?$/)).toBeVisible();

    const workload = page.getByRole("region", { name: "Your workload" });
    await workload.getByRole("button", { name: /Pending/ }).click();
    await workload.getByRole("button", { name: /Completed/ }).click();

    await expect(page).toHaveURL(/status=Completed/);

    // Wait past the slow Pending response, then check what's on screen.
    await page.waitForTimeout(2000);
    const cards = page.locator("main ul > li");
    await expect(cards.first()).toBeVisible();
    await expect(cards.filter({ hasText: "Pending" })).toHaveCount(0);
    await expect(cards.filter({ hasText: "In Progress" })).toHaveCount(0);

    // The count line matches the cards that are actually shown.
    const count = await cards.count();
    await expect(page.getByText(`${count} request${count === 1 ? "" : "s"}`, { exact: true })).toBeVisible();
  });
});
