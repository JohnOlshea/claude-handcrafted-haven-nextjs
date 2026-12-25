"use server";
import { put } from "@vercel/blob";
import { redirect } from "next/navigation";
import { CATEGORIES } from "./data";
import { sql } from "./db";
import { getArtisanId } from "./session";

export type ProductState = { error?: string; values?: Record<string, string> };

const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function addProduct(_: ProductState, form: FormData): Promise<ProductState> {
  const artisanId = await getArtisanId();
  if (!artisanId) redirect("/login");

  const values = Object.fromEntries(
    ["title", "description", "category", "price"].map((k) => [k, String(form.get(k) ?? "").trim()]),
  );
  const fail = (error: string) => ({ error, values });
  const { title, description, category } = values;
  const cents = Math.round(Number(values.price) * 100);
  const image = form.get("image");

  if (!title || title.length > 100) return fail("Enter a title of up to 100 characters.");
  if (!description || description.length > 2000) return fail("Enter a description of up to 2000 characters.");
  if (!(CATEGORIES as readonly string[]).includes(category)) return fail("Choose a category.");
  if (!(cents > 0 && cents <= 100_000_000)) return fail("Enter a price between 0.01 and 1,000,000.");
  if (!(image instanceof File) || !image.size) return fail("Choose an image.");
  if (!IMAGE_TYPES[image.type]) return fail("Use a JPG, PNG or WebP image.");
  if (image.size > 3 * 1024 * 1024) return fail("The image must be 3MB or smaller.");

  let id: number;
  try {
    const blob = await put(`products/${crypto.randomUUID()}.${IMAGE_TYPES[image.type]}`, image, { access: "public" });
    const [row] = await sql<{ id: number }[]>`
      insert into products (artisan_id, title, description, category, price_cents, image_url)
      values (${artisanId}, ${title}, ${description}, ${category}, ${cents}, ${blob.url}) returning id`;
    id = row.id;
  } catch (error) {
    console.error(error);
    return fail("Could not save the product. Please try again.");
  }
  redirect(`/products/${id}`);
}
