import Link from "next/link";
import { ProductGrid } from "@/components/Products";
import { CATEGORIES, getProducts } from "@/lib/data";

export default async function Home() {
  const { products } = await getProducts();
  return (
    <>
      <section className="hero">
        <div>
          <h1>Things made slowly, by people you can meet</h1>
          <p>Shop handmade goods straight from independent artisans.</p>
          <p className="actions">
            <Link className="btn" href="/products">Browse the shop</Link>
            <Link className="btn light" href="/artisans">Meet the artisans</Link>
          </p>
        </div>
        <div className="ph t1" aria-hidden="true" />
      </section>
      <section aria-labelledby="craft">
        <h2 id="craft">Shop by craft</h2>
        <ul className="tiles">
          {CATEGORIES.map((c, i) => (
            <li key={c} className={`tile t${i + 1}`}>
              <h3 style={{ textTransform: "capitalize" }}>{c}</h3>
              <Link className="btn light" href={`/products?category=${c}`}>Shop {c}</Link>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="new">
        <h2 id="new">Newest pieces</h2>
        <ProductGrid products={products.slice(0, 4)} />
      </section>
    </>
  );
}
