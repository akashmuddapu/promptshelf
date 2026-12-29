import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/states/EmptyState";
import { ErrorState } from "@/components/states/ErrorState";
import { LoadingState } from "@/components/states/LoadingState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Lock, Plus, Search, Star } from "@/lib/icons";

interface PromptSummary {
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

const ALL_TAGS = "all";

export default function Library() {
  const [prompts, setPrompts] = useState<PromptSummary[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState(ALL_TAGS);

  useEffect(() => {
    let active = true;
    setFailed(false);
    fetch("/api/prompts")
      .then((res) => {
        if (!res.ok) throw new Error("failed");
        return res.json() as Promise<PromptSummary[]>;
      })
      .then((data) => {
        if (active) setPrompts(data);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const allTags = useMemo(
    () => [...new Set((prompts ?? []).flatMap((prompt) => prompt.tags))].sort(),
    [prompts],
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (prompts ?? []).filter(
      (prompt) =>
        prompt.title.toLowerCase().includes(needle) && (tag === ALL_TAGS || prompt.tags.includes(tag)),
    );
  }, [prompts, query, tag]);

  const newPromptButton = (
    <Button asChild>
      <Link to="/prompts/new">
        <Plus className="size-4" />
        New prompt
      </Link>
    </Button>
  );

  return (
    <PageContainer>
      <PageHeader
        title="Prompt library"
        description="The AI prompts your team has tested and saved."
        actions={newPromptButton}
      />
      {failed ? (
        <ErrorState message="We could not load the prompts." onRetry={() => setAttempt((n) => n + 1)} />
      ) : prompts === null ? (
        <LoadingState variant="cards" />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by title"
                aria-label="Search by title"
                className="pl-9"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <Select value={tag} onValueChange={setTag}>
              <SelectTrigger className="sm:w-56" aria-label="Filter by tag">
                <SelectValue placeholder="All tags" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_TAGS}>All tags</SelectItem>
                {allTags.map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {visible.length === 0 ? (
            <EmptyState
              icon={FileText}
              title={prompts.length === 0 ? "No prompts yet" : "No prompts match"}
              description={
                prompts.length === 0
                  ? "Prompts your team saves will appear here."
                  : "Try another search or tag, or save a new prompt."
              }
              action={newPromptButton}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((prompt) => (
                <Card key={prompt.id} data-testid="prompt-card">
                  <CardHeader className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {prompt.recommended ? <Badge>Recommended</Badge> : null}
                      {prompt.private ? (
                        <Badge variant="outline" className="gap-1">
                          <Lock className="size-3" />
                          Private
                        </Badge>
                      ) : null}
                    </div>
                    <CardTitle className="text-lg">
                      <Link to={`/prompts/${prompt.id}`} className="hover:underline">
                        {prompt.title}
                      </Link>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 text-sm">
                    <p className="text-muted-foreground">
                      {prompt.model} · by {prompt.author}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {prompt.tags.map((name) => (
                        <Badge key={name} variant="secondary">
                          {name}
                        </Badge>
                      ))}
                    </div>
                    <p className="flex items-center gap-1.5">
                      <Star className="size-4 fill-primary text-primary" />
                      {prompt.averageRating === null
                        ? "No ratings yet"
                        : `${prompt.averageRating.toFixed(1)} (${prompt.ratingCount})`}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </PageContainer>
  );
}
