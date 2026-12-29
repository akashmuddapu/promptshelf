import { test, expect, type Page } from "@playwright/test";

const TOM = { email: "tom.erikson@acme.example", password: "Welcome-2025" };
const JORDAN = { email: "jordan.lee@acme.example", password: "Welcome-2025" };
const MAYA = { email: "maya.chen@acme.example", password: "Welcome-2025" };

async function signIn(page: Page, who: { email: string; password: string }) {
  await page.goto("/signin");
  await page.getByLabel("Email").fill(who.email);
  await page.getByLabel("Password").fill(who.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/library$/);
}

test("the eight sample prompts show to their visible viewers [R8.1]", async ({ page }) => {
  await signIn(page, TOM);
  await expect(page.getByTestId("prompt-card")).toHaveCount(8);
  await expect(page.getByText("Offer comparison against band")).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/signin$/);
  await signIn(page, JORDAN);
  await expect(page.getByTestId("prompt-card")).toHaveCount(7);
  await expect(page.getByText("Offer comparison against band")).toHaveCount(0);
});

test("the sample data is still there on a new visit [R8.2]", async ({ page }) => {
  await signIn(page, MAYA);
  await expect(page.getByTestId("prompt-card")).toHaveCount(7);

  await page.context().clearCookies();
  await signIn(page, MAYA);
  await expect(page.getByTestId("prompt-card")).toHaveCount(7);
  await expect(page.getByText("Meeting summary with owners")).toBeVisible();
  await expect(page.getByText("Recommended", { exact: true }).first()).toBeVisible();
});
