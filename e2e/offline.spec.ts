import { expect, test } from "@playwright/test";
import { useFastApi } from "./helpers";

test.describe("Task 4: losing the connection", () => {
  test("shows an offline banner and error, then reloads by itself when back online", async ({ page, context }) => {
    await useFastApi(page);
    await page.goto("/");
    await expect(page.getByText(/^\d+ requests?$/)).toBeVisible();

    await context.setOffline(true);
    await expect(page.getByText(/You're offline\. New data can't be loaded/)).toBeVisible();

    // Changing a filter offline shows a clear error instead of a broken page.
    await page.getByRole("region", { name: "Your workload" }).getByRole("button", { name: /Pending/ }).click();
    await expect(page.locator("main").getByRole("alert")).toContainText("Couldn't load your requests");
    await expect(page.locator("main").getByRole("alert")).toContainText("You're offline");

    await context.setOffline(false);

    // No button press needed: the list loads again automatically.
    await expect(page.locator("main").getByRole("alert")).toBeHidden();
    await expect(page.getByText(/^\d+ requests?$/)).toBeVisible();
    await expect(page.locator("main ul > li").first()).toContainText("Pending");
  });
});
