import { defineHandler } from "nitro";
import { getRouterParam, setResponseStatus } from "nitro/h3";

import { currentUser } from "../../../../auth";
import { visiblePrompt } from "../../../../ratings";
import { db } from "../../../../utils/db";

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

  return db
    .prepare(
      `SELECT c.id, c.body, c.created_at AS createdAt, u.name AS authorName
       FROM comments c JOIN users u ON u.id = c.user_id
       WHERE c.prompt_id = ? ORDER BY c.created_at DESC, c.id DESC`,
    )
    .all(promptId);
});
