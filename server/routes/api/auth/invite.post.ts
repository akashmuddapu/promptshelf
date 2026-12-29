import { randomBytes } from "node:crypto";
import { defineHandler } from "nitro";
import { readBody, setResponseStatus } from "nitro/h3";

import { currentUser } from "../../../auth";
import { db } from "../../../utils/db";

export default defineHandler(async (event) => {
  const me = currentUser(event);
  if (!me || me.role !== "curator") {
    setResponseStatus(event, 403);
    return { error: "Only curators can invite people" };
  }

  const body = await readBody<{ email?: string; name?: string }>(event);
  const email = (body?.email ?? "").trim().toLowerCase();
  const name = (body?.name ?? "").trim();
  if (!name) {
    setResponseStatus(event, 400);
    return { error: "Enter the person's name" };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setResponseStatus(event, 400);
    return { error: "Enter a valid email address" };
  }

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    setResponseStatus(event, 409);
    return { error: "An account with this email already exists" };
  }

  const token = randomBytes(24).toString("hex");
  db.prepare("INSERT INTO users (email, name, role, invite_token) VALUES (?, ?, 'member', ?)").run(
    email,
    name,
    token,
  );
  return { email, name, link: `/set-password/${token}` };
});
