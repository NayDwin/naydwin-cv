import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { parseCvContent } from "./cv-content";
import { readCvContent } from "./cv.server";

export const getCvContent = createServerFn({ method: "GET" }).handler(() => readCvContent());

/** Saves the CV as the signed-in caller; the database only lets the owner's account write. */
export const saveCvContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => parseCvContent(input))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("cv_content")
      .update({ data, updated_at: new Date().toISOString() })
      .eq("id", "main")
      .select("id");
    if (error) {
      console.error("Could not save CV content", error);
      throw new Error("The changes could not be saved. Please try again.");
    }
    if (rows.length === 0) throw new Error("This account is not allowed to edit the CV.");
    return { saved: true };
  });
