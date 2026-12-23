import type { Metadata } from "next";
import Link from "next/link";
import { getArtisans } from "@/lib/data";

export const metadata: Metadata = { title: "Artisans" };

export default async function Artisans() {
  const artisans = await getArtisans();
  return (
    <>
      <h1>Artisans</h1>
      <ul className="reviews">
        {artisans.map((a) => (
          <li key={a.id}>
            <h2><Link href={`/artisans/${a.id}`}>{a.name}</Link></h2>
            <p className="muted">{a.craft}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
