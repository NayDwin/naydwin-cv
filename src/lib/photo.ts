/** Where the profile photo is kept and how its address on the site is built. */
export const PHOTO_BUCKET = "cv-photos";
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

const PHOTO_PREFIX = "/api/photo/";
const PHOTO_FILE = /^portrait-\d{1,20}\.(jpg|png|webp)$/;
const EXTENSIONS = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);
const CONTENT_TYPES = new Map([...EXTENSIONS].map(([type, extension]) => [extension, type]));

export const PHOTO_ACCEPT = [...EXTENSIONS.keys()].join(",");

export function isPhotoFile(file: string): boolean {
  return PHOTO_FILE.test(file);
}

/** File extension for an image type the site accepts, or null for any other type. */
export function photoExtension(mimeType: string): string | null {
  return EXTENSIONS.get(mimeType) ?? null;
}

export function photoContentType(file: string): string {
  return CONTENT_TYPES.get(file.split(".").at(-1) ?? "") ?? "application/octet-stream";
}

export function photoUrlFor(file: string): string {
  return `${PHOTO_PREFIX}${file}`;
}

/** The stored file behind a photo address, or null when the address is not one of this site's photos. */
export function photoFileOf(url: string): string | null {
  if (!url.startsWith(PHOTO_PREFIX)) return null;
  const file = url.slice(PHOTO_PREFIX.length);
  return isPhotoFile(file) ? file : null;
}

/** A photo address is either empty (no photo) or a photo uploaded to this site. */
export function isPhotoUrl(value: string): boolean {
  return value === "" || photoFileOf(value) !== null;
}
