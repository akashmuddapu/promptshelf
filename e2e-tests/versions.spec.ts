import { test, expect } from "@playwright/test";

import { MEMBER, createPrompt, editPromptText, signIn } from "./fixtures/prompt-helpers";

test("the Versions list shows each earlier version newest first [R7.1]", async ({ page }) => {
  await signIn(page, MEMBER);
  const id = await createPrompt(page, { title: `Versions order ${Date.now()}`, body: "Draft one for {topic}." });
  await editPromptText(page, id, "Draft two for {topic}.");
  await editPromptText(page, id, "Draft three for {topic}.");

  await page.goto(`/prompts/${id}`);
  await page.getByRole("button", { name: "Show versions" }).click();
  const items = page.getByRole("button", { name: /Jordan Lee/ });
  await expect(items).toHaveCount(2);

  await items.nth(0).click();
  await expect(page.getByTestId("version-text")).toHaveText("Draft two for {topic}.");
  await items.nth(1).click();
  await expect(page.getByTestId("version-text")).toHaveText("Draft one for {topic}.");
});

test("selecting a version shows its text read-only [R7.2]", async ({ page }) => {
  await signIn(page, MEMBER);
  const id = await createPrompt(page, { title: `Versions read ${Date.now()}`, body: "Old wording for {client}." });
  await editPromptText(page, id, "New wording for {client}.");

  await page.goto(`/prompts/${id}`);
  await page.getByRole("button", { name: "Show versions" }).click();
  await page.getByRole("button", { name: /Jordan Lee/ }).click();
  await expect(page.getByTestId("version-text")).toHaveText("Old wording for {client}.");
});

test("a prompt that was never edited says so [R7.3]", async ({ page }) => {
  await signIn(page, MEMBER);
  const id = await createPrompt(page, { title: `Never edited ${Date.now()}`, body: "Plan a retro for {team}." });

  await page.goto(`/prompts/${id}`);
  await page.getByRole("button", { name: "Show versions" }).click();
  await expect(page.getByText("No earlier versions yet")).toBeVisible();
});
