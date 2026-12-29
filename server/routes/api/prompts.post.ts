import { defineHandler } from "nitro";
import { readBody, setResponseStatus } from "nitro/h3";

import { currentUser } from "../../auth";
import { parsePromptInput } from "../../prompt-input";
import { db } from "../../utils/db";

export default defineHandler(async (event) => {
  const me = currentUser(event);
  if (!me) {
    setResponseStatus(event, 401);
    return { error: "Not signed in" };
  }

  const parsed = parsePromptInput(await readBody(event));
  if ("errors" in parsed) {
    setResponseStatus(event, 400);
    return { error: "Some fields are missing", errors: parsed.errors };
  }
  const prompt = parsed.value;

  const now = new Date().toISOString();
  const result = db
    .prepare(
      `INSERT INTO prompts (title, model, body, author_id, is_private, is_recommended, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 0, ?, ?)`,
    )
    .run(prompt.title, prompt.model, prompt.body, me.id, prompt.private ? 1 : 0, now, now);
  const id = Number(result.lastInsertRowid);

  const insertTag = db.prepare("INSERT INTO prompt_tags (prompt_id, tag) VALUES (?, ?)");
  for (const tag of prompt.tags) insertTag.run(id, tag);

  setResponseStatus(event, 201);
  return { id };
});
