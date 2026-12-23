"use server";
import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";

export async function addReview(productId: number, form: FormData) {
  const name = String(form.get("name") ?? "").trim().slice(0, 80);
  const body = String(form.get("body") ?? "").trim().slice(0, 1000);
  const rating = Number(form.get("rating"));
  if (!name || !body || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error("Invalid review");
  }
  await sql`insert into reviews (product_id, name, rating, body)
    values (${productId}, ${name}, ${rating}, ${body})`;
  revalidatePath(`/products/${productId}`);
}
