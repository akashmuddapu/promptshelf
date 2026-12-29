import { defineHandler } from "nitro";
import { getRouterParam, readBody, setResponseStatus } from "nitro/h3";

import { currentUser } from "../../../../auth";
import { ratingSummary, visiblePrompt } from "../../../../ratings";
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

  const body = await readBody<{ stars?: unknown }>(event);
  const stars = Number(body?.stars);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    setResponseStatus(event, 400);
    return { error: "Choose a rating from 1 to 5" };
  }

  db.prepare(
    `INSERT INTO ratings (prompt_id, user_id, stars, updated_at) VALUES (?, ?, ?, ?)
     ON CONFLICT (prompt_id, user_id) DO UPDATE SET stars = excluded.stars, updated_at = excluded.updated_at`,
  ).run(promptId, me.id, stars, new Date().toISOString());

  return ratingSummary(promptId, me.id);
});
