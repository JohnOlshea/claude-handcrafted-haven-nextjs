import type { Metadata } from "next";
import Link from "next/link";
import { ProductGrid } from "@/components/Products";
import { CATEGORIES, getProducts, PAGE_SIZE, toId } from "@/lib/data";

export const metadata: Metadata = { title: "Shop" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Shop({ searchParams }: Props) {
  const raw = await searchParams;
  const s = (k: string) => (typeof raw[k] === "string" ? (raw[k] as string) : "");
  const page = toId(s("page")) || 1;
  const { products, total } = await getProducts({
    q: s("q"), category: s("category"), sort: s("sort"), page,
    min: Math.min(Number(s("min")) || 0, 1e6), max: Math.min(Number(s("max")) || 0, 1e6),
  });
  const link = (n: number) => {
    const p = new URLSearchParams({ q: s("q"), category: s("category"), sort: s("sort"), min: s("min"), max: s("max"), page: String(n) });
    return `/products?${p}`;
  };
  return (
    <>
      <h1>Shop</h1>
      <div className="shop">
        <form className="filters" action="/products" key={JSON.stringify(raw)}>
          <label>Search<input type="search" name="q" defaultValue={s("q")} /></label>
          <label>Craft
            <select name="category" defaultValue={s("category")}>
              <option value="">All crafts</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label>Minimum price<input type="number" name="min" min="0" defaultValue={s("min")} /></label>
          <label>Maximum price<input type="number" name="max" min="0" defaultValue={s("max")} /></label>
          <label>Sort by
            <select name="sort" defaultValue={s("sort")}>
              <option value="">Newest</option>
              <option value="price-asc">Price, low to high</option>
              <option value="price-desc">Price, high to low</option>
            </select>
          </label>
          <button className="btn">Apply filters</button> <Link href="/products">Clear</Link>
        </form>
        <section aria-label="Products">
          <ProductGrid products={products} />
          <p className="actions">
            {page > 1 && <Link href={link(page - 1)}>Previous page</Link>}
            {page * PAGE_SIZE < total && <Link href={link(page + 1)}>Next page</Link>}
          </p>
        </section>
      </div>
    </>
  );
}
