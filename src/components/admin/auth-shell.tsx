import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

/** Centered card used by the sign-in and reset-password pages. */
export function AuthShell({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-background px-6 py-16 text-foreground">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[-10%] size-[36rem] rounded-full bg-primary/15 blur-[140px]"
      />
      <main className="relative w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          Back to the site
        </Link>
        <div className="mt-6 rounded-3xl border border-border bg-card p-7 shadow-gold sm:p-9">
          <p className="font-mono text-[11px] tracking-[0.2em] text-primary uppercase">Admin</p>
          <h1 className="mt-3 font-display text-4xl leading-tight">{title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{intro}</p>
          <div className="mt-7">{children}</div>
        </div>
      </main>
    </div>
  );
}
