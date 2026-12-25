"use client";
import { useActionState } from "react";
import type { Artisan } from "@/lib/data";
import { updateProfile, type ProfileState } from "@/lib/profile-actions";

export function ProfileForm({ artisan }: { artisan: Pick<Artisan, "name" | "craft" | "story"> }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(updateProfile, {});
  const v: Record<string, string> = state.values ?? artisan;
  return (
    <form className="review-form" action={action}>
      <label>Name <input name="name" maxLength={80} defaultValue={v.name} autoComplete="name" required /></label>
      <label>Craft <input name="craft" maxLength={80} defaultValue={v.craft} required /></label>
      <label>Your story <textarea name="story" rows={8} maxLength={3000} defaultValue={v.story} /></label>
      <label>New photo (optional): JPG, PNG or WebP, up to 3MB
        <input type="file" name="image" accept="image/jpeg,image/png,image/webp" />
      </label>
      <p role="alert">{state.error}</p>
      <button className="btn" disabled={pending}>{pending ? "Saving..." : "Save profile"}</button>
    </form>
  );
}
