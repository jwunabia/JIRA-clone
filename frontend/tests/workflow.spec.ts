import { test, expect } from "@playwright/test";
import { loginAsAlice } from "./helpers";

/**
 * E2E tests for the issue status workflow:
 * - Move issue from To Do → In Progress → Done
 * - Status badge updates in real-time
 * - Current status button is disabled
 */

test.describe("Issue Status Workflow", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAlice(page);
  });

  /**
   * Helper: Navigate to the first issue in the WEB project.
   */
  async function goToFirstIssue(page: any) {
    await page.goto("/projects");
    await page.getByText("Website Redesign").click();
    await page.waitForURL(/\/projects\/\d+/);

    const firstIssue = page.locator("a[href^='/issues/']").first();
    await firstIssue.click();
    await page.waitForURL(/\/issues\/\d+/);
  }

  test("can move issue to In Progress", async ({ page }) => {
    await goToFirstIssue(page);

    // Click "In Progress" button in the workflow section
    const inProgressBtn = page.getByRole("button", { name: "In Progress" });
    await inProgressBtn.click();

    // Status badge on the issue should update to "In Progress"
    await expect(page.getByText("In Progress").first()).toBeVisible();

    // The In Progress button should now be disabled (already in this state)
    await expect(inProgressBtn).toBeDisabled();
  });

  test("can move issue to Done", async ({ page }) => {
    await goToFirstIssue(page);

    const doneBtn = page.getByRole("button", { name: "Done" });
    await doneBtn.click();

    await expect(page.getByText("Done").first()).toBeVisible();
    await expect(doneBtn).toBeDisabled();
  });

  test("current status button is disabled", async ({ page }) => {
    await goToFirstIssue(page);

    // First, let's click To Do to make sure that's the current status
    await page.getByRole("button", { name: "To Do" }).click();

    // Now "To Do" button should be disabled
    await expect(page.getByRole("button", { name: "To Do" })).toBeDisabled();

    // Other buttons should be enabled
    await expect(page.getByRole("button", { name: "In Progress" })).toBeEnabled();
    await expect(page.getByRole("button", { name: "Done" })).toBeEnabled();
  });

  test("status changes are reflected on project page", async ({ page }) => {
    // Get first issue and navigate to it
    await page.goto("/projects");
    await page.getByText("Website Redesign").click();
    await page.waitForURL(/\/projects\/\d+/);

    const firstIssue = page.locator("a[href^='/issues/']").first();
    await firstIssue.click();
    await page.waitForURL(/\/issues\/\d+/);

    // Move to Done
    await page.getByRole("button", { name: "Done" }).click();
    await expect(page.getByText("Done").first()).toBeVisible();

    // Go back to project list
    await page.getByRole("link", { name: /← Back to/ }).click();
    await page.waitForURL(/\/projects\/\d+/);

    // The issue's status badge in the list should show Done
    await expect(page.getByText("Done").first()).toBeVisible();
  });
});
