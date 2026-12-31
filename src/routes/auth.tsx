import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { AuthShell } from "@/components/admin/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Admin sign-in — Naung" },
      { name: "description", content: "Sign-in for the site owner." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Admin sign-in — Naung" },
      { property: "og:description", content: "Sign-in for the site owner." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

type Mode = "signin" | "create" | "forgot";

const COPY: Record<Mode, { title: string; intro: string; action: string }> = {
  signin: {
    title: "Sign in",
    intro: "Only the site owner can sign in to edit the CV.",
    action: "Sign in",
  },
  create: {
    title: "Create the owner login",
    intro:
      "Only the site owner's email address can create a login. A confirmation link is sent to that mailbox.",
    action: "Create login",
  },
  forgot: {
    title: "Reset your password",
    intro: "Enter the owner's email and we'll send a link to choose a new password.",
    action: "Send reset link",
  },
};

function signInProblem(message: string): string {
  return message.toLowerCase().includes("not confirmed")
    ? "Confirm your email first: open the link that was sent to your mailbox."
    : "The email or password is not right.";
}

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Already signed in (or arriving from the confirmation link): go straight to the editor.
  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (active && data.session) void navigate({ to: "/admin", replace: true });
    });
    return () => {
      active = false;
    };
  }, [navigate]);

  function switchMode(next: Mode) {
    setMode(next);
    setProblem(null);
    setNotice(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setProblem(null);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setProblem(signInProblem(error.message));
        else await navigate({ to: "/admin", replace: true });
      } else if (mode === "create") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (error) {
          setProblem(
            "This login could not be created. Only the site owner's email address can create one.",
          );
        } else if (data.session) {
          await navigate({ to: "/admin", replace: true });
        } else {
          setNotice(
            "Check your mailbox and open the confirmation link. After that you can sign in here.",
          );
        }
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) setProblem("The reset link could not be sent. Please try again in a minute.");
        else setNotice("If that is the owner's email, a reset link is on its way.");
      }
    } finally {
      setBusy(false);
    }
  }

  const copy = COPY[mode];

  return (
    <AuthShell title={copy.title} intro={copy.intro}>
      {notice ? (
        <div className="rounded-2xl border border-primary/40 bg-primary/10 p-5">
          <MailCheck className="size-5 text-primary" />
          <p className="mt-3 text-sm leading-relaxed">{notice}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="auth-email">Email</Label>
            <Input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-12 rounded-xl bg-background"
            />
          </div>
          {mode !== "forgot" && (
            <div className="space-y-2">
              <Label htmlFor="auth-password">Password</Label>
              <Input
                id="auth-password"
                type="password"
                required
                minLength={mode === "create" ? 8 : undefined}
                autoComplete={mode === "create" ? "new-password" : "current-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-12 rounded-xl bg-background"
              />
              {mode === "create" && (
                <p className="text-xs text-muted-foreground">At least 8 characters.</p>
              )}
            </div>
          )}
          {problem && (
            <p role="alert" className="text-sm text-destructive">
              {problem}
            </p>
          )}
          <Button
            type="submit"
            size="lg"
            disabled={busy}
            className="h-12 w-full rounded-full text-base shadow-gold"
          >
            {busy ? "Please wait…" : copy.action}
          </Button>
        </form>
      )}
      <div className="mt-7 flex flex-col gap-2 border-t border-border pt-5 text-sm text-muted-foreground">
        {mode !== "signin" && (
          <button
            type="button"
            className="text-left hover:text-primary"
            onClick={() => switchMode("signin")}
          >
            Back to sign in
          </button>
        )}
        {mode === "signin" && (
          <>
            <button
              type="button"
              className="text-left hover:text-primary"
              onClick={() => switchMode("forgot")}
            >
              Forgot your password?
            </button>
            <button
              type="button"
              className="text-left hover:text-primary"
              onClick={() => switchMode("create")}
            >
              First time? Create the owner login
            </button>
          </>
        )}
      </div>
    </AuthShell>
  );
}
