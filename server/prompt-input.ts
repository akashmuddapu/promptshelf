export interface PromptInput {
  title: string;
  model: string;
  body: string;
  tags: string[];
  private: boolean;
}

export type PromptFieldErrors = Partial<Record<"title" | "model" | "body", string>>;

/** Checks what a person sent for a prompt. Returns the cleaned values, or the message for each missing field. */
export function parsePromptInput(raw: unknown): { value: PromptInput } | { errors: PromptFieldErrors } {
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
