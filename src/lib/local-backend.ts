import { createStore } from "@/lib/store";

export interface User {
  id: number;
  email: string;
  name: string;
  role: "curator" | "member";
}

interface StoredUser extends User {
  password: string | null;
  inviteToken: string | null;
}

interface StoredPrompt {
  id: number;
  title: string;
  model: string;
  body: string;
  tags: string[];
  authorId: number;
  isPrivate: boolean;
  isRecommended: boolean;
  createdAt: string;
  updatedAt: string;
}

interface StoredVersion {
  id: number;
  promptId: number;
  title: string;
  model: string;
  body: string;
  tags: string;
  editorId: number;
  createdAt: string;
}

interface StoredRating {
  promptId: number;
  userId: number;
  stars: number;
  updatedAt: string;
}

interface StoredComment {
  id: number;
  promptId: number;
  userId: number;
  body: string;
  createdAt: string;
}

interface PromptShelfState {
  users: StoredUser[];
  prompts: StoredPrompt[];
  versions: StoredVersion[];
  ratings: StoredRating[];
  comments: StoredComment[];
  nextUserId: number;
  nextPromptId: number;
  nextVersionId: number;
  nextCommentId: number;
}

export interface PromptSummary {
  id: number;
  title: string;
  model: string;
  author: string;
  tags: string[];
  averageRating: number | null;
  ratingCount: number;
  recommended: boolean;
  private: boolean;
}

export interface PromptData {
  id: number;
  title: string;
  model: string;
  body: string;
  tags: string[];
  author: string;
  recommended: boolean;
  private: boolean;
  canEdit: boolean;
  canRecommend: boolean;
  averageRating: number | null;
  ratingCount: number;
  myRating: number | null;
}

export interface CommentData {
  id: number;
  body: string;
  authorName: string;
  createdAt: string;
}

export interface VersionData {
  id: number;
  title: string;
  model: string;
  body: string;
  tags: string;
  editorName: string;
  createdAt: string;
}

export type PromptFieldErrors = Partial<Record<"title" | "model" | "body", string>>;

export interface PromptInput {
  title: string;
  model: string;
  body: string;
  tags: string[];
  private: boolean;
}

const DEFAULT_PASSWORD = "Welcome-2025";

function createInitialState(): PromptShelfState {
  const users: StoredUser[] = [
    {
      id: 1,
      email: "maya.chen@acme.example",
      name: "Maya Chen",
      role: "curator",
      password: DEFAULT_PASSWORD,
      inviteToken: null,
    },
    {
      id: 2,
      email: "jordan.lee@acme.example",
      name: "Jordan Lee",
      role: "member",
      password: DEFAULT_PASSWORD,
      inviteToken: null,
    },
    {
      id: 3,
      email: "priya.shah@acme.example",
      name: "Priya Shah",
      role: "member",
      password: DEFAULT_PASSWORD,
      inviteToken: null,
    },
    {
      id: 4,
      email: "tom.erikson@acme.example",
      name: "Tom Erikson",
      role: "member",
      password: DEFAULT_PASSWORD,
      inviteToken: null,
    },
    {
      id: 5,
      email: "aisha.okafor@acme.example",
      name: "Aisha Okafor",
      role: "member",
      password: DEFAULT_PASSWORD,
      inviteToken: null,
    },
  ];

  const userIdByEmail = new Map(users.map((user) => [user.email, user.id]));

  const seedPrompts = [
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
      ] as [string, number][],
      comments: [
        [
          "tom.erikson@acme.example",
          "Works well for renewal reminders. I made the tone a little less formal.",
          "2025-02-05T10:15:00.000Z",
        ],
        ["aisha.okafor@acme.example", "Clear fields and easy to fill in.", "2025-02-06T14:40:00.000Z"],
      ] as [string, string, string][],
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
      ] as [string, number][],
      comments: [
        [
          "priya.shah@acme.example",
          "The owner column saved us twenty minutes last week.",
          "2025-02-07T11:00:00.000Z",
        ],
        [
          "jordan.lee@acme.example",
          "Add a line for open questions when the notes are long.",
          "2025-02-08T16:20:00.000Z",
        ],
      ] as [string, string, string][],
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
      ] as [string, number][],
      comments: [
        [
          "aisha.okafor@acme.example",
          "The severity scale matches our runbook.",
          "2025-02-09T09:45:00.000Z",
        ],
      ] as [string, string, string][],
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
      ] as [string, number][],
      comments: [
        [
          "priya.shah@acme.example",
          "Good structure for our quarterly posts.",
          "2025-02-10T12:30:00.000Z",
        ],
      ] as [string, string, string][],
    },
    {
      title: "Interview question set",
      model: "GPT-4o mini",
      tags: ["hiring"],
      body: "Write six interview questions for a {role} candidate, focusing on {skill}. Include one question about {scenario}.",
      author: "jordan.lee@acme.example",
      createdAt: "2025-02-07T15:20:00.000Z",
      ratings: [["priya.shah@acme.example", 4]] as [string, number][],
      comments: [] as [string, string, string][],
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
      ] as [string, number][],
      comments: [
        [
          "tom.erikson@acme.example",
          "Could use a line for breaking changes.",
          "2025-02-11T08:05:00.000Z",
        ],
      ] as [string, string, string][],
    },
    {
      title: "Offer comparison against band",
      model: "GPT-4o",
      tags: ["hiring"],
      body: "Compare the offer for {candidate} against the {level} salary band. List two talking points for the hiring manager.",
      author: "tom.erikson@acme.example",
      createdAt: "2025-02-09T11:00:00.000Z",
      private: true,
      ratings: [["tom.erikson@acme.example", 5]] as [string, number][],
      comments: [] as [string, string, string][],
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
      ] as [string, number][],
      comments: [
        [
          "priya.shah@acme.example",
          "Used this for the spring launch with small edits.",
          "2025-02-12T17:30:00.000Z",
        ],
      ] as [string, string, string][],
    },
  ];

  const prompts: StoredPrompt[] = [];
  const ratings: StoredRating[] = [];
  const comments: StoredComment[] = [];
  let nextPromptId = 1;
  let nextCommentId = 1;

  for (const item of seedPrompts) {
    const promptId = nextPromptId++;
    prompts.push({
      id: promptId,
      title: item.title,
      model: item.model,
      body: item.body,
      tags: item.tags,
      authorId: userIdByEmail.get(item.author)!,
      isPrivate: Boolean(item.private),
      isRecommended: Boolean(item.recommended),
      createdAt: item.createdAt,
      updatedAt: item.createdAt,
    });
    for (const [email, stars] of item.ratings) {
      ratings.push({
        promptId,
        userId: userIdByEmail.get(email)!,
        stars,
        updatedAt: item.createdAt,
      });
    }
    for (const [email, body, createdAt] of item.comments) {
      comments.push({
        id: nextCommentId++,
        promptId,
        userId: userIdByEmail.get(email)!,
        body,
        createdAt,
      });
    }
  }

  return {
    users,
    prompts,
    versions: [],
    ratings,
    comments,
    nextUserId: users.length + 1,
    nextPromptId,
    nextVersionId: 1,
    nextCommentId,
  };
}

const dbStore = createStore<PromptShelfState>("promptshelf-data", createInitialState);
const sessionStore = createStore<{ userId: number } | null>("promptshelf-session", () => null);

function toPublicUser(user: StoredUser): User {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}

function randomHex(bytes = 24): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return Array.from(buf, (b) => b.toString(16).padStart(2, "0")).join("");
}

function ratingSummaryFor(state: PromptShelfState, promptId: number, userId: number) {
  const list = state.ratings.filter((rating) => rating.promptId === promptId);
  const count = list.length;
  const average =
    count === 0
      ? null
      : Math.round((list.reduce((sum, item) => sum + item.stars, 0) / count) * 10) / 10;
  const mine = list.find((rating) => rating.userId === userId)?.stars ?? null;
  return { averageRating: average, ratingCount: count, myRating: mine };
}

function findVisiblePrompt(state: PromptShelfState, promptId: number, userId: number) {
  return state.prompts.find(
    (prompt) => prompt.id === promptId && (!prompt.isPrivate || prompt.authorId === userId),
  );
}

function parsePromptInput(raw: unknown): { value: PromptInput } | { errors: PromptFieldErrors } {
  const input = (raw ?? {}) as Record<string, unknown>;
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  const title = text(input.title);
  const model = text(input.model);
  const body = text(input.body);

  const errors: PromptFieldErrors = {};
  if (!title) errors.title = "Add a title to this prompt";
  if (!model) errors.model = "Add the target model";
  if (!body) errors.body = "Write the prompt text";
  if (Object.keys(errors).length > 0) return { errors };

  const rawTags = Array.isArray(input.tags) ? input.tags : [];
  const tags = [
    ...new Set(
      rawTags
        .map((tag) => (typeof tag === "string" ? tag.trim().toLowerCase() : ""))
        .filter((tag) => tag.length > 0),
    ),
  ];

  return { value: { title, model, body, tags, private: input.private === true } };
}

export function getCurrentUser(): User | null {
  const session = sessionStore.get();
  if (!session) return null;
  const user = dbStore
    .get()
    .users.find((candidate) => candidate.id === session.userId && candidate.password !== null);
  return user ? toPublicUser(user) : null;
}

export function signInUser(
  rawEmail: string,
  password: string,
): { ok: true; user: User } | { ok: false; error: string } {
  const email = rawEmail.trim().toLowerCase();
  const user = dbStore.get().users.find((candidate) => candidate.email === email);
  if (!user || user.password === null || user.password !== password) {
    return { ok: false, error: "Email or password is incorrect" };
  }
  sessionStore.set({ userId: user.id });
  return { ok: true, user: toPublicUser(user) };
}

export function signOutUser(): void {
  sessionStore.set(null);
}

export function createInvite(
  rawName: string,
  rawEmail: string,
): { ok: true; invitation: { email: string; name: string; link: string } } | { ok: false; error: string } {
  const me = getCurrentUser();
  if (!me || me.role !== "curator") {
    return { ok: false, error: "Only curators can invite people" };
  }

  const name = rawName.trim();
  const email = rawEmail.trim().toLowerCase();
  if (!name) {
    return { ok: false, error: "Enter the person's name" };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Enter a valid email address" };
  }

  const state = dbStore.get();
  if (state.users.some((user) => user.email === email)) {
    return { ok: false, error: "An account with this email already exists" };
  }

  const token = randomHex(24);
  dbStore.set((current) => ({
    ...current,
    users: [
      ...current.users,
      {
        id: current.nextUserId,
        email,
        name,
        role: "member",
        password: null,
        inviteToken: token,
      },
    ],
    nextUserId: current.nextUserId + 1,
  }));

  return { ok: true, invitation: { email, name, link: `/set-password/${token}` } };
}

export function getInviteByToken(token: string): { email: string; name: string } | null {
  const user = dbStore
    .get()
    .users.find((candidate) => candidate.inviteToken === token && candidate.password === null);
  return user ? { email: user.email, name: user.name } : null;
}

export function setInvitedPassword(
  token: string,
  password: string,
): { ok: true; user: User } | { ok: false; error: string } {
  if (password.length < 8) {
    return { ok: false, error: "Use at least 8 characters" };
  }

  const state = dbStore.get();
  const target = state.users.find(
    (candidate) => candidate.inviteToken === token && candidate.password === null,
  );
  if (!target) {
    return { ok: false, error: "This link is no longer valid" };
  }

  dbStore.set((current) => ({
    ...current,
    users: current.users.map((user) =>
      user.id === target.id ? { ...user, password, inviteToken: null } : user,
    ),
  }));
  sessionStore.set({ userId: target.id });
  return { ok: true, user: toPublicUser(target) };
}

export function listPrompts(): PromptSummary[] {
  const me = getCurrentUser();
  if (!me) throw new Error("Not signed in");

  const state = dbStore.get();
  const namesById = new Map(state.users.map((user) => [user.id, user.name]));

  return state.prompts
    .filter((prompt) => !prompt.isPrivate || prompt.authorId === me.id)
    .sort((a, b) => {
      if (a.isRecommended !== b.isRecommended) return a.isRecommended ? -1 : 1;
      return a.title.localeCompare(b.title);
    })
    .map((prompt) => {
      const summary = ratingSummaryFor(state, prompt.id, me.id);
      return {
        id: prompt.id,
        title: prompt.title,
        model: prompt.model,
        author: namesById.get(prompt.authorId) ?? "Unknown",
        tags: prompt.tags,
        averageRating: summary.averageRating,
        ratingCount: summary.ratingCount,
        recommended: prompt.isRecommended,
        private: prompt.isPrivate,
      };
    });
}

export function getPromptById(promptId: number): PromptData | null {
  const me = getCurrentUser();
  if (!me) return null;

  const state = dbStore.get();
  const prompt = findVisiblePrompt(state, promptId, me.id);
  if (!prompt) return null;

  const authorName =
    state.users.find((user) => user.id === prompt.authorId)?.name ?? "Unknown";
  const isAuthor = prompt.authorId === me.id;
  const isCurator = me.role === "curator";

  return {
    id: prompt.id,
    title: prompt.title,
    model: prompt.model,
    body: prompt.body,
    tags: prompt.tags,
    author: authorName,
    recommended: prompt.isRecommended,
    private: prompt.isPrivate,
    canEdit: isAuthor || isCurator,
    canRecommend: isCurator,
    ...ratingSummaryFor(state, prompt.id, me.id),
  };
}

export function createPrompt(
  raw: unknown,
): { ok: true; id: number } | { ok: false; error: string; errors?: PromptFieldErrors } {
  const me = getCurrentUser();
  if (!me) return { ok: false, error: "Not signed in" };

  const parsed = parsePromptInput(raw);
  if ("errors" in parsed) {
    return { ok: false, error: "Some fields are missing", errors: parsed.errors };
  }

  const prompt = parsed.value;
  const now = new Date().toISOString();
  let createdId = 0;

  dbStore.set((current) => {
    createdId = current.nextPromptId;
    return {
      ...current,
      prompts: [
        ...current.prompts,
        {
          id: createdId,
          title: prompt.title,
          model: prompt.model,
          body: prompt.body,
          tags: prompt.tags,
          authorId: me.id,
          isPrivate: prompt.private,
          isRecommended: false,
          createdAt: now,
          updatedAt: now,
        },
      ],
      nextPromptId: current.nextPromptId + 1,
    };
  });

  return { ok: true, id: createdId };
}

export function updatePrompt(
  promptId: number,
  raw: unknown,
):
  | { ok: true; id: number }
  | { ok: false; status: number; error: string; errors?: PromptFieldErrors } {
  const me = getCurrentUser();
  if (!me) return { ok: false, status: 401, error: "Not signed in" };

  const state = dbStore.get();
  const currentPrompt = findVisiblePrompt(state, promptId, me.id);
  if (!currentPrompt) return { ok: false, status: 404, error: "Not found" };
  if (currentPrompt.authorId !== me.id && me.role !== "curator") {
    return {
      ok: false,
      status: 403,
      error: "Only the author or a curator can edit this prompt",
    };
  }

  const parsed = parsePromptInput(raw);
  if ("errors" in parsed) {
    return {
      ok: false,
      status: 400,
      error: "Some fields are missing",
      errors: parsed.errors,
    };
  }

  const next = parsed.value;
  const now = new Date().toISOString();

  dbStore.set((current) => ({
    ...current,
    versions: [
      ...current.versions,
      {
        id: current.nextVersionId,
        promptId,
        title: currentPrompt.title,
        model: currentPrompt.model,
        body: currentPrompt.body,
        tags: currentPrompt.tags.join(","),
        editorId: me.id,
        createdAt: now,
      },
    ],
    prompts: current.prompts.map((item) =>
      item.id === promptId
        ? {
            ...item,
            title: next.title,
            model: next.model,
            body: next.body,
            tags: next.tags,
            isPrivate: next.private,
            updatedAt: now,
          }
        : item,
    ),
    nextVersionId: current.nextVersionId + 1,
  }));

  return { ok: true, id: promptId };
}

export function deletePromptById(promptId: number): { ok: true } | { ok: false; error: string } {
  const me = getCurrentUser();
  if (!me) return { ok: false, error: "Not signed in" };

  const state = dbStore.get();
  const prompt = findVisiblePrompt(state, promptId, me.id);
  if (!prompt) return { ok: false, error: "Not found" };
  if (prompt.authorId !== me.id && me.role !== "curator") {
    return { ok: false, error: "Only the author or a curator can delete this prompt" };
  }

  dbStore.set((current) => ({
    ...current,
    prompts: current.prompts.filter((item) => item.id !== promptId),
    versions: current.versions.filter((item) => item.promptId !== promptId),
    ratings: current.ratings.filter((item) => item.promptId !== promptId),
    comments: current.comments.filter((item) => item.promptId !== promptId),
  }));

  return { ok: true };
}

export function ratePrompt(
  promptId: number,
  stars: number,
):
  | { ok: true; summary: { averageRating: number | null; ratingCount: number; myRating: number | null } }
  | { ok: false; error: string } {
  const me = getCurrentUser();
  if (!me) return { ok: false, error: "Not signed in" };

  if (!findVisiblePrompt(dbStore.get(), promptId, me.id)) {
    return { ok: false, error: "Not found" };
  }
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return { ok: false, error: "Choose a rating from 1 to 5" };
  }

  const now = new Date().toISOString();
  dbStore.set((current) => {
    const exists = current.ratings.some(
      (rating) => rating.promptId === promptId && rating.userId === me.id,
    );
    const nextRatings = exists
      ? current.ratings.map((rating) =>
          rating.promptId === promptId && rating.userId === me.id
            ? { ...rating, stars, updatedAt: now }
            : rating,
        )
      : [...current.ratings, { promptId, userId: me.id, stars, updatedAt: now }];
    return { ...current, ratings: nextRatings };
  });

  return { ok: true, summary: ratingSummaryFor(dbStore.get(), promptId, me.id) };
}

export function setPromptRecommended(
  promptId: number,
  recommended: boolean,
): { ok: true; recommended: boolean } | { ok: false; error: string } {
  const me = getCurrentUser();
  if (!me) return { ok: false, error: "Not signed in" };
  if (me.role !== "curator") {
    return { ok: false, error: "Only a curator can recommend a prompt" };
  }
  if (!findVisiblePrompt(dbStore.get(), promptId, me.id)) {
    return { ok: false, error: "Not found" };
  }

  dbStore.set((current) => ({
    ...current,
    prompts: current.prompts.map((item) =>
      item.id === promptId ? { ...item, isRecommended: recommended } : item,
    ),
  }));

  return { ok: true, recommended };
}

export function listComments(promptId: number): CommentData[] {
  const me = getCurrentUser();
  if (!me) throw new Error("Not signed in");

  const state = dbStore.get();
  if (!findVisiblePrompt(state, promptId, me.id)) {
    throw new Error("Not found");
  }

  const namesById = new Map(state.users.map((user) => [user.id, user.name]));
  return state.comments
    .filter((comment) => comment.promptId === promptId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id)
    .map((comment) => ({
      id: comment.id,
      body: comment.body,
      authorName: namesById.get(comment.userId) ?? "Unknown",
      createdAt: comment.createdAt,
    }));
}

export function addComment(
  promptId: number,
  rawBody: string,
): { ok: true; comment: CommentData } | { ok: false; error: string } {
  const me = getCurrentUser();
  if (!me) return { ok: false, error: "Not signed in" };
  if (!findVisiblePrompt(dbStore.get(), promptId, me.id)) {
    return { ok: false, error: "Not found" };
  }

  const text = rawBody.trim();
  if (!text) return { ok: false, error: "Write a comment first" };

  const createdAt = new Date().toISOString();
  let createdId = 0;
  dbStore.set((current) => {
    createdId = current.nextCommentId;
    return {
      ...current,
      comments: [
        ...current.comments,
        { id: createdId, promptId, userId: me.id, body: text, createdAt },
      ],
      nextCommentId: current.nextCommentId + 1,
    };
  });

  return {
    ok: true,
    comment: {
      id: createdId,
      body: text,
      authorName: me.name,
      createdAt,
    },
  };
}

export function listVersions(promptId: number): VersionData[] {
  const me = getCurrentUser();
  if (!me) throw new Error("Not signed in");

  const state = dbStore.get();
  if (!findVisiblePrompt(state, promptId, me.id)) {
    throw new Error("Not found");
  }

  const namesById = new Map(state.users.map((user) => [user.id, user.name]));
  return state.versions
    .filter((version) => version.promptId === promptId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id)
    .map((version) => ({
      id: version.id,
      title: version.title,
      model: version.model,
      body: version.body,
      tags: version.tags,
      editorName: namesById.get(version.editorId) ?? "Unknown",
      createdAt: version.createdAt,
    }));
}
