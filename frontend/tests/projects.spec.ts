import { test, expect } from "@playwright/test";
import { loginAsAlice, uniqueKey } from "./helpers";

/**
 * E2E tests for project management:
 * - Create a new project
 * - See project in the list
 * - Navigate into project detail
 * - Archive a project
 */

test.describe("Projects", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAlice(page);
  });

  test("create a new project", async ({ page }) => {
    const projectKey = uniqueKey("PROJ");
    const projectName = `Test Project ${projectKey}`;

    await page.goto("/projects");

    // Open create modal
    await page.getByRole("button", { name: "+ New Project" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();

    // Fill form
    await page.getByLabel("Project Name").fill(projectName);
    await page.getByLabel("Project Key").fill(projectKey);
    await page.getByLabel("Description").fill("Created by Playwright test");

    // Submit
    await page.getByRole("button", { name: "Create Project" }).click();

    // Modal should close
    await expect(page.getByRole("dialog")).not.toBeVisible();

    // New project should appear in the list
    await expect(page.getByText(projectName)).toBeVisible();
    await expect(page.getByText(projectKey)).toBeVisible();
  });

  test("clicking a project navigates to its detail page", async ({ page }) => {
    await page.goto("/projects");

    // Click the first project card
    const firstProject = page.locator("a[href^='/projects/']").first();
    const projectName = await firstProject.locator("h3").textContent();

    await firstProject.click();

    // Should be on project detail page
    await expect(page).toHaveURL(/\/projects\/\d+/);
    // Project name should be visible as page heading
    if (projectName) {
      await expect(page.getByRole("heading", { name: projectName })).toBeVisible();
    }
  });

  test("duplicate project key shows error", async ({ page }) => {
    await page.goto("/projects");

    await page.getByRole("button", { name: "+ New Project" }).click();
    await page.getByLabel("Project Name").fill("Duplicate Key Test");
    // WEB is already seeded
    await page.getByLabel("Project Key").fill("WEB");
    await page.getByRole("button", { name: "Create Project" }).click();

    await expect(page.getByText("already taken")).toBeVisible();
  });
});
