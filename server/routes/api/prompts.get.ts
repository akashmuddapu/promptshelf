import { defineHandler } from "nitro";
import { setResponseStatus } from "nitro/h3";

import { currentUser } from "../../auth";
import { db } from "../../utils/db";

export default defineHandler((event) => {
  const me = currentUser(event);
  if (!me) {
    setResponseStatus(event, 401);
    return { error: "Not signed in" };
  }

  const rows = db
    .prepare(
      `SELECT p.id, p.title, p.model, p.is_private, p.is_recommended, u.name AS author,
         (SELECT group_concat(t.tag, ',') FROM prompt_tags t WHERE t.prompt_id = p.id) AS tags,
         (SELECT ROUND(AVG(r.stars), 1) FROM ratings r WHERE r.prompt_id = p.id) AS average_rating,
         (SELECT COUNT(*) FROM ratings r WHERE r.prompt_id = p.id) AS rating_count
       FROM prompts p JOIN users u ON u.id = p.author_id
       WHERE p.is_private = 0 OR p.author_id = ?
       ORDER BY p.is_recommended DESC, p.title`,
    )
    .all(me.id) as {
    id: number;
    title: string;
    model: string;
    is_private: number;
    is_recommended: number;
    author: string;
    tags: string | null;
    average_rating: number | null;
    rating_count: number;
  }[];

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    model: row.model,
    author: row.author,
    tags: row.tags ? row.tags.split(",") : [],
    averageRating: row.average_rating,
    ratingCount: row.rating_count,
    recommended: row.is_recommended === 1,
    private: row.is_private === 1,
  }));
});
