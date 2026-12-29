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
  if (me.role !== "curator") {
    setResponseStatus(event, 403);
    return { error: "Only a curator can recommend a prompt" };
  }

  const promptId = Number(getRouterParam(event, "id"));
  if (!visiblePrompt(promptId, me.id)) {
    setResponseStatus(event, 404);
    return { error: "Not found" };
  }

  const body = await readBody<{ recommended?: unknown }>(event);
  if (typeof body?.recommended !== "boolean") {
    setResponseStatus(event, 400);
    return { error: "Say whether the prompt is recommended" };
  }

  db.prepare("UPDATE prompts SET is_recommended = ? WHERE id = ?").run(
    body.recommended ? 1 : 0,
    promptId,
  );
  return { recommended: body.recommended };
});
