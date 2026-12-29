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
      `SELECT v.id, v.title, v.model, v.body, v.tags, v.created_at AS createdAt, u.name AS editorName
       FROM prompt_versions v JOIN users u ON u.id = v.editor_id
       WHERE v.prompt_id = ? ORDER BY v.created_at DESC, v.id DESC`,
    )
    .all(promptId);
});
