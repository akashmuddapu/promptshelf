import { randomBytes } from "node:crypto";
import type { H3Event } from "nitro/h3";
import { deleteCookie, getCookie, setCookie } from "nitro/h3";

import { db } from "./utils/db";

const COOKIE = "promptshelf_session";
const SESSION_DAYS = 30;

export interface CurrentUser {
  id: number;
  email: string;
  name: string;
  role: "curator" | "member";
}

export function startSession(event: H3Event, userId: number): void {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString();
  db.prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)").run(
    token,
    userId,
    expiresAt,
  );
  setCookie(event, COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

/** The signed-in person, or null. Someone who has not set a password yet is not signed in. */
export function currentUser(event: H3Event): CurrentUser | null {
  const token = getCookie(event, COOKIE);
  if (!token) return null;
  const row = db
    .prepare(
      `SELECT u.id, u.email, u.name, u.role
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND s.expires_at > ? AND u.password_hash IS NOT NULL`,
    )
    .get(token, new Date().toISOString());
  return (row as CurrentUser | undefined) ?? null;
}

export function endSession(event: H3Event): void {
  const token = getCookie(event, COOKIE);
  if (token) db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
  deleteCookie(event, COOKIE, { path: "/" });
}
