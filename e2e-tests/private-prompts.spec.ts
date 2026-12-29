import { test, expect } from "@playwright/test";

import { AUTHOR, MEMBER, createPrompt, signIn } from "./fixtures/prompt-helpers";

test("marking a prompt private removes it from others' library [R4.1]", async ({ page, browser }) => {
  await signIn(page, AUTHOR);
  const title = `Vendor contract summary ${Date.now()}`;
  const id = await createPrompt(page, { title, body: "Summarise the contract for {vendor}." });

  await page.goto(`/prompts/${id}/edit`);
  await page.getByRole("switch").click();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page).toHaveURL(new RegExp(`/prompts/${id}$`));

  const otherContext = await browser.newContext();
  const other = await otherContext.newPage();
  await signIn(other, MEMBER);
  await other.goto("/library");
  await expect(other.getByRole("heading", { name: "Prompt library" })).toBeVisible();
  await expect(other.getByRole("link", { name: title, exact: true })).toHaveCount(0);
  await otherContext.close();
});

test("a private prompt's address shows Not found to everyone but its author [R4.2]", async ({
  page,
  browser,
}) => {
  await signIn(page, AUTHOR);
  const id = await createPrompt(page, {
    title: `Salary band notes ${Date.now()}`,
    body: "Compare the offer for {candidate}.",
    isPrivate: true,
  });

  const otherContext = await browser.newContext();
  const other = await otherContext.newPage();
  await signIn(other, MEMBER);
  await other.goto(`/prompts/${id}`);
  await expect(other.getByText("This prompt does not exist, or it is not shared with you.")).toBeVisible();
  await expect(other.getByTestId("finished-text")).toHaveCount(0);
  await otherContext.close();
});

test("the author sees their own private prompt with a Private label [R4.3]", async ({ page }) => {
  await signIn(page, AUTHOR);
  const title = `Private pricing notes ${Date.now()}`;
  const id = await createPrompt(page, {
    title,
    body: "Draft pricing notes for {client}.",
    isPrivate: true,
  });

  await page.goto(`/prompts/${id}`);
  await expect(page.getByRole("heading", { name: title, level: 1 })).toBeVisible();
  await expect(page.getByText("Private", { exact: true })).toBeVisible();
});
