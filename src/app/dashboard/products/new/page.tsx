import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProductForm } from "@/components/ProductForm";
import { CATEGORIES } from "@/lib/data";
import { getArtisanId } from "@/lib/session";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProduct() {
  if (!(await getArtisanId())) redirect("/login");
  return (
    <section>
      <h1>Add product</h1>
      <ProductForm categories={CATEGORIES} />
    </section>
  );
}
