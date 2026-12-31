import { createFileRoute } from "@tanstack/react-router";

import { isPhotoFile, PHOTO_BUCKET, photoContentType } from "@/lib/photo";

const notFound = () => new Response("Not found", { status: 404 });

/** Serves the profile photo to visitors. Read-only: uploads go through the owner's sign-in. */
export const Route = createFileRoute("/api/photo/$file")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const file = params.file;
        if (!isPhotoFile(file)) return notFound();
        const url = process.env["SUPABASE_URL"];
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
        if (!url || !key) return notFound();
        const stored = await fetch(
          `${url}/storage/v1/object/authenticated/${PHOTO_BUCKET}/${file}`,
          { headers: { apikey: key } },
        );
        if (!stored.ok) return notFound();
        return new Response(stored.body, {
          headers: {
            "Content-Type": photoContentType(file),
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
