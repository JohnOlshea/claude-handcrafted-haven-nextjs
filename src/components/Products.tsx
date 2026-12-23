/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { money, type Product } from "@/lib/data";

export function Photo({ id, src, alt }: { id: number; src?: string | null; alt: string }) {
  return src
    ? <img className="ph" src={src} alt={alt} />
    : <div className={`ph t${(id % 4) + 1}`} role="img" aria-label={alt} />;
}

export function ProductGrid({ products }: { products: Product[] }) {
  if (!products.length) return <p>No products found. Try changing your filters.</p>;
  return (
    <ul className="grid">
      {products.map((p) => (
        <li className="card" key={p.id}>
          <Link href={`/products/${p.id}`}>
            <Photo id={p.id} src={p.image_url} alt={p.title} />
            <h3>{p.title}</h3>
          </Link>
          <p className="muted">{p.artisan}</p>
          <p className="price">{money(p.price_cents)}</p>
        </li>
      ))}
    </ul>
  );
}
