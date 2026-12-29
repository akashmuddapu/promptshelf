import { defineHandler } from "nitro";
import { readBody, setResponseStatus } from "nitro/h3";

import { startSession } from "../../../auth";
import { db } from "../../../utils/db";
import { verifyPassword } from "../../../utils/password";

export default defineHandler(async (event) => {
  const body = await readBody<{ email?: string; password?: string }>(event);
  const email = (body?.email ?? "").trim().toLowerCase();
  const password = body?.password ?? "";
  const user = db
    .prepare("SELECT id, email, name, role, password_hash FROM users WHERE email = ?")
    .get(email) as
    | { id: number; email: string; name: string; role: string; password_hash: string | null }
    | undefined;

  if (!user?.password_hash || !verifyPassword(password, user.password_hash)) {
    setResponseStatus(event, 401);
    return { error: "Email or password is incorrect" };
  }

  startSession(event, user.id);
  return { id: user.id, email: user.email, name: user.name, role: user.role };
});
