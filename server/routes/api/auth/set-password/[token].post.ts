import { defineHandler } from "nitro";
import { getRouterParam, readBody, setResponseStatus } from "nitro/h3";

import { startSession } from "../../../../auth";
import { db } from "../../../../utils/db";
import { hashPassword } from "../../../../utils/password";

export default defineHandler(async (event) => {
  const token = getRouterParam(event, "token") ?? "";
  const body = await readBody<{ password?: string }>(event);
  const password = body?.password ?? "";
  if (password.length < 8) {
    setResponseStatus(event, 400);
    return { error: "Use at least 8 characters" };
  }

  const user = db
    .prepare("SELECT id, email, name, role FROM users WHERE invite_token = ? AND password_hash IS NULL")
    .get(token) as { id: number; email: string; name: string; role: string } | undefined;
  if (!user) {
    setResponseStatus(event, 404);
    return { error: "This link is no longer valid" };
  }

  db.prepare("UPDATE users SET password_hash = ?, invite_token = NULL WHERE id = ?").run(
    hashPassword(password),
    user.id,
  );
  startSession(event, user.id);
  return user;
});
