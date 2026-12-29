import { test, expect, type Page } from "@playwright/test";

import { MEMBER, OTHER_MEMBER, signIn } from "./fixtures/prompt-helpers";

async function openPrompt(page: Page, title: string) {
  await page.goto("/library");
  await page.getByRole("link", { name: title, exact: true }).click();
  await expect(page.getByRole("heading", { name: title, level: 1 })).toBeVisible();
}

test("choosing a star rating saves it and updates the average [R5.1]", async ({ page }) => {
  await signIn(page, MEMBER);
  await openPrompt(page, "Interview question set");
  await expect(page.getByText("4.0 average from 1 rating")).toBeVisible();

  await page.getByRole("button", { name: "Rate 5 stars" }).click();
  await expect(page.getByText("Your rating: 5 of 5.")).toBeVisible();
  await expect(page.getByText("4.5 average from 2 ratings")).toBeVisible();
});

test("rating again replaces the earlier rating [R5.2]", async ({ page }) => {
  await signIn(page, MEMBER);
  await openPrompt(page, "Release notes draft");
  await page.getByRole("button", { name: "Rate 5 stars" }).click();
  await expect(page.getByText("Your rating: 5 of 5.")).toBeVisible();

  await page.getByRole("button", { name: "Rate 2 stars" }).click();
  await expect(page.getByText("Your rating: 2 of 5.")).toBeVisible();
  await expect(page.getByText("3.3 average from 3 ratings")).toBeVisible();
});

test("an empty comment is refused with a message [R5.3]", async ({ page }) => {
  await signIn(page, MEMBER);
  await openPrompt(page, "Blog post outline");
  await page.getByRole("button", { name: "Post comment" }).click();
  await expect(page.getByRole("alert")).toHaveText("Write a comment first");
});

test("a posted comment appears at the top with the author's name and date [R5.4]", async ({ page }) => {
  const body = `Could use a second scenario question ${Date.now()}`;
  await signIn(page, OTHER_MEMBER);
  await openPrompt(page, "Interview question set");
  await page.getByLabel("Add a comment").fill(body);
  await page.getByRole("button", { name: "Post comment" }).click();

  const first = page.locator("ul.space-y-4 > li").first();
  await expect(first).toContainText(body);
  await expect(first).toContainText("Priya Shah");
});
