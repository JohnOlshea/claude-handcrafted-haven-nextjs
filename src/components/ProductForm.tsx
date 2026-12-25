"use client";
import { useActionState } from "react";
import { addProduct, type ProductState } from "@/lib/product-actions";

export function ProductForm({ categories }: { categories: readonly string[] }) {
  const [state, action, pending] = useActionState<ProductState, FormData>(addProduct, {});
  const v = state.values ?? {};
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
      <label>Image (JPG, PNG or WebP, up to 3MB)
        <input type="file" name="image" accept="image/jpeg,image/png,image/webp" required />
      </label>
      <p role="alert">{state.error}</p>
      <button className="btn" disabled={pending}>{pending ? "Saving..." : "Add product"}</button>
    </form>
  );
}
