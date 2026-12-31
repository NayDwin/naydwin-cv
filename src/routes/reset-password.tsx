import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { AuthShell } from "@/components/admin/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose a new password — Naung" },
      { name: "description", content: "Choose a new password for the site owner's login." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Choose a new password — Naung" },
      { property: "og:description", content: "Choose a new password for the site owner's login." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPasswordPage,
});

type LinkState = "checking" | "ready" | "invalid";

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [state, setState] = useState<LinkState>("checking");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  // The reset link signs the owner in for recovery; without that there is nothing to update.
  useEffect(() => {
    let active = true;
    const fromRecoveryLink = window.location.hash.includes("type=recovery");
    void supabase.auth.getSession().then(({ data }) => {
      if (active) setState(data.session || fromRecoveryLink ? "ready" : "invalid");
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setProblem(null);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setProblem("The password could not be changed. Ask for a new reset link and try again.");
      return;
    }
    toast.success("Password changed");
    await navigate({ to: "/admin", replace: true });
  }

  return (
    <AuthShell title="Choose a new password" intro="Set a new password for the owner login.">
      {state === "checking" && <p className="text-sm text-muted-foreground">Checking the link…</p>}
      {state === "invalid" && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          This link is not valid or has expired.{" "}
          <Link to="/auth" className="text-primary hover:underline">
            Go to sign in
          </Link>{" "}
          and ask for a new one.
        </p>
      )}
      {state === "ready" && (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-12 rounded-xl bg-background"
            />
            <p className="text-xs text-muted-foreground">At least 8 characters.</p>
          </div>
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
            {busy ? "Please wait…" : "Save new password"}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
