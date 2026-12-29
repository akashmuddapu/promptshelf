import { defineHandler } from "nitro";
import { getRouterParam, readBody, setResponseStatus } from "nitro/h3";

import { currentUser } from "../../../auth";
import { parsePromptInput } from "../../../prompt-input";
import { db } from "../../../utils/db";

export default defineHandler(async (event) => {
  const me = currentUser(event);
  if (!me) {
    setResponseStatus(event, 401);
    return { error: "Not signed in" };
  }

  const promptId = Number(getRouterParam(event, "id"));
  const current = db
    .prepare(
      `SELECT title, model, body, author_id AS authorId FROM prompts
       WHERE id = ? AND (is_private = 0 OR author_id = ?)`,
    )
    .get(promptId, me.id) as { title: string; model: string; body: string; authorId: number } | undefined;
  if (!current) {
    setResponseStatus(event, 404);
    return { error: "Not found" };
  }
  if (current.authorId !== me.id && me.role !== "curator") {
    setResponseStatus(event, 403);
    return { error: "Only the author or a curator can edit this prompt" };
  }

  const parsed = parsePromptInput(await readBody(event));
  if ("errors" in parsed) {
    setResponseStatus(event, 400);
    return { error: "Some fields are missing", errors: parsed.errors };
  }
  const prompt = parsed.value;
  const now = new Date().toISOString();

  db.exec("BEGIN");
  try {
    const previousTags = db
      .prepare("SELECT group_concat(tag, ',') AS tags FROM prompt_tags WHERE prompt_id = ?")
      .get(promptId) as { tags: string | null };
    db.prepare(
      `INSERT INTO prompt_versions (prompt_id, title, model, body, tags, editor_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).run(promptId, current.title, current.model, current.body, previousTags.tags ?? "", me.id, now);

    db.prepare(
      "UPDATE prompts SET title = ?, model = ?, body = ?, is_private = ?, updated_at = ? WHERE id = ?",
    ).run(prompt.title, prompt.model, prompt.body, prompt.private ? 1 : 0, now, promptId);

    db.prepare("DELETE FROM prompt_tags WHERE prompt_id = ?").run(promptId);
    const insertTag = db.prepare("INSERT INTO prompt_tags (prompt_id, tag) VALUES (?, ?)");
    for (const tag of prompt.tags) insertTag.run(promptId, tag);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  return { id: promptId };
});
