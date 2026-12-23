import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Photo } from "@/components/Products";
import { getProduct, getReviews, money, toId } from "@/lib/data";
import { addReview } from "./actions";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct(toId((await params).id));
  return p ? { title: p.title, description: p.description } : {};
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct(toId((await params).id));
  if (!product) notFound();
  const reviews = await getReviews(product.id);
  const average = reviews.reduce((t, r) => t + r.rating, 0) / (reviews.length || 1);
  return (
    <>
      <p><Link href="/products">Back to shop</Link></p>
      <article className="split">
        <Photo id={product.id} src={product.image_url} alt={product.title} />
        <div>
          <h1>{product.title}</h1>
          <p>{reviews.length ? `${average.toFixed(1)} out of 5 (${reviews.length} reviews)` : "No reviews yet"}</p>
          <p className="price big">{money(product.price_cents)}</p>
          <p>{product.description}</p>
          <p>Made by <Link href={`/artisans/${product.artisan_id}`}>{product.artisan}</Link></p>
          <p className="muted">{product.stock > 0 ? "In stock" : "Sold out"}</p>
          {/* v2: <AddToCartButton productId={product.id} stock={product.stock} /> */}
        </div>
      </article>
      <section aria-labelledby="reviews">
        <h2 id="reviews">Reviews</h2>
        <ul className="reviews">
          {reviews.map((r) => (
            <li key={r.id}>
              <p><strong>{r.rating} out of 5</strong></p><p>{r.body}</p><p className="muted">{r.name}</p>
            </li>
          ))}
        </ul>
        <form className="review-form" action={addReview.bind(null, product.id)}>
          <h3>Write a review</h3>
          <fieldset className="row">
            <legend>Rating, 5 is best</legend>
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n}><input type="radio" name="rating" value={n} required /> {n}</label>
            ))}
          </fieldset>
          <label>Name <input name="name" maxLength={80} autoComplete="name" required /></label>
          <label>Review <textarea name="body" rows={4} maxLength={1000} required /></label>
          <button className="btn">Post review</button>
        </form>
      </section>
    </>
  );
}
