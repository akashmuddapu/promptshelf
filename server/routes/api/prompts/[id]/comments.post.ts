import { defineHandler } from "nitro";
import { getRouterParam, readBody, setResponseStatus } from "nitro/h3";

import { currentUser } from "../../../../auth";
import { visiblePrompt } from "../../../../ratings";
import { db } from "../../../../utils/db";

export default defineHandler(async (event) => {
  const me = currentUser(event);
  if (!me) {
    setResponseStatus(event, 401);
    return { error: "Not signed in" };
  }
  const promptId = Number(getRouterParam(event, "id"));
  if (!visiblePrompt(promptId, me.id)) {
    setResponseStatus(event, 404);
    return { error: "Not found" };
  }

  const body = await readBody<{ body?: string }>(event);
  const text = (body?.body ?? "").trim();
  if (!text) {
    setResponseStatus(event, 400);
    return { error: "Write a comment first" };
  }

  const createdAt = new Date().toISOString();
  const result = db
    .prepare("INSERT INTO comments (prompt_id, user_id, body, created_at) VALUES (?, ?, ?, ?)")
    .run(promptId, me.id, text, createdAt);
  setResponseStatus(event, 201);
  return { id: Number(result.lastInsertRowid), body: text, authorName: me.name, createdAt };
});
