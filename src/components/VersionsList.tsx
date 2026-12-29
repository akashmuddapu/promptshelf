import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

import { ErrorState } from "@/components/states/ErrorState";
import { LoadingState } from "@/components/states/LoadingState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface VersionItem {
  id: number;
  title: string;
  model: string;
  body: string;
  tags: string;
  editorName: string;
  createdAt: string;
}

export function VersionsList({ promptId }: { promptId: string }) {
  const [open, setOpen] = useState(false);
  const [versions, setVersions] = useState<VersionItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setFailed(false);
    fetch(`/api/prompts/${promptId}/versions`)
      .then((res) => {
        if (!res.ok) throw new Error("failed");
        return res.json() as Promise<VersionItem[]>;
      })
      .then((list) => {
        if (active) setVersions(list);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [open, promptId, attempt]);

  const selected = versions?.find((version) => version.id === selectedId) ?? null;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
        <div className="space-y-1">
          <CardTitle>Versions</CardTitle>
          <CardDescription>Earlier versions of this prompt, newest first.</CardDescription>
        </div>
        <Button variant="outline" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          {open ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          {open ? "Hide versions" : "Show versions"}
        </Button>
      </CardHeader>
      {open ? (
        <CardContent className="space-y-4">
          {failed ? (
            <ErrorState message="The versions could not be loaded." onRetry={() => setAttempt((n) => n + 1)} />
          ) : versions === null ? (
            <LoadingState variant="list" count={2} />
          ) : versions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No earlier versions yet</p>
          ) : (
            <>
              <ul className="space-y-2">
                {versions.map((version) => (
                  <li key={version.id}>
                    <Button
                      variant="ghost"
                      className="h-auto w-full justify-between gap-4 px-3 py-2 text-left"
                      aria-pressed={version.id === selectedId}
                      onClick={() => setSelectedId(version.id)}
                    >
                      <span className="font-medium">{version.editorName}</span>
                      <span className="text-sm font-normal text-muted-foreground">
                        {new Date(version.createdAt).toLocaleString(undefined, {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </Button>
                  </li>
                ))}
              </ul>
              {selected ? (
                <div className="space-y-3 rounded-lg bg-muted/50 p-4">
                  <div className="space-y-1">
                    <p className="font-medium">{selected.title}</p>
                    <p className="text-sm text-muted-foreground">{selected.model}</p>
                  </div>
                  {selected.tags ? (
                    <div className="flex flex-wrap gap-1.5">
                      {selected.tags.split(",").map((name) => (
                        <Badge key={name} variant="secondary">
                          {name}
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                  <p data-testid="version-text" className="whitespace-pre-wrap text-sm leading-relaxed">
                    {selected.body}
                  </p>
                </div>
              ) : null}
            </>
          )}
        </CardContent>
      ) : null}
    </Card>
  );
}
