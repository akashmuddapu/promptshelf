import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Lock, Save } from "lucide-react";

import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/states/EmptyState";
import { ErrorState } from "@/components/states/ErrorState";
import { LoadingState } from "@/components/states/LoadingState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { fillInFields } from "@/lib/template";

type FieldName = "title" | "model" | "body";
type FieldErrors = Partial<Record<FieldName, string>>;
type LoadState = "ready" | "loading" | "missing" | "forbidden" | "failed";

interface PromptResponse {
  title: string;
  model: string;
  body: string;
  tags: string[];
  private: boolean;
  canEdit: boolean;
}

export default function PromptForm() {
  const { id } = useParams();
  const editing = id !== undefined;
  const navigate = useNavigate();

  const [loadState, setLoadState] = useState<LoadState>(editing ? "loading" : "ready");
  const [attempt, setAttempt] = useState(0);
  const [title, setTitle] = useState("");
  const [model, setModel] = useState("");
  const [tags, setTags] = useState("");
  const [body, setBody] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) return;
    let active = true;
    setLoadState("loading");
    fetch(`/api/prompts/${id}`)
      .then(async (res) => {
        if (res.status === 404) return "missing" as const;
        if (!res.ok) return "failed" as const;
        return (await res.json()) as PromptResponse;
      })
      .then((result) => {
        if (!active) return;
        if (typeof result === "string") {
          setLoadState(result);
          return;
        }
        if (!result.canEdit) {
          setLoadState("forbidden");
          return;
        }
        setTitle(result.title);
        setModel(result.model);
        setTags(result.tags.join(", "));
        setBody(result.body);
        setIsPrivate(result.private);
        setLoadState("ready");
      })
      .catch(() => {
        if (active) setLoadState("failed");
      });
    return () => {
      active = false;
    };
  }, [editing, id, attempt]);

  const fields = useMemo(() => fillInFields(body), [body]);

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (!title.trim()) next.title = "Add a title to this prompt";
    if (!model.trim()) next.model = "Add the target model";
    if (!body.trim()) next.body = "Write the prompt text";
    return next;
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    setSubmitError(null);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    const res = await fetch(editing ? `/api/prompts/${id}` : "/api/prompts", {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        model,
        body,
        tags: tags.split(","),
        private: isPrivate,
      }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string; errors?: FieldErrors };
      setErrors(data.errors ?? {});
      setSubmitError(data.error ?? "The prompt could not be saved. Try again.");
      setSaving(false);
      return;
    }
    const saved = (await res.json()) as { id: number };
    navigate(`/prompts/${saved.id}`);
  }

  const heading = editing ? "Edit prompt" : "New prompt";

  if (loadState === "loading") {
    return (
      <PageContainer>
        <LoadingState variant="cards" count={1} />
      </PageContainer>
    );
  }
  if (loadState === "missing") {
    return (
      <PageContainer>
        <EmptyState
          icon={Lock}
          title="Not found"
          description="This prompt does not exist, or it is not shared with you."
          action={
            <Button variant="outline" asChild>
              <Link to="/library">Back to library</Link>
            </Button>
          }
        />
      </PageContainer>
    );
  }
  if (loadState === "forbidden") {
    return (
      <PageContainer>
        <EmptyState
          icon={Lock}
          title="Not allowed"
          description="Only the author or a curator can edit this prompt."
          action={
            <Button variant="outline" asChild>
              <Link to={`/prompts/${id}`}>Back to prompt</Link>
            </Button>
          }
        />
      </PageContainer>
    );
  }
  if (loadState === "failed") {
    return (
      <PageContainer>
        <ErrorState message="We could not load this prompt." onRetry={() => setAttempt((n) => n + 1)} />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Button variant="ghost" size="sm" className="-ml-3 w-fit" asChild>
        <Link to={editing ? `/prompts/${id}` : "/library"}>
          <ArrowLeft className="size-4" />
          {editing ? "Back to prompt" : "Back to library"}
        </Link>
      </Button>

      <PageHeader
        title={heading}
        description="Use {curly_brackets} around a name in the text for a fill-in field, such as {customer_name}."
      />

      <form onSubmit={save} noValidate className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Details</CardTitle>
            <CardDescription>Everyone in the library sees these details.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="prompt-title">Title</Label>
              <Input
                id="prompt-title"
                value={title}
                aria-invalid={Boolean(errors.title)}
                onChange={(event) => setTitle(event.target.value)}
              />
              {errors.title ? <p className="text-sm text-destructive">{errors.title}</p> : null}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="prompt-model">Target model</Label>
                <Input
                  id="prompt-model"
                  placeholder="For example GPT-4o"
                  value={model}
                  aria-invalid={Boolean(errors.model)}
                  onChange={(event) => setModel(event.target.value)}
                />
                {errors.model ? <p className="text-sm text-destructive">{errors.model}</p> : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="prompt-tags">Tags</Label>
                <Input
                  id="prompt-tags"
                  placeholder="Separate tags with commas"
                  value={tags}
                  onChange={(event) => setTags(event.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="prompt-body">Prompt text</Label>
              <Textarea
                id="prompt-body"
                rows={10}
                value={body}
                aria-invalid={Boolean(errors.body)}
                onChange={(event) => setBody(event.target.value)}
              />
              {errors.body ? <p className="text-sm text-destructive">{errors.body}</p> : null}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Fill-in fields</CardTitle>
              <CardDescription>Each name in curly brackets becomes one box when the prompt is used.</CardDescription>
            </CardHeader>
            <CardContent>
              {fields.length === 0 ? (
                <p className="text-sm text-muted-foreground">This prompt has no fill-in fields.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {fields.map((name) => (
                    <Badge key={name} variant="secondary">
                      {name}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-4 pt-6">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <Label htmlFor="prompt-private">Private</Label>
                  <p className="text-sm text-muted-foreground">Only you can see a private prompt.</p>
                </div>
                <Switch id="prompt-private" checked={isPrivate} onCheckedChange={setIsPrivate} />
              </div>
              {submitError ? (
                <p role="alert" className="text-sm text-destructive">
                  {submitError}
                </p>
              ) : null}
              <Button type="submit" className="w-full" disabled={saving}>
                <Save className="size-4" />
                {saving ? "Saving..." : editing ? "Save changes" : "Save prompt"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </form>
    </PageContainer>
  );
}
