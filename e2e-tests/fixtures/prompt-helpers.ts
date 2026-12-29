import { expect, type Page } from "@playwright/test";

export const PASSWORD = "Welcome-2025";
export const MEMBER = { email: "jordan.lee@acme.example", password: PASSWORD };
export const OTHER_MEMBER = { email: "priya.shah@acme.example", password: PASSWORD };
export const AUTHOR = { email: "tom.erikson@acme.example", password: PASSWORD };
export const CURATOR = { email: "maya.chen@acme.example", password: PASSWORD };

export async function signIn(page: Page, who: { email: string; password: string }) {
  await page.goto("/signin");
  await page.getByLabel("Email").fill(who.email);
  await page.getByLabel("Password").fill(who.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/library$/);
}

/** Creates a prompt through the New prompt form and returns its id. */
export async function createPrompt(
  page: Page,
  options: { title: string; body: string; isPrivate?: boolean },
): Promise<number> {
  await page.goto("/prompts/new");
  await page.getByLabel("Title", { exact: true }).fill(options.title);
  await page.getByLabel("Target model").fill("GPT-4o");
  await page.getByLabel("Prompt text").fill(options.body);
  if (options.isPrivate) await page.getByRole("switch").click();
  await page.getByRole("button", { name: "Save prompt" }).click();
  await expect(page).toHaveURL(/\/prompts\/\d+$/);
  return Number(new URL(page.url()).pathname.split("/").pop());
}

/** Saves a new text for an existing prompt through its edit form. */
export async function editPromptText(page: Page, id: number, body: string) {
  await page.goto(`/prompts/${id}/edit`);
  await page.getByLabel("Prompt text").fill(body);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page).toHaveURL(new RegExp(`/prompts/${id}$`));
}
