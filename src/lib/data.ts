import { connection } from "next/server";
import { sql } from "./db";

export const CATEGORIES = ["pottery", "weaving", "woodwork", "jewellery"] as const;
export const PAGE_SIZE = 12;

export type Product = {
  id: number; artisan_id: number; artisan: string; title: string; description: string;
  category: string; price_cents: number; stock: number; image_url: string | null;
};
export type Artisan = { id: number; name: string; craft: string; story: string; image_url: string | null };
export type Review = { id: number; name: string; rating: number; body: string };

export const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

export type Filters = {
  q?: string; category?: string; min?: number; max?: number;
  sort?: string; page?: number; artisanId?: number; limit?: number;
};

export async function getProducts(f: Filters = {}) {
  await connection();
  const order =
    f.sort === "price-asc" ? sql`p.price_cents asc` :
    f.sort === "price-desc" ? sql`p.price_cents desc` : sql`p.created_at desc`;
  const rows = await sql<(Product & { total: number })[]>`
    select p.*, a.name as artisan, count(*) over()::int as total
    from products p join artisans a on a.id = p.artisan_id
    where true
      ${f.q ? sql`and p.title ilike ${"%" + f.q + "%"}` : sql``}
      ${f.category ? sql`and p.category = ${f.category}` : sql``}
      ${f.min ? sql`and p.price_cents >= ${Math.round(f.min * 100)}` : sql``}
      ${f.max ? sql`and p.price_cents <= ${Math.round(f.max * 100)}` : sql``}
      ${f.artisanId ? sql`and p.artisan_id = ${f.artisanId}` : sql``}
    order by ${order}, p.id
    limit ${f.limit ?? PAGE_SIZE} offset ${((f.page ?? 1) - 1) * PAGE_SIZE}`;
  return { products: rows, total: rows[0]?.total ?? 0 };
}

/** Route ids must be positive integers */
export const toId = (v: string) => (/^[1-9]\d{0,8}$/.test(v) ? Number(v) : 0);

export async function getProduct(id: number) {
  await connection();
  const [p] = await sql<Product[]>`
    select p.*, a.name as artisan from products p
    join artisans a on a.id = p.artisan_id where p.id = ${id}`;
  return p;
}

export async function getReviews(productId: number) {
  await connection();
  return sql<Review[]>`select id, name, rating, body from reviews
    where product_id = ${productId} order by created_at desc`;
}

export async function getArtisans() {
  await connection();
  return sql<Artisan[]>`select id, name, craft, story, image_url from artisans order by name`;
}

export async function getArtisan(id: number) {
  await connection();
  const [a] = await sql<Artisan[]>`select id, name, craft, story, image_url from artisans where id = ${id}`;
  return a;
}
