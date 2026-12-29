import { defineHandler } from "nitro";
import { getRouterParam, setResponseStatus } from "nitro/h3";

import { currentUser } from "../../../auth";
import { ratingSummary } from "../../../ratings";
import { db } from "../../../utils/db";

export default defineHandler((event) => {
  const me = currentUser(event);
  if (!me) {
    setResponseStatus(event, 401);
    return { error: "Not signed in" };
  }

  const promptId = Number(getRouterParam(event, "id"));
  const row = db
    .prepare(
      `SELECT p.id, p.title, p.model, p.body, p.author_id, p.is_private, p.is_recommended, u.name AS author,
         (SELECT group_concat(t.tag, ',') FROM prompt_tags t WHERE t.prompt_id = p.id) AS tags
       FROM prompts p JOIN users u ON u.id = p.author_id
       WHERE p.id = ? AND (p.is_private = 0 OR p.author_id = ?)`,
    )
    .get(promptId, me.id) as
    | {
        id: number;
        title: string;
        model: string;
        body: string;
        author_id: number;
        is_private: number;
        is_recommended: number;
        author: string;
        tags: string | null;
      }
    | undefined;

  if (!row) {
    setResponseStatus(event, 404);
    return { error: "Not found" };
  }

  const isAuthor = row.author_id === me.id;
  const isCurator = me.role === "curator";
  return {
    id: row.id,
    title: row.title,
    model: row.model,
    body: row.body,
    tags: row.tags ? row.tags.split(",") : [],
    author: row.author,
    recommended: row.is_recommended === 1,
    private: row.is_private === 1,
    canEdit: isAuthor || isCurator,
    canRecommend: isCurator,
    ...ratingSummary(promptId, me.id),
  };
});
