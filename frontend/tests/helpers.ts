import { Page } from "@playwright/test";

/**
 * Shared test helpers — reused across all E2E tests.
 *
 * Why helpers?
 * - DRY: login logic lives in one place
 * - If the login form changes, you only fix it here
 */

export const TEST_USER = {
  email: "alice@example.com",
  password: "password",
  name: "Alice Johnson",
};

export const TEST_USER_2 = {
  email: "bob@example.com",
  password: "password",
  name: "Bob Smith",
};

/**
 * Log in via the UI.
 * After this call, the browser is on /dashboard with auth cookie set.
 */
export async function loginAs(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Login" }).click();
  // Wait for redirect to dashboard
  await page.waitForURL("/dashboard");
}

/**
 * Log in as the default test user (Alice).
 */
export async function loginAsAlice(page: Page) {
  await loginAs(page, TEST_USER.email, TEST_USER.password);
}

/**
 * Generate a unique project key to avoid conflicts between test runs.
 * e.g. "TST1234"
 */
export function uniqueKey(prefix = "TST"): string {
  return `${prefix}${Math.floor(Math.random() * 9000 + 1000)}`;
}
