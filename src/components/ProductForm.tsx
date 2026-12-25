"use client";
import { useActionState } from "react";
import type { Product } from "@/lib/data";
import { addProduct, updateProduct, type ProductState } from "@/lib/product-actions";

type Props = {
  categories: readonly string[];
  product?: Pick<Product, "id" | "title" | "description" | "category" | "price_cents">;
};

export function ProductForm({ categories, product }: Props) {
  const [state, action, pending] = useActionState<ProductState, FormData>(
    product ? updateProduct.bind(null, product.id) : addProduct, {},
  );
  const v: Record<string, string | undefined> = state.values ?? {
    title: product?.title, description: product?.description, category: product?.category,
    price: product && (product.price_cents / 100).toFixed(2),
  };
  return (
    <form className="review-form" action={action}>
      <label>Title <input name="title" maxLength={100} defaultValue={v.title} required /></label>
      <label>Description <textarea name="description" rows={5} maxLength={2000} defaultValue={v.description} required /></label>
      <label>Category{" "}
        <select name="category" key={v.category} defaultValue={v.category ?? ""} required>
          <option value="" disabled>Choose one</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <label>Price (USD) <input type="number" name="price" min="0.01" step="0.01" defaultValue={v.price} required /></label>
      <label>{product ? "New image (optional)" : "Image"}: JPG, PNG or WebP, up to 3MB
        <input type="file" name="image" accept="image/jpeg,image/png,image/webp" required={!product} />
      </label>
      <p role="alert">{state.error}</p>
      <button className="btn" disabled={pending}>{pending ? "Saving..." : product ? "Save changes" : "Add product"}</button>
    </form>
  );
}
