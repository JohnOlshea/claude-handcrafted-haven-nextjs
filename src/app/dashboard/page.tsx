import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { logout } from "@/lib/auth-actions";
import { getArtisan } from "@/lib/data";
import { getArtisanId } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const id = await getArtisanId();
  const artisan = id ? await getArtisan(id) : undefined;
  if (!artisan) redirect("/login");
  return (
    <section>
      <h1>Welcome, {artisan.name}</h1>
      <p>Your listings will appear here.</p>
      <form action={logout}><button className="btn light">Sign out</button></form>
    </section>
  );
}
