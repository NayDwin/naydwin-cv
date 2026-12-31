import { Trash2, Upload } from "lucide-react";
import { useId, useState, type ChangeEvent } from "react";
import { toast } from "sonner";

import { ProfilePhoto } from "@/components/profile-photo";
import { Button } from "@/components/ui/button";
import { PHOTO_ACCEPT } from "@/lib/photo";
import { uploadPhoto } from "@/lib/photo-storage";

const OUTLINE =
  "h-10 rounded-full border-border bg-transparent px-5 hover:border-primary/60 hover:bg-primary/10 hover:text-primary";

/** Upload, replace or remove the profile photo. The change goes live with the next Save. */
export function PhotoField({
  name,
  value,
  onChange,
}: {
  name: string;
  value: string;
  onChange: (photoUrl: string) => void;
}) {
  const id = useId();
  const [uploading, setUploading] = useState(false);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      onChange(await uploadPhoto(file));
      toast.success("Photo uploaded", { description: "Press Save changes to publish it." });
    } catch (error) {
      toast.error("Could not upload the photo", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      input.value = "";
      setUploading(false);
    }
  }

  return (
    <div className="grid gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
      <ProfilePhoto name={name} photoUrl={value} className="w-32" />
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" className={OUTLINE}>
            <label htmlFor={id} className="cursor-pointer" aria-disabled={uploading}>
              <Upload className="size-4" />
              {uploading ? "Uploading…" : value ? "Replace photo" : "Upload photo"}
            </label>
          </Button>
          <input
            id={id}
            type="file"
            accept={PHOTO_ACCEPT}
            className="sr-only"
            disabled={uploading}
            onChange={(event) => void handleFile(event)}
          />
          {value && (
            <Button
              type="button"
              variant="outline"
              className={`${OUTLINE} hover:border-destructive hover:text-destructive`}
              disabled={uploading}
              onClick={() => onChange("")}
            >
              <Trash2 className="size-4" />
              Remove photo
            </Button>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          JPG, PNG or WebP, up to 5 MB. A square picture works best. Without a photo, the page
          shows the first letter of the name instead.
        </p>
      </div>
    </div>
  );
}
