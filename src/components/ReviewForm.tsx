"use client";
import { useActionState } from "react";
import { addReview, type ReviewState } from "@/app/products/[id]/actions";

export function ReviewForm({ productId }: { productId: number }) {
  const [state, action, pending] = useActionState<ReviewState, FormData>(addReview.bind(null, productId), {});
  const v = state.values ?? {};
  return (
    <form className="review-form" action={action}>
      <h3>Write a review</h3>
      <fieldset className="row" key={v.rating}>
        <legend>Rating, 5 is best</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n}>
            <input type="radio" name="rating" value={n} defaultChecked={v.rating === String(n)} required /> {n}
          </label>
        ))}
      </fieldset>
      <label>Name <input name="name" maxLength={80} autoComplete="name" defaultValue={v.name} required /></label>
      <label>Review <textarea name="body" rows={4} maxLength={1000} defaultValue={v.body} required /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: "none" }} />
      <p role="alert">{state.error}</p>
      <p role="status">{state.success}</p>
      <button className="btn" disabled={pending}>{pending ? "Posting..." : "Post review"}</button>
    </form>
  );
}
