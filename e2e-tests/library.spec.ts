import { test, expect, type Page } from "@playwright/test";

const MEMBER = { email: "jordan.lee@acme.example", password: "Welcome-2025" };
const RATER = { email: "priya.shah@acme.example", password: "Welcome-2025" };

async function signIn(page: Page, who: { email: string; password: string }) {
  await page.goto("/signin");
  await page.getByLabel("Email").fill(who.email);
  await page.getByLabel("Password").fill(who.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/library$/);
}

async function promptId(page: Page, title: string): Promise<number> {
  const res = await page.request.get("/api/prompts");
  const list = (await res.json()) as { id: number; title: string }[];
  const found = list.find((prompt) => prompt.title === title);
  if (!found) throw new Error(`No prompt titled ${title}`);
  return found.id;
}

test("typing in search shows only matching titles, ignoring case [R2.1]", async ({ page }) => {
  await signIn(page, MEMBER);
  await page.getByPlaceholder("Search by title").fill("BLOG");
  const cards = page.getByTestId("prompt-card");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText("Blog post outline");
});

test("selecting a tag shows only prompts with that tag [R2.2]", async ({ page }) => {
  await signIn(page, MEMBER);
  await page.getByRole("combobox", { name: "Filter by tag" }).click();
  await page.getByRole("option", { name: "engineering" }).click();
  const cards = page.getByTestId("prompt-card");
  await expect(cards).toHaveCount(2);
  await expect(cards.filter({ hasText: "Bug report triage" })).toHaveCount(1);
  await expect(cards.filter({ hasText: "Release notes draft" })).toHaveCount(1);
});

test("no matching prompt shows an empty state with a New prompt button [R2.3]", async ({ page }) => {
  await signIn(page, MEMBER);
  await page.getByPlaceholder("Search by title").fill("zzz-no-such-prompt");
  await expect(page.getByRole("heading", { name: "No prompts match" })).toBeVisible();
  const emptyState = page.locator("div.border-dashed");
  await expect(emptyState.getByRole("link", { name: "New prompt" })).toBeVisible();
});

test("a recommended prompt shows a Recommended badge [R2.4]", async ({ page }) => {
  await signIn(page, MEMBER);
  const card = page.getByTestId("prompt-card").filter({ hasText: "Meeting summary with owners" });
  await expect(card.getByText("Recommended", { exact: true })).toBeVisible();
});

test("a person chooses a star rating and the average updates [R5.1]", async ({ page }) => {
  await signIn(page, RATER);
  const id = await promptId(page, "Meeting summary with owners");
  const res = await page.request.put(`/api/prompts/${id}/rating`, { data: { stars: 4 } });
  expect(res.ok()).toBeTruthy();
  const summary = (await res.json()) as { averageRating: number; ratingCount: number; myRating: number };
  expect(summary.myRating).toBe(4);
  await page.goto("/library");
  const card = page.getByTestId("prompt-card").filter({ hasText: "Meeting summary with owners" });
  await expect(card).toContainText(`${summary.averageRating.toFixed(1)} (${summary.ratingCount})`);
});

test("rating again replaces the earlier rating [R5.2]", async ({ page }) => {
  await signIn(page, RATER);
  const id = await promptId(page, "Meeting summary with owners");
  const first = (await (await page.request.put(`/api/prompts/${id}/rating`, { data: { stars: 4 } })).json()) as {
    ratingCount: number;
  };
  const again = (await (await page.request.put(`/api/prompts/${id}/rating`, { data: { stars: 2 } })).json()) as {
    ratingCount: number;
    myRating: number;
  };
  expect(again.ratingCount).toBe(first.ratingCount);
  expect(again.myRating).toBe(2);
});

test("an empty comment is refused with a message [R5.3]", async ({ page }) => {
  await signIn(page, RATER);
  const id = await promptId(page, "Meeting summary with owners");
  const res = await page.request.post(`/api/prompts/${id}/comments`, { data: { body: "   " } });
  expect(res.status()).toBe(400);
  expect(await res.json()).toEqual({ error: "Write a comment first" });
});

test("a new comment is listed first with its author and date [R5.4]", async ({ page }) => {
  await signIn(page, RATER);
  const id = await promptId(page, "Meeting summary with owners");
  const posted = await page.request.post(`/api/prompts/${id}/comments`, {
    data: { body: "Useful for weekly stand-ups." },
  });
  expect(posted.status()).toBe(201);
  const list = (await (await page.request.get(`/api/prompts/${id}/comments`)).json()) as {
    body: string;
    authorName: string;
    createdAt: string;
  }[];
  expect(list[0].body).toBe("Useful for weekly stand-ups.");
  expect(list[0].authorName).toBe("Priya Shah");
  expect(list[0].createdAt).toBeTruthy();
});
