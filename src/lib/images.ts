import "server-only";
import { del, put } from "@vercel/blob";

export const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export function imageError(image: File | null) {
  if (image && !IMAGE_TYPES[image.type]) return "Use a JPG, PNG or WebP image.";
  if (image && image.size > 3 * 1024 * 1024) return "The image must be 3MB or smaller.";
  return "";
}

export const upload = async (folder: string, image: File) =>
  (await put(`${folder}/${crypto.randomUUID()}.${IMAGE_TYPES[image.type]}`, image, { access: "public" })).url;

/** A failed cleanup leaves an unused file but must not fail the request */
export async function removeImage(url: string | null) {
  if (url) await del(url).catch(console.error);
}
