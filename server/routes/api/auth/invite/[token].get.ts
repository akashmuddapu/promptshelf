import { defineHandler } from "nitro";
import { getRouterParam, setResponseStatus } from "nitro/h3";

import { db } from "../../../../utils/db";

export default defineHandler((event) => {
  const token = getRouterParam(event, "token") ?? "";
  const invite = db
    .prepare("SELECT email, name FROM users WHERE invite_token = ? AND password_hash IS NULL")
    .get(token);
  if (!invite) {
    setResponseStatus(event, 404);
    return { error: "This link is no longer valid" };
  }
  return invite;
});
