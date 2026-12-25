import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/ProfileForm";
import { getArtisan } from "@/lib/data";
import { getArtisanId } from "@/lib/session";

export const metadata: Metadata = { title: "Edit profile" };

export default async function EditProfile() {
  const id = await getArtisanId();
  const artisan = id ? await getArtisan(id) : undefined;
  if (!artisan) redirect("/login");
  const { name, craft, story } = artisan;
  return (
    <section>
      <h1>Edit profile</h1>
      <ProfileForm artisan={{ name, craft, story }} />
    </section>
  );
}
