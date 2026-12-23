import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/Products";
import { getArtisan, getProducts, toId } from "@/lib/data";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getArtisan(toId((await params).id));
  return a ? { title: a.name, description: a.story.slice(0, 150) } : {};
}

export default async function ArtisanPage({ params }: Props) {
  const artisan = await getArtisan(toId((await params).id));
  if (!artisan) notFound();
  const { products } = await getProducts({ artisanId: artisan.id });
  return (
    <>
      <section>
        <h1>{artisan.name}</h1>
        <p className="muted">{artisan.craft}</p>
        <p>{artisan.story}</p>
      </section>
      <section aria-labelledby="collection">
        <h2 id="collection">Collection</h2>
        <ProductGrid products={products} />
      </section>
    </>
  );
}
