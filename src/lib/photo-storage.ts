import { supabase } from "@/integrations/supabase/client";

import { MAX_PHOTO_BYTES, PHOTO_BUCKET, photoExtension, photoFileOf, photoUrlFor } from "./photo";

/** Uploads a new profile photo and returns its address. Only the owner's account is allowed to. */
export async function uploadPhoto(file: File): Promise<string> {
  const extension = photoExtension(file.type);
  if (!extension) throw new Error("Please choose a JPG, PNG or WebP image.");
  if (file.size > MAX_PHOTO_BYTES) throw new Error("The image is larger than 5 MB.");
  const name = `portrait-${Date.now()}.${extension}`;
  const { error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(name, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) {
    console.error("Could not upload the photo", error);
    throw new Error("The photo could not be uploaded. Please try again.");
  }
  return photoUrlFor(name);
}

/** Deletes stored photos that the saved CV no longer uses. */
export async function removeUnusedPhotos(currentUrl: string): Promise<void> {
  const keep = photoFileOf(currentUrl);
  const bucket = supabase.storage.from(PHOTO_BUCKET);
  const { data, error } = await bucket.list("", { limit: 100 });
  if (error) throw error;
  const unused = data.map((item) => item.name).filter((name) => name !== keep);
  if (unused.length === 0) return;
  const removed = await bucket.remove(unused);
  if (removed.error) throw removed.error;
}
