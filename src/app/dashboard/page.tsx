import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logout } from "@/lib/auth-actions";
import { Photo } from "@/components/Products";
import { getArtisan, getProducts, money } from "@/lib/data";
import { deleteProduct } from "@/lib/product-actions";
import { getArtisanId } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const id = await getArtisanId();
  const artisan = id ? await getArtisan(id) : undefined;
  if (!artisan) redirect("/login");
  const { products } = await getProducts({ artisanId: artisan.id, limit: 500 });
  return (
    <section>
      <h1>Welcome, {artisan.name}</h1>
      <p><Link className="btn" href="/dashboard/products/new">Add product</Link> <Link className="btn light" href="/dashboard/profile">Edit profile</Link></p>
      <h2>Your listings</h2>
      {!products.length && <p>You have no listings yet.</p>}
      <ul className="grid">
        {products.map((p) => (
          <li className="card" key={p.id}>
            <Photo id={p.id} src={p.image_url} alt={p.title} />
            <h3>{p.title}</h3>
            <p className="price">{money(p.price_cents)}</p>
            <p className="actions">
              <Link href={`/products/${p.id}`} aria-label={`View ${p.title}`}>View</Link>
              <Link href={`/dashboard/products/${p.id}/edit`} aria-label={`Edit ${p.title}`}>Edit</Link>
            </p>
            <details>
              <summary>Delete</summary>
              <p>This also removes its reviews.</p>
              <form action={deleteProduct.bind(null, p.id)}>
                <button className="btn" aria-label={`Confirm deleting ${p.title}`}>Confirm delete</button>
              </form>
            </details>
          </li>
        ))}
      </ul>
      <form action={logout} style={{ marginTop: "2rem" }}><button className="btn light">Sign out</button></form>
    </section>
  );
}
