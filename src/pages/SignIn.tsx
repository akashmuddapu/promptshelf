import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

import { BrandMark } from "@/components/BrandMark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "@/lib/icons";
import { useAuth } from "@/lib/auth";
import { signInUser } from "@/lib/local-backend";

const QUICK_ACCOUNTS = [
  {
    name: "Maya Chen",
    role: "Curator",
    email: "maya.chen@acme.example",
    password: "Welcome-2025",
  },
  {
    name: "Jordan Lee",
    role: "Member",
    email: "jordan.lee@acme.example",
    password: "Welcome-2025",
  },
];

export default function SignIn() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/library" replace />;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const result = signInUser(email, password);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      setUser(result.user);
      navigate((location.state as { from?: string } | null)?.from ?? "/library", { replace: true });
    } catch {
      setError("Could not sign in. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex items-center justify-center gap-2 text-xl font-semibold">
          <BrandMark className="size-8" />
          <span>PromptShelf</span>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
            <CardDescription>Use the email and password your curator gave you.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {error ? (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              ) : null}
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
                Sign in
              </Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Available accounts</CardTitle>
            <CardDescription>Click an account to fill in the credentials.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {QUICK_ACCOUNTS.map((account) => (
              <Button
                key={account.email}
                type="button"
                variant="outline"
                className="h-auto w-full justify-between px-3 py-2 text-left"
                onClick={() => {
                  setEmail(account.email);
                  setPassword(account.password);
                  setError(null);
                }}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{account.email}</p>
                  <p className="text-xs text-muted-foreground">Password: {account.password}</p>
                </div>
                <Badge variant="secondary">{account.role}</Badge>
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
