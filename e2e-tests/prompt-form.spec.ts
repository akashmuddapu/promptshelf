import { test, expect, type Page } from "@playwright/test";

const MEMBER = { email: "jordan.lee@acme.example", password: "Welcome-2025" };
const OTHER_MEMBER = { email: "priya.shah@acme.example", password: "Welcome-2025" };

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

const INTERVIEW_SET = "Interview question set";

test("a prompt with no fill-in fields shows its text as is, with Copy enabled [R3.4]", async ({ page }) => {
  const text = "List the steps a new hire completes in their first week.";
  await signIn(page, MEMBER);
  await page.goto("/library");
  await page.getByRole("link", { name: "New prompt" }).first().click();
  await page.getByLabel("Title").fill("Onboarding checklist");
  await page.getByLabel("Target model").fill("GPT-4o");
  await page.getByLabel("Prompt text").fill(text);
  await page.getByRole("button", { name: "Save prompt" }).click();

  await expect(page).toHaveURL(/\/prompts\/\d+$/);
  await expect(page.getByTestId("finished-text")).toHaveText(text);
  await expect(page.getByRole("button", { name: "Copy", exact: true })).toBeEnabled();
});

test("a blank title or text is refused and the missing field is named [R6.1]", async ({ page }) => {
  await signIn(page, MEMBER);
  await page.goto("/prompts/new");
  await page.getByLabel("Target model").fill("GPT-4o");
  await page.getByRole("button", { name: "Save prompt" }).click();

  await expect(page.getByText("Add a title to this prompt")).toBeVisible();
  await expect(page.getByText("Write the prompt text")).toBeVisible();
  await expect(page).toHaveURL(/\/prompts\/new$/);
});

test("saving an edit stores the previous text as a version with the editor and time [R6.2]", async ({ page }) => {
  await signIn(page, MEMBER);
  const id = await promptId(page, INTERVIEW_SET);
  const before = (await (await page.request.get(`/api/prompts/${id}`)).json()) as { body: string };

  await page.goto(`/prompts/${id}/edit`);
  await page.getByLabel("Prompt text").fill(`${before.body} Keep each question under 20 words.`);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page).toHaveURL(new RegExp(`/prompts/${id}$`));

  const versions = (await (await page.request.get(`/api/prompts/${id}/versions`)).json()) as {
    body: string;
    editorName: string;
    createdAt: string;
  }[];
  expect(versions).toHaveLength(1);
  expect(versions[0].body).toBe(before.body);
  expect(versions[0].editorName).toBe("Jordan Lee");
  expect(versions[0].createdAt).toBeTruthy();
});

test("a member who is not the author sees Not allowed on the edit page [R6.3]", async ({ page }) => {
  await signIn(page, OTHER_MEMBER);
  const id = await promptId(page, INTERVIEW_SET);
  await page.goto(`/prompts/${id}/edit`);
  await expect(page.getByRole("heading", { name: "Not allowed" })).toBeVisible();
  await expect(page.getByLabel("Prompt text")).toHaveCount(0);
});
