import { useState, type FormEvent } from "react";

import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { ErrorState } from "@/components/states/ErrorState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, Copy, Loader2, Lock, UserPlus } from "@/lib/icons";
import { useAuth } from "@/lib/auth";

interface Invitation {
  email: string;
  name: string;
  link: string;
}

export default function Team() {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [copied, setCopied] = useState(false);

  if (user?.role !== "curator") {
    return (
      <PageContainer>
        <ErrorState title="Not allowed" message="Only curators can invite people." />
      </PageContainer>
    );
  }

  const fullLink = invitation ? `${window.location.origin}${invitation.link}` : "";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setCopied(false);
    try {
      const res = await fetch("/api/auth/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not create the account. Try again.");
        return;
      }
      setInvitation(data);
      setName("");
      setEmail("");
    } catch {
      setError("Could not create the account. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function copyLink() {
    await navigator.clipboard.writeText(fullLink);
    setCopied(true);
  }

  return (
    <PageContainer>
      <PageHeader
        title="Team"
        description="Create an account for someone on your team. They set their own password from the link you share."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Invite someone</CardTitle>
            <CardDescription>The account is created now, with no password yet.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="invite-name">Name</Label>
                <Input id="invite-name" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="invite-email">Email</Label>
                <Input
                  id="invite-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              {error ? (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              ) : null}
              <Button type="submit" disabled={submitting}>
                {submitting ? <Loader2 className="size-4 animate-spin" /> : <UserPlus className="size-4" />}
                Create account
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>One-time set-password link</CardTitle>
            <CardDescription>Send this link to the person. It works once, to set their password.</CardDescription>
          </CardHeader>
          <CardContent>
            {invitation ? (
              <div className="space-y-4">
                <p className="text-sm">
                  Account created for <span className="font-medium">{invitation.name}</span> ({invitation.email}).
                </p>
                <div className="flex gap-2">
                  <Input readOnly value={fullLink} aria-label="Set-password link" />
                  <Button variant="outline" onClick={copyLink}>
                    {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-muted-foreground">
                <Lock className="size-6" />
                <p>Invite someone to see their set-password link here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
