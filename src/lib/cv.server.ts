import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

import { applyContentCorrections, cvContentSchema, DEFAULT_CONTENT, type CvContent } from "./cv-content";

/** Reads the public CV content; any failure falls back to the built-in content. */
export async function readCvContent(): Promise<CvContent> {
  try {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) return DEFAULT_CONTENT;
    const client = createClient<Database>(url, key, {
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
      global: {
        // Publishable keys are opaque, not JWTs: send them as apikey only.
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
          headers.set("apikey", key);
          return fetch(input, { ...init, headers });
        },
      },
    });
    const { data, error } = await client
      .from("cv_content")
      .select("data")
      .eq("id", "main")
      .maybeSingle();
    if (error || !data) return DEFAULT_CONTENT;
    const parsed = cvContentSchema.safeParse(data.data);
    return parsed.success ? applyContentCorrections(parsed.data) : DEFAULT_CONTENT;
  } catch (error) {
    console.error("Could not read CV content", error);
    return DEFAULT_CONTENT;
  }
}
