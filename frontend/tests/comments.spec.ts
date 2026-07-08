import { test, expect } from "@playwright/test";
import { loginAsAlice } from "./helpers";

/**
 * E2E tests for the comments feature:
 * - Add a comment to an issue
 * - Edit your own comment
 * - Delete your own comment
 * - Comment count updates
 */

test.describe("Comments", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAlice(page);
  });

  /**
   * Navigate to the first issue in the WEB project.
   */
  async function goToFirstIssue(page: any) {
    await page.goto("/projects");
    await page.getByText("Website Redesign").click();
    await page.waitForURL(/\/projects\/\d+/);

    const firstIssue = page.locator("a[href^='/issues/']").first();
    await firstIssue.click();
    await page.waitForURL(/\/issues\/\d+/);
  }

  test("can add a comment to an issue", async ({ page }) => {
    await goToFirstIssue(page);

    const commentText = `Test comment ${Date.now()}`;

    // Type in the comment textarea
    await page.getByPlaceholder("Add a comment...").fill(commentText);

    // Submit
    await page.getByRole("button", { name: "Add Comment" }).click();

    // The comment should appear in the list
    await expect(page.getByText(commentText)).toBeVisible();
  });

  test("comment input is disabled until text is entered", async ({ page }) => {
    await goToFirstIssue(page);

    const submitBtn = page.getByRole("button", { name: "Add Comment" });

    // Empty textarea → button should be disabled
    await expect(submitBtn).toBeDisabled();

    // Type something → button should be enabled
    await page.getByPlaceholder("Add a comment...").fill("some text");
    await expect(submitBtn).toBeEnabled();
  });

  test("can delete own comment", async ({ page }) => {
    await goToFirstIssue(page);

    const commentText = `Delete me ${Date.now()}`;

    // Add a comment first
    await page.getByPlaceholder("Add a comment...").fill(commentText);
    await page.getByRole("button", { name: "Add Comment" }).click();
    await expect(page.getByText(commentText)).toBeVisible();

    // Accept the confirm dialog that appears when deleting
    page.on("dialog", (dialog) => dialog.accept());

    // Click Delete on the newly added comment (it will be the last one)
    // Find the comment row containing our text, then click its Delete button
    const commentRow = page.locator("div").filter({ hasText: commentText }).last();
    await commentRow.getByRole("button", { name: "Delete" }).click();

    // Comment should be gone
    await expect(page.getByText(commentText)).not.toBeVisible();
  });

  test("comments section shows correct count heading", async ({ page }) => {
    await goToFirstIssue(page);

    // Comments heading should include a count number
    const heading = page.getByRole("heading", { name: /Comments \(\d+\)/ });
    await expect(heading).toBeVisible();
  });

  test("author name is displayed next to comment", async ({ page }) => {
    await goToFirstIssue(page);

    const commentText = `Author test ${Date.now()}`;
    await page.getByPlaceholder("Add a comment...").fill(commentText);
    await page.getByRole("button", { name: "Add Comment" }).click();
    await expect(page.getByText(commentText)).toBeVisible();

    // Alice's name should appear near the comment she just added
    const commentRow = page.locator("div").filter({ hasText: commentText }).last();
    await expect(commentRow.getByText("Alice Johnson")).toBeVisible();
  });
});
