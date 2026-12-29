import { db } from "./utils/db";

/** The prompt if the person may see it (its author, or anyone when it is not private). */
export function visiblePrompt(promptId: number, userId: number): { id: number } | undefined {
  return db
    .prepare("SELECT id FROM prompts WHERE id = ? AND (is_private = 0 OR author_id = ?)")
    .get(promptId, userId) as { id: number } | undefined;
}

export function ratingSummary(promptId: number, userId: number) {
  const row = db
    .prepare(
      `SELECT ROUND(AVG(stars), 1) AS average, COUNT(*) AS count,
         (SELECT stars FROM ratings WHERE prompt_id = ? AND user_id = ?) AS mine
       FROM ratings WHERE prompt_id = ?`,
    )
    .get(promptId, userId, promptId) as { average: number | null; count: number; mine: number | null };
  return { averageRating: row.average, ratingCount: row.count, myRating: row.mine };
}
