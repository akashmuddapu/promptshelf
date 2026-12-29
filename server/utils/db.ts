import { DatabaseSync } from "node:sqlite";
import { SCHEMA } from "../db/schema";
import { seedDatabase } from "../seed";

// Keep this line exactly: tests run against a separate file, data.test.db,
// which Bolt names in BOLT_DATABASE_FILE. Without it they would change data.db.
export const db = new DatabaseSync(process.env.BOLT_DATABASE_FILE ?? "./data.db");

db.exec("PRAGMA foreign_keys = ON");

// The schema and sample data are created once, when the database is new.
// Later deployments keep the existing data.
const { user_version } = db.prepare("PRAGMA user_version").get() as {
  user_version: number;
};
if (user_version === 0) {
  db.exec("BEGIN");
  try {
    db.exec(SCHEMA);
    seedDatabase(db);
    db.exec("PRAGMA user_version = 1");
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
