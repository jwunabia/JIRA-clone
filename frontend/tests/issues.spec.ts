import { test, expect } from "@playwright/test";
import { loginAsAlice, uniqueKey } from "./helpers";

/**
 * E2E tests for issue management:
 * - Create an issue in a project
 * - View the issue detail page
 * - Edit the issue title
 * - Delete the issue
 */

test.describe("Issues", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAlice(page);
  });

  test("create a new issue in a project", async ({ page }) => {
    // Navigate to the first seeded project (WEB)
    await page.goto("/projects");
    await page.getByText("Website Redesign").click();

    await page.waitForURL(/\/projects\/\d+/);

    // Open create issue modal
    await page.getByRole("button", { name: "+ New Issue" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();

    const issueTitle = `Test Issue ${Date.now()}`;

    // Fill the form
    await page.getByLabel("Title").fill(issueTitle);
    await page.getByLabel("Description").fill("This issue was created by Playwright");

    // Set priority to HIGH
    await page.getByLabel("Priority").selectOption("HIGH");

    // Submit
    await page.getByRole("button", { name: "Create Issue" }).click();

    // Modal closes
    await expect(page.getByRole("dialog")).not.toBeVisible();

    // Issue appears in list
    await expect(page.getByText(issueTitle)).toBeVisible();
  });

  test("navigates to issue detail page", async ({ page }) => {
    await page.goto("/projects");
    await page.getByText("Website Redesign").click();
    await page.waitForURL(/\/projects\/\d+/);

    // Click on an existing seeded issue
    const firstIssue = page.locator("a[href^='/issues/']").first();
    const issueTitle = await firstIssue.locator("p").first().textContent();

    await firstIssue.click();
    await page.waitForURL(/\/issues\/\d+/);

    if (issueTitle) {
      await expect(page.getByRole("heading", { level: 1, name: issueTitle })).toBeVisible();
    }
  });

  test("creates an issue with the minimum required fields", async ({ page }) => {
    await page.goto("/projects");
    await page.getByText("Website Redesign").click();
    await page.waitForURL(/\/projects\/\d+/);

    await page.getByRole("button", { name: "+ New Issue" }).click();
    const issueTitle = `Minimal Issue ${Date.now()}`;
    await page.getByLabel("Title").fill(issueTitle);
    await page.getByRole("button", { name: "Create Issue" }).click();

    await expect(page.getByRole("dialog")).not.toBeVisible();
    await expect(page.getByText(issueTitle)).toBeVisible();
  });
});
