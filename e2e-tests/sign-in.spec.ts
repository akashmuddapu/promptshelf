import { test, expect, type Page } from "@playwright/test";

const CURATOR = { email: "maya.chen@acme.example", password: "Welcome-2025" };
const MEMBER = { email: "jordan.lee@acme.example", password: "Welcome-2025" };

async function signIn(page: Page, who: { email: string; password: string }) {
  await page.goto("/signin");
  await page.getByLabel("Email").fill(who.email);
  await page.getByLabel("Password").fill(who.password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("a registered person opens the library [R1.1]", async ({ page }) => {
  await signIn(page, MEMBER);
  await expect(page).toHaveURL(/\/library$/);
  await expect(page.getByRole("heading", { name: "Prompt library" })).toBeVisible();
});

test("a wrong password shows an error and stays on sign-in [R1.2]", async ({ page }) => {
  await signIn(page, { email: MEMBER.email, password: "not-the-password" });
  await expect(page.getByRole("alert")).toHaveText("Email or password is incorrect");
  await expect(page).toHaveURL(/\/signin$/);
});

test("a curator invites a new email and gets a one-time link [R1.3]", async ({ page }) => {
  await signIn(page, CURATOR);
  await page.goto("/team");
  await page.getByLabel("Name").fill("Sam Rivera");
  await page.getByLabel("Email").fill(`sam.${Date.now()}@acme.example`);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByLabel("Set-password link")).toHaveValue(/\/set-password\/[a-f0-9]+$/);
});

test("a person who is not signed in is sent to sign-in [R1.4]", async ({ page }) => {
  await page.goto("/library");
  await expect(page).toHaveURL(/\/signin$/);
  await page.goto("/team");
  await expect(page).toHaveURL(/\/signin$/);
});
