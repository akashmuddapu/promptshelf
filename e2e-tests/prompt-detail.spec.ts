import { test, expect, type Page } from "@playwright/test";

const MEMBER = { email: "jordan.lee@acme.example", password: "Welcome-2025" };
const CURATOR = { email: "maya.chen@acme.example", password: "Welcome-2025" };

async function signIn(page: Page, who: { email: string; password: string }) {
  await page.goto("/signin");
  await page.getByLabel("Email").fill(who.email);
  await page.getByLabel("Password").fill(who.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/library$/);
}

async function openPrompt(page: Page, title: string) {
  await page.goto("/library");
  await page.getByRole("link", { name: title, exact: true }).click();
  await expect(page.getByRole("heading", { name: title, level: 1 })).toBeVisible();
}

const CUSTOMER_FOLLOW_UP = "Customer follow-up email";

test("a finished text updates as a fill-in box is typed [R3.1]", async ({ page }) => {
  await signIn(page, MEMBER);
  await openPrompt(page, CUSTOMER_FOLLOW_UP);
  await page.getByLabel("customer name").fill("Ana Duarte");
  await expect(page.getByTestId("finished-text")).toContainText("Write a warm follow-up email to Ana Duarte about");
  await expect(page.getByTestId("finished-text")).not.toContainText("{customer_name}");
});

test("Copy stays disabled while any fill-in box is empty [R3.2]", async ({ page }) => {
  await signIn(page, MEMBER);
  await openPrompt(page, CUSTOMER_FOLLOW_UP);
  const copy = page.getByRole("button", { name: "Copy", exact: true });
  await expect(copy).toBeDisabled();
  await page.getByLabel("customer name").fill("Ana Duarte");
  await page.getByLabel("product").fill("the Pro plan");
  await page.getByLabel("renewal date").fill("1 May 2025");
  await expect(copy).toBeDisabled();
  await page.getByLabel("sender name").fill("Jordan");
  await expect(copy).toBeEnabled();
});

test("Copy puts the finished text on the clipboard and shows Copied [R3.3]", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await signIn(page, MEMBER);
  await openPrompt(page, CUSTOMER_FOLLOW_UP);
  await page.getByLabel("customer name").fill("Ana Duarte");
  await page.getByLabel("product").fill("the Pro plan");
  await page.getByLabel("renewal date").fill("1 May 2025");
  await page.getByLabel("sender name").fill("Jordan");
  const expected = await page.getByTestId("finished-text").innerText();
  await page.getByRole("button", { name: "Copy", exact: true }).click();
  await expect(page.getByRole("button", { name: "Copied", exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(expected);
});

test("the author deletes their prompt and returns to the library [R6.4]", async ({ page }) => {
  await signIn(page, MEMBER);
  await openPrompt(page, CUSTOMER_FOLLOW_UP);
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await page.getByRole("button", { name: "Delete prompt" }).click();
  await expect(page).toHaveURL(/\/library$/);
  await expect(page.getByRole("link", { name: CUSTOMER_FOLLOW_UP, exact: true })).toHaveCount(0);
});

test("a curator marks a prompt recommended and removes it again [R6.5]", async ({ page }) => {
  await signIn(page, CURATOR);
  await openPrompt(page, "Bug report triage");
  await expect(page.getByText("Recommended", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Mark as recommended" }).click();
  await expect(page.getByText("Recommended", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Remove recommendation" }).click();
  await expect(page.getByText("Recommended", { exact: true })).toHaveCount(0);
});
