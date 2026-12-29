import { defineHandler } from "nitro";
import { getRouterParam, setResponseStatus } from "nitro/h3";

import { currentUser } from "../../../auth";
import { visiblePrompt } from "../../../ratings";
import { db } from "../../../utils/db";

export default defineHandler((event) => {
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

  const author = db.prepare("SELECT author_id FROM prompts WHERE id = ?").get(promptId) as {
    author_id: number;
  };
  if (author.author_id !== me.id && me.role !== "curator") {
    setResponseStatus(event, 403);
    return { error: "Only the author or a curator can delete this prompt" };
  }

  db.prepare("DELETE FROM prompts WHERE id = ?").run(promptId);
  return { ok: true };
});
