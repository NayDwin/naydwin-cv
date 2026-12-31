import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink, LogOut } from "lucide-react";
import { toast } from "sonner";

import { CvEditor } from "@/components/admin/cv-editor";
import { Button } from "@/components/ui/button";
import { useSignOut } from "@/hooks/use-sign-out";
import type { CvContent } from "@/lib/cv-content";
import { cvContentQueryOptions, isOwnerQueryOptions } from "@/lib/cv-query";
import { saveCvContent } from "@/lib/cv.functions";
import { removeUnusedPhotos } from "@/lib/photo-storage";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Edit CV — Admin" },
      { name: "description", content: "Edit the content of the portfolio and CV." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Edit CV — Admin" },
      { property: "og:description", content: "Edit the content of the portfolio and CV." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(cvContentQueryOptions()),
  component: AdminPage,
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
});

function Message({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-3xl border border-border bg-card p-8">
      <h2 className="font-display text-3xl">{title}</h2>
      <p className="mt-3 text-muted-foreground">{text}</p>
    </div>
  );
}

function AdminError({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <div className="mx-auto max-w-4xl px-6 py-24">
      <Message title="The editor didn't load" text="Please refresh the page to try again." />
    </div>
  );
}

function AdminNotFound() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-24">
      <Message title="Nothing to edit" text="The CV content could not be found." />
    </div>
  );
}

function AdminPage() {
  const { user } = Route.useRouteContext();
  const signOut = useSignOut();
  const owner = useQuery(isOwnerQueryOptions(user.id));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto grid max-w-4xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-6 py-3">
          <div className="min-w-0">
            <p className="font-mono text-[11px] tracking-[0.2em] text-primary uppercase">Admin</p>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button
              asChild
              variant="outline"
              className="h-9 rounded-full border-border bg-transparent px-4 hover:border-primary/60 hover:bg-primary/10 hover:text-primary"
            >
              <Link to="/" target="_blank" rel="noreferrer">
                <ExternalLink className="size-4" />
                Preview
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-9 rounded-full border-border bg-transparent px-4 hover:border-primary/60 hover:bg-primary/10 hover:text-primary"
              onClick={() => void signOut()}
            >
              <LogOut className="size-4" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-6 py-10 sm:py-14">
        <h1 className="font-display text-[clamp(2.5rem,6vw,4rem)] leading-none">
          Edit your <em className="text-gold-gradient">CV.</em>
        </h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Change any text below, then press Save. The public page and the downloadable CV both use
          what you save here.
        </p>
        <div className="mt-10">
          {owner.isPending && <p className="text-muted-foreground">Checking your access…</p>}
          {owner.isError && (
            <Message
              title="Access could not be checked"
              text="Please refresh the page to try again."
            />
          )}
          {owner.data === false && (
            <Message
              title="This account can't edit the CV"
              text="Only the site owner's account can make changes. Sign out and use the owner login."
            />
          )}
          {owner.data === true && <Editor />}
        </div>
      </main>
    </div>
  );
}

function Editor() {
  const { data: content } = useSuspenseQuery(cvContentQueryOptions());
  const queryClient = useQueryClient();
  const save = useServerFn(saveCvContent);
  const mutation = useMutation({
    mutationFn: (next: CvContent) => save({ data: next }),
    onSuccess: async (_result, saved) => {
      // Old photos are only tidied up; a failure here must not look like a failed save.
      await removeUnusedPhotos(saved.photoUrl).catch((error: unknown) => {
        console.error("Could not remove unused photos", error);
      });
      toast.success("Changes saved", {
        description: "The public page and the CV now show the new content.",
      });
      await queryClient.invalidateQueries({ queryKey: ["cv-content"] });
    },
    onError: (error) => {
      toast.error("Could not save", { description: error.message });
    },
  });
  return (
    <CvEditor initial={content} saving={mutation.isPending} onSave={(next) => mutation.mutate(next)} />
  );
}
