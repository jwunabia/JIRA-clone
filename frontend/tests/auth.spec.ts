import { test, expect } from "@playwright/test";
import { loginAsAlice, TEST_USER } from "./helpers";

/**
 * E2E tests for authentication flows:
 * - Login with valid credentials → dashboard
 * - Login with wrong password → error message
 * - Signup with new account → dashboard
 * - Logout → back to login
 */

test.describe("Authentication", () => {
  test("login with valid credentials redirects to dashboard", async ({ page }) => {
    await page.goto("/login");

    await page.getByLabel("Email").fill(TEST_USER.email);
    await page.getByLabel("Password").fill(TEST_USER.password);
    await page.getByRole("button", { name: "Login" }).click();

    // Should redirect to dashboard
    await expect(page).toHaveURL("/dashboard");
    // Sidebar should show user name
    await expect(page.getByText(TEST_USER.name)).toBeVisible();
  });

  test("login with wrong password shows error", async ({ page }) => {
    await page.goto("/login");

    await page.getByLabel("Email").fill(TEST_USER.email);
    await page.getByLabel("Password").fill("wrongpassword");
    await page.getByRole("button", { name: "Login" }).click();

    // Stay on login page and show error
    await expect(page).toHaveURL("/login");
    await expect(page.getByText("Invalid email or password")).toBeVisible();
  });

  test("signup with new account redirects to dashboard", async ({ page }) => {
    const uniqueEmail = `test_${Date.now()}@example.com`;

    await page.goto("/signup");

    await page.getByLabel("Full Name").fill("New Test User");
    await page.getByLabel("Email").fill(uniqueEmail);
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: "Create Account" }).click();

    await expect(page).toHaveURL("/dashboard");
  });

  test("logout redirects to login page", async ({ page }) => {
    await loginAsAlice(page);

    // Click logout button in sidebar
    await page.getByRole("button", { name: "Logout" }).click();

    await expect(page).toHaveURL("/login");
  });

  test("unauthenticated user is redirected to login", async ({ page }) => {
    // Try to visit dashboard directly without logging in
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });
});
