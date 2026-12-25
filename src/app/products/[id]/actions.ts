"use server";
import { createHmac } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { sql } from "@/lib/db";

export type ReviewState = { error?: string; success?: string; values?: Record<string, string> };

const PER_HOUR = 5;

/** Only a keyed hash of the IP address is stored */
async function ipHash() {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  return createHmac("sha256", process.env.SESSION_SECRET!).update(ip).digest("hex");
}

export async function addReview(productId: number, _: ReviewState, form: FormData): Promise<ReviewState> {
  // Honeypot: people never see this field, simple bots fill it in
  if (form.get("website")) return { success: "Thanks for your review." };

  const values = Object.fromEntries(["name", "body", "rating"].map((k) => [k, String(form.get(k) ?? "").trim()]));
  const { name, body } = values;
  const rating = Number(values.rating);
  if (!name || name.length > 80 || !body || body.length > 1000 || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: "Add a rating, your name and a review.", values };
  }

  const hash = await ipHash();
  try {
    const error = await sql.begin(async (tx) => {
      // Stops parallel requests from slipping past the count
      await tx`select pg_advisory_xact_lock(hashtext(${hash}))`;
      const [recent] = await tx<{ hour: number; same: number }[]>`
        select count(*) filter (where created_at > now() - interval '1 hour')::int as hour,
          count(*) filter (where product_id = ${productId})::int as same
        from reviews where ip_hash = ${hash} and created_at > now() - interval '1 day'`;
      if (recent.same > 0) return "You have already reviewed this product today.";
      if (recent.hour >= PER_HOUR) return "Too many reviews. Please try again later.";
      await tx`insert into reviews (product_id, name, rating, body, ip_hash)
        values (${productId}, ${name}, ${rating}, ${body}, ${hash})`;
      return "";
    });
    if (error) return { error, values };
  } catch (e) {
    console.error(e);
    return { error: "Could not post your review. Please try again.", values };
  }
  revalidatePath(`/products/${productId}`);
  return { success: "Thanks for your review." };
}
