import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Copy, Lock, Pencil, Star, Trash2 } from "lucide-react";

import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/states/EmptyState";
import { ErrorState } from "@/components/states/ErrorState";
import { LoadingState } from "@/components/states/LoadingState";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { VersionsList } from "@/components/VersionsList";
import { fillInFields, fillText } from "@/lib/template";

interface PromptData {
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

interface CommentData {
  id: number;
  body: string;
  authorName: string;
  createdAt: string;
}

type LoadState = "loading" | "ready" | "missing" | "failed";

const STARS = [1, 2, 3, 4, 5];

async function readJson<T>(res: Response): Promise<T> {
  return (await res.json()) as T;
}

export default function PromptDetail() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState<LoadState>("loading");
  const [prompt, setPrompt] = useState<PromptData | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [comments, setComments] = useState<CommentData[] | null>(null);
  const [commentsFailed, setCommentsFailed] = useState(false);
  const [draft, setDraft] = useState("");
  const [commentError, setCommentError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setState("loading");
    fetch(`/api/prompts/${id}`)
      .then(async (res) => {
        if (res.status === 404) return "missing" as const;
        if (!res.ok) return "failed" as const;
        return (await readJson<PromptData>(res)) as PromptData;
      })
      .then((result) => {
        if (!active) return;
        if (typeof result === "string") {
          setState(result === "missing" ? "missing" : "failed");
          return;
        }
        setPrompt(result);
        setState("ready");
      })
      .catch(() => {
        if (active) setState("failed");
      });
    return () => {
      active = false;
    };
  }, [id, attempt]);

  useEffect(() => {
    let active = true;
    setCommentsFailed(false);
    fetch(`/api/prompts/${id}/comments`)
      .then((res) => {
        if (!res.ok) throw new Error("failed");
        return readJson<CommentData[]>(res);
      })
      .then((list) => {
        if (active) setComments(list);
      })
      .catch(() => {
        if (active) setCommentsFailed(true);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const fields = useMemo(() => (prompt ? fillInFields(prompt.body) : []), [prompt]);
  const missing = fields.filter((name) => !values[name]?.trim());
  const finished = prompt ? fillText(prompt.body, values) : "";

  async function copyFinished() {
    await navigator.clipboard.writeText(finished);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  async function rate(stars: number) {
    setActionError(null);
    const res = await fetch(`/api/prompts/${id}/rating`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stars }),
    });
    if (!res.ok) {
      setActionError("Your rating could not be saved. Try again.");
      return;
    }
    const summary = await readJson<Pick<PromptData, "averageRating" | "ratingCount" | "myRating">>(res);
    setPrompt((current) => (current ? { ...current, ...summary } : current));
  }

  async function toggleRecommended() {
    if (!prompt) return;
    setActionError(null);
    const res = await fetch(`/api/prompts/${id}/recommended`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recommended: !prompt.recommended }),
    });
    if (!res.ok) {
      setActionError("The recommendation could not be changed. Try again.");
      return;
    }
    setPrompt((current) => (current ? { ...current, recommended: !current.recommended } : current));
  }

  async function deletePrompt() {
    setActionError(null);
    const res = await fetch(`/api/prompts/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setActionError("The prompt could not be deleted. Try again.");
      return;
    }
    navigate("/library");
  }

  async function postComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) {
      setCommentError("Write a comment first");
      return;
    }
    setCommentError(null);
    const res = await fetch(`/api/prompts/${id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: text }),
    });
    if (!res.ok) {
      const data = await readJson<{ error?: string }>(res).catch(() => ({ error: undefined }));
      setCommentError(data.error ?? "The comment could not be posted. Try again.");
      return;
    }
    const created = await readJson<CommentData>(res);
    setComments((current) => [created, ...(current ?? [])]);
    setDraft("");
  }

  if (state === "loading") {
    return (
      <PageContainer>
        <LoadingState variant="cards" count={2} />
      </PageContainer>
    );
  }

  if (state === "missing") {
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

  if (state === "failed" || !prompt) {
    return (
      <PageContainer>
        <ErrorState message="We could not load this prompt." onRetry={() => setAttempt((n) => n + 1)} />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Button variant="ghost" size="sm" className="-ml-3 w-fit" asChild>
        <Link to="/library">
          <ArrowLeft className="size-4" />
          Back to library
        </Link>
      </Button>

      <PageHeader
        title={prompt.title}
        description={`${prompt.model} · by ${prompt.author}`}
        actions={
          <div className="flex flex-wrap gap-2">
            {prompt.canEdit ? (
              <Button variant="outline" asChild>
                <Link to={`/prompts/${prompt.id}/edit`}>
                  <Pencil className="size-4" />
                  Edit
                </Link>
              </Button>
            ) : null}
            {prompt.canRecommend ? (
              <Button variant="outline" onClick={toggleRecommended}>
                <Star className="size-4" />
                {prompt.recommended ? "Remove recommendation" : "Mark as recommended"}
              </Button>
            ) : null}
            {prompt.canEdit ? (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" className="text-destructive">
                    <Trash2 className="size-4" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this prompt?</AlertDialogTitle>
                    <AlertDialogDescription>
                      The prompt, its versions, ratings and comments will be removed for everyone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={deletePrompt}>Delete prompt</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : null}
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {prompt.recommended ? <Badge>Recommended</Badge> : null}
        {prompt.private ? (
          <Badge variant="outline" className="gap-1">
            <Lock className="size-3" />
            Private
          </Badge>
        ) : null}
        {prompt.tags.map((name) => (
          <Badge key={name} variant="secondary">
            {name}
          </Badge>
        ))}
      </div>

      {actionError ? (
        <p role="alert" className="text-sm text-destructive">
          {actionError}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {fields.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Fill in the prompt</CardTitle>
                <CardDescription>Each box fills every place its name appears in the text.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                {fields.map((name) => (
                  <div key={name} className="space-y-2">
                    <Label htmlFor={`field-${name}`}>{name.replace(/_/g, " ")}</Label>
                    <Input
                      id={`field-${name}`}
                      value={values[name] ?? ""}
                      onChange={(event) => setValues((current) => ({ ...current, [name]: event.target.value }))}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
              <div className="space-y-1">
                <CardTitle>Finished text</CardTitle>
                <CardDescription>
                  {missing.length > 0
                    ? `Fill in ${missing.length} more ${missing.length === 1 ? "box" : "boxes"} to copy.`
                    : "Ready to copy."}
                </CardDescription>
              </div>
              <Button onClick={copyFinished} disabled={missing.length > 0}>
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </CardHeader>
            <CardContent>
              <p data-testid="finished-text" className="whitespace-pre-wrap rounded-lg bg-muted/50 p-4 text-sm leading-relaxed">
                {finished}
              </p>
            </CardContent>
          </Card>

          <VersionsList promptId={id} />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Rating</CardTitle>
              <CardDescription>
                {prompt.averageRating === null
                  ? "No ratings yet"
                  : `${prompt.averageRating.toFixed(1)} average from ${prompt.ratingCount} ${prompt.ratingCount === 1 ? "rating" : "ratings"}`}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex gap-1" role="group" aria-label="Your rating">
                {STARS.map((n) => (
                  <Button
                    key={n}
                    variant="ghost"
                    size="icon"
                    aria-label={`Rate ${n} ${n === 1 ? "star" : "stars"}`}
                    aria-pressed={prompt.myRating !== null && prompt.myRating >= n}
                    onClick={() => rate(n)}
                  >
                    <Star
                      className={`size-6 ${prompt.myRating !== null && prompt.myRating >= n ? "fill-primary text-primary" : "text-muted-foreground"}`}
                    />
                  </Button>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                {prompt.myRating === null ? "You have not rated this prompt." : `Your rating: ${prompt.myRating} of 5.`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Comments</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <form onSubmit={postComment} className="space-y-3">
                <Label htmlFor="comment">Add a comment</Label>
                <Textarea
                  id="comment"
                  rows={3}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                />
                {commentError ? (
                  <p role="alert" className="text-sm text-destructive">
                    {commentError}
                  </p>
                ) : null}
                <Button type="submit" variant="secondary">
                  Post comment
                </Button>
              </form>

              {commentsFailed ? (
                <p className="text-sm text-destructive">The comments could not be loaded.</p>
              ) : comments === null ? (
                <LoadingState variant="list" count={2} />
              ) : comments.length === 0 ? (
                <p className="text-sm text-muted-foreground">No comments yet.</p>
              ) : (
                <ul className="space-y-4">
                  {comments.map((comment) => (
                    <li key={comment.id} className="space-y-1 border-t pt-4 first:border-t-0 first:pt-0">
                      <p className="text-sm font-medium">
                        {comment.authorName}
                        <span className="ml-2 font-normal text-muted-foreground">
                          {new Date(comment.createdAt).toLocaleString(undefined, {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </span>
                      </p>
                      <p className="whitespace-pre-wrap text-sm">{comment.body}</p>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
