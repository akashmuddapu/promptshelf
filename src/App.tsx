import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppShell } from "@/components/layout/AppShell";
import { BrandMark } from "@/components/BrandMark";
import { Button } from "@/components/ui/button";
import { AuthProvider, RequireSignIn, useAuth } from "@/lib/auth";
import { FileText, LogOut, Users } from "@/lib/icons";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import Library from "./pages/Library";
import NotFound from "./pages/NotFound";
import PromptDetail from "./pages/PromptDetail";
import PromptForm from "./pages/PromptForm";
import SetPassword from "./pages/SetPassword";
import SignIn from "./pages/SignIn";
import Team from "./pages/Team";

const queryClient = new QueryClient();

function SignedInFrame() {
  const { user, signOut } = useAuth();
  const nav = [
    { label: "Library", href: "/library", icon: FileText },
    ...(user?.role === "curator" ? [{ label: "Team", href: "/team", icon: Users }] : []),
  ];
  return (
    <AppShell
      appName="PromptShelf"
      logo={<BrandMark />}
      nav={nav}
      footer={
        <div className="space-y-3 px-2 pb-2 text-sm">
          <div className="min-w-0">
            <p className="truncate font-medium">{user?.name}</p>
            <p className="truncate text-muted-foreground">{user?.email}</p>
          </div>
          <Button variant="outline" size="sm" className="w-full" onClick={signOut}>
            <LogOut className="size-4" />
            Sign out
          </Button>
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<Navigate to="/library" replace />} />
        <Route path="/library" element={<Library />} />
        <Route path="/prompts/new" element={<PromptForm />} />
        <Route path="/prompts/:id" element={<PromptDetail />} />
        <Route path="/prompts/:id/edit" element={<PromptForm />} />
        <Route path="/team" element={<Team />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AppShell>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/signin" element={<SignIn />} />
            <Route path="/set-password/:token" element={<SetPassword />} />
            <Route
              path="/*"
              element={
                <RequireSignIn>
                  <SignedInFrame />
                </RequireSignIn>
              }
            />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
