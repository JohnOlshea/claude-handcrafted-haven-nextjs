"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "./db";
import { imageError, removeImage, upload } from "./images";
import { getArtisanId } from "./session";

export type ProfileState = { error?: string; values?: Record<string, string> };

export async function updateProfile(_: ProfileState, form: FormData): Promise<ProfileState> {
  // The id comes only from the session, so artisans can edit only themselves
  const id = await getArtisanId();
  if (!id) redirect("/login");

  const values = Object.fromEntries(["name", "craft", "story"].map((k) => [k, String(form.get(k) ?? "").trim()]));
  const { name, craft, story } = values;
  const file = form.get("image");
  const image = file instanceof File && file.size ? file : null;

  if (!name || name.length > 80) return { error: "Enter a name of up to 80 characters.", values };
  if (!craft || craft.length > 80) return { error: "Enter a craft of up to 80 characters.", values };
  if (story.length > 3000) return { error: "Keep your story under 3000 characters.", values };
  const invalid = imageError(image);
  if (invalid) return { error: invalid, values };

  try {
    const [current] = await sql<{ image_url: string | null }[]>`select image_url from artisans where id = ${id}`;
    const url = image ? await upload("artisans", image) : current.image_url;
    await sql`update artisans set name = ${name}, craft = ${craft}, story = ${story}, image_url = ${url} where id = ${id}`;
    if (image) await removeImage(current.image_url);
  } catch (error) {
    console.error(error);
    return { error: "Could not save your profile. Please try again.", values };
  }
  revalidatePath("/", "layout"); // refreshes the header photo
  redirect(`/artisans/${id}`);
}
