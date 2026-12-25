import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ProductForm } from "@/components/ProductForm";
import { CATEGORIES, getProduct, toId } from "@/lib/data";
import { getArtisanId } from "@/lib/session";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const artisanId = await getArtisanId();
  if (!artisanId) redirect("/login");
  const p = await getProduct(toId((await params).id));
  if (!p || p.artisan_id !== artisanId) notFound();
  const { id, title, description, category, price_cents } = p;
  return (
    <section>
      <h1>Edit product</h1>
      <ProductForm categories={CATEGORIES} product={{ id, title, description, category, price_cents }} />
    </section>
  );
}
