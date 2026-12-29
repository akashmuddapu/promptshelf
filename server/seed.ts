import type { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./utils/password";

const PASSWORD = "Welcome-2025";

const PEOPLE = [
  { email: "maya.chen@acme.example", name: "Maya Chen", role: "curator" },
  { email: "jordan.lee@acme.example", name: "Jordan Lee", role: "member" },
  { email: "priya.shah@acme.example", name: "Priya Shah", role: "member" },
  { email: "tom.erikson@acme.example", name: "Tom Erikson", role: "member" },
  { email: "aisha.okafor@acme.example", name: "Aisha Okafor", role: "member" },
];

type PromptSeed = {
  title: string;
  model: string;
  tags: string[];
  body: string;
  author: string;
  createdAt: string;
  recommended?: boolean;
  private?: boolean;
  ratings: [string, number][];
  comments: [string, string, string][];
};

const PROMPTS: PromptSeed[] = [
  {
    title: "Customer follow-up email",
    model: "GPT-4o",
    tags: ["sales", "email"],
    body: "Write a warm follow-up email to {customer_name} about {product}. Mention that their renewal is due on {renewal_date}. Keep it under 120 words and sign off as {sender_name}.",
    author: "jordan.lee@acme.example",
    createdAt: "2025-02-03T09:00:00.000Z",
    ratings: [
      ["priya.shah@acme.example", 5],
      ["tom.erikson@acme.example", 4],
      ["aisha.okafor@acme.example", 4],
    ],
    comments: [
      ["tom.erikson@acme.example", "Works well for renewal reminders. I made the tone a little less formal.", "2025-02-05T10:15:00.000Z"],
      ["aisha.okafor@acme.example", "Clear fields and easy to fill in.", "2025-02-06T14:40:00.000Z"],
    ],
  },
  {
    title: "Meeting summary with owners",
    model: "Claude 3.5 Sonnet",
    tags: ["meetings", "productivity"],
    body: "Summarise the meeting notes below for {team_name}. List the decisions, the owner of each action and its due date.\n\nNotes:\n{notes}",
    author: "maya.chen@acme.example",
    createdAt: "2025-02-04T08:30:00.000Z",
    recommended: true,
    ratings: [
      ["jordan.lee@acme.example", 5],
      ["tom.erikson@acme.example", 5],
      ["aisha.okafor@acme.example", 4],
    ],
    comments: [
      ["priya.shah@acme.example", "The owner column saved us twenty minutes last week.", "2025-02-07T11:00:00.000Z"],
      ["jordan.lee@acme.example", "Add a line for open questions when the notes are long.", "2025-02-08T16:20:00.000Z"],
    ],
  },
  {
    title: "Bug report triage",
    model: "GPT-4o",
    tags: ["engineering"],
    body: "Triage this bug report for the {component} service. Rate the severity from 1 to 5, name the likely cause and suggest the next step.\n\nReport:\n{bug_report}",
    author: "tom.erikson@acme.example",
    createdAt: "2025-02-05T13:10:00.000Z",
    ratings: [
      ["jordan.lee@acme.example", 3],
      ["aisha.okafor@acme.example", 4],
    ],
    comments: [
      ["aisha.okafor@acme.example", "The severity scale matches our runbook.", "2025-02-09T09:45:00.000Z"],
    ],
  },
  {
    title: "Blog post outline",
    model: "Claude 3 Opus",
    tags: ["marketing", "content"],
    body: "Create an outline for a blog post titled '{title}' aimed at {audience}. Use five sections, each with a one-line summary.",
    author: "aisha.okafor@acme.example",
    createdAt: "2025-02-06T10:00:00.000Z",
    ratings: [
      ["jordan.lee@acme.example", 4],
      ["priya.shah@acme.example", 3],
      ["tom.erikson@acme.example", 4],
    ],
    comments: [
      ["priya.shah@acme.example", "Good structure for our quarterly posts.", "2025-02-10T12:30:00.000Z"],
    ],
  },
  {
    title: "Interview question set",
    model: "GPT-4o mini",
    tags: ["hiring"],
    body: "Write six interview questions for a {role} candidate, focusing on {skill}. Include one question about {scenario}.",
    author: "jordan.lee@acme.example",
    createdAt: "2025-02-07T15:20:00.000Z",
    ratings: [["priya.shah@acme.example", 4]],
    comments: [],
  },
  {
    title: "Release notes draft",
    model: "Claude 3.5 Sonnet",
    tags: ["engineering", "product"],
    body: "Draft release notes for version {version} of {product}. Group the changes under Features, Fixes and Known issues.\n\nChanges:\n{changes}",
    author: "priya.shah@acme.example",
    createdAt: "2025-02-08T09:40:00.000Z",
    ratings: [
      ["jordan.lee@acme.example", 4],
      ["tom.erikson@acme.example", 3],
      ["aisha.okafor@acme.example", 5],
    ],
    comments: [
      ["tom.erikson@acme.example", "Could use a line for breaking changes.", "2025-02-11T08:05:00.000Z"],
    ],
  },
  {
    title: "Offer comparison against band",
    model: "GPT-4o",
    tags: ["hiring"],
    body: "Compare the offer for {candidate} against the {level} salary band. List two talking points for the hiring manager.",
    author: "tom.erikson@acme.example",
    createdAt: "2025-02-09T11:00:00.000Z",
    private: true,
    ratings: [["tom.erikson@acme.example", 5]],
    comments: [],
  },
  {
    title: "Launch announcement post",
    model: "GPT-4o mini",
    tags: ["marketing", "social"],
    body: "Write a {platform} post announcing {product}. Tone: {tone}. Include the link {link}.",
    author: "aisha.okafor@acme.example",
    createdAt: "2025-02-10T14:00:00.000Z",
    ratings: [
      ["priya.shah@acme.example", 4],
      ["jordan.lee@acme.example", 3],
    ],
    comments: [
      ["priya.shah@acme.example", "Used this for the spring launch with small edits.", "2025-02-12T17:30:00.000Z"],
    ],
  },
];

export function seedDatabase(db: DatabaseSync): void {
  const insertUser = db.prepare(
    "INSERT INTO users (email, name, role, password_hash) VALUES (?, ?, ?, ?)",
  );
  const passwordHash = hashPassword(PASSWORD);
  const userIds = new Map<string, number>();
  for (const person of PEOPLE) {
    const result = insertUser.run(person.email, person.name, person.role, passwordHash);
    userIds.set(person.email, Number(result.lastInsertRowid));
  }

  const insertPrompt = db.prepare(
    "INSERT INTO prompts (title, model, body, author_id, is_private, is_recommended, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  );
  const insertTag = db.prepare("INSERT INTO prompt_tags (prompt_id, tag) VALUES (?, ?)");
  const insertRating = db.prepare(
    "INSERT INTO ratings (prompt_id, user_id, stars, updated_at) VALUES (?, ?, ?, ?)",
  );
  const insertComment = db.prepare(
    "INSERT INTO comments (prompt_id, user_id, body, created_at) VALUES (?, ?, ?, ?)",
  );

  for (const prompt of PROMPTS) {
    const result = insertPrompt.run(
      prompt.title,
      prompt.model,
      prompt.body,
      userIds.get(prompt.author)!,
      prompt.private ? 1 : 0,
      prompt.recommended ? 1 : 0,
      prompt.createdAt,
      prompt.createdAt,
    );
    const promptId = Number(result.lastInsertRowid);
    for (const tag of prompt.tags) insertTag.run(promptId, tag);
    for (const [email, stars] of prompt.ratings) {
      insertRating.run(promptId, userIds.get(email)!, stars, prompt.createdAt);
    }
    for (const [email, body, createdAt] of prompt.comments) {
      insertComment.run(promptId, userIds.get(email)!, body, createdAt);
    }
  }
}
