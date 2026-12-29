/**
 * Sign-in state, kept on the server. The app asks the server who is signed in
 * when it starts, and the sign-in and set-password pages report back here.
 *
 *   // src/App.tsx: the whole app is wrapped once in AuthProvider
 *   <AuthProvider><App /></AuthProvider>
 *
 *   // anywhere: who is signed in (null when nobody is), and signing out
 *   const { user, signOut } = useAuth();
 *
 *   // a page that needs a user: sends anyone else to /signin
 *   <RequireSignIn><Library /></RequireSignIn>
 *
 * The server checks every request again. This only decides what the screens show.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { LoadingState } from "@/components/states/LoadingState";

export interface User {
  id: number;
  email: string;
  name: string;
  role: "curator" | "member";
}

interface AuthValue {
  user: User | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? (res.json() as Promise<User>) : null))
      .then((me) => setUser(me))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const signOut = useCallback(async () => {
    await fetch("/api/auth/sign-out", { method: "POST" });
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, setUser, signOut }), [user, loading, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}

/** Shows its content only to someone signed in; sends anyone else to /signin. */
export function RequireSignIn({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingState variant="cards" count={3} />;
  if (!user) {
    return <Navigate to="/signin" replace state={{ from: location.pathname }} />;
  }
  return <>{children}</>;
}
