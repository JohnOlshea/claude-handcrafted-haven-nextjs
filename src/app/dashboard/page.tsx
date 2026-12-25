import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logout } from "@/lib/auth-actions";
import { ProductGrid } from "@/components/Products";
import { getArtisan, getProducts } from "@/lib/data";
import { getArtisanId } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const id = await getArtisanId();
  const artisan = id ? await getArtisan(id) : undefined;
  if (!artisan) redirect("/login");
  const { products } = await getProducts({ artisanId: artisan.id });
  return (
    <section>
      <h1>Welcome, {artisan.name}</h1>
      <p><Link className="btn" href="/dashboard/products/new">Add product</Link></p>
      <h2>Your listings</h2>
      <ProductGrid products={products} />
      <form action={logout} style={{ marginTop: "2rem" }}><button className="btn light">Sign out</button></form>
    </section>
  );
}
