"use server";
import { del, put } from "@vercel/blob";
import { redirect } from "next/navigation";
import { CATEGORIES } from "./data";
import { sql } from "./db";
import { getArtisanId } from "./session";

export type ProductState = { error?: string; values?: Record<string, string> };

const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

async function requireArtisan() {
  const artisanId = await getArtisanId();
  if (!artisanId) redirect("/login");
  return artisanId;
}

function parse(form: FormData, imageRequired: boolean) {
  const values = Object.fromEntries(
    ["title", "description", "category", "price"].map((k) => [k, String(form.get(k) ?? "").trim()]),
  );
  const { title, description, category } = values;
  const cents = Math.round(Number(values.price) * 100);
  const file = form.get("image");
  const image = file instanceof File && file.size ? file : null;

  let error = "";
  if (!title || title.length > 100) error = "Enter a title of up to 100 characters.";
  else if (!description || description.length > 2000) error = "Enter a description of up to 2000 characters.";
  else if (!(CATEGORIES as readonly string[]).includes(category)) error = "Choose a category.";
  else if (!(cents > 0 && cents <= 100_000_000)) error = "Enter a price between 0.01 and 1,000,000.";
  else if (!image && imageRequired) error = "Choose an image.";
  else if (image && !IMAGE_TYPES[image.type]) error = "Use a JPG, PNG or WebP image.";
  else if (image && image.size > 3 * 1024 * 1024) error = "The image must be 3MB or smaller.";

  return { error, values, title, description, category, cents, image };
}

const upload = async (image: File) =>
  (await put(`products/${crypto.randomUUID()}.${IMAGE_TYPES[image.type]}`, image, { access: "public" })).url;

/** A failed cleanup leaves an unused file but must not fail the request */
async function removeImage(url: string | null) {
  if (url) await del(url).catch(console.error);
}

export async function addProduct(_: ProductState, form: FormData): Promise<ProductState> {
  const artisanId = await requireArtisan();
  const { error, values, title, description, category, cents, image } = parse(form, true);
  if (error) return { error, values };

  let id: number;
  try {
    const url = await upload(image!);
    const [row] = await sql<{ id: number }[]>`
      insert into products (artisan_id, title, description, category, price_cents, image_url)
      values (${artisanId}, ${title}, ${description}, ${category}, ${cents}, ${url}) returning id`;
    id = row.id;
  } catch (e) {
    console.error(e);
    return { error: "Could not save the product. Please try again.", values };
  }
  redirect(`/products/${id}`);
}

export async function updateProduct(id: number, _: ProductState, form: FormData): Promise<ProductState> {
  const artisanId = await requireArtisan();
  const { error, values, title, description, category, cents, image } = parse(form, false);
  if (error) return { error, values };

  const [current] = await sql<{ image_url: string | null }[]>`
    select image_url from products where id = ${id} and artisan_id = ${artisanId}`;
  if (!current) return { error: "Product not found.", values };

  try {
    const url = image ? await upload(image) : current.image_url;
    await sql`
      update products set title = ${title}, description = ${description}, category = ${category},
        price_cents = ${cents}, image_url = ${url}
      where id = ${id} and artisan_id = ${artisanId}`;
    if (image) await removeImage(current.image_url);
  } catch (e) {
    console.error(e);
    return { error: "Could not save the product. Please try again.", values };
  }
  redirect(`/products/${id}`);
}

export async function deleteProduct(id: number) {
  const artisanId = await requireArtisan();
  const [deleted] = await sql<{ image_url: string | null }[]>`
    delete from products where id = ${id} and artisan_id = ${artisanId} returning image_url`;
  if (deleted) await removeImage(deleted.image_url);
  redirect("/dashboard");
}
