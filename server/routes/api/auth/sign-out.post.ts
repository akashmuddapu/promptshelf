import { defineHandler } from "nitro";

import { endSession } from "../../../auth";

export default defineHandler((event) => {
  endSession(event);
  return { ok: true };
});
