"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { sql } from "./db";
import { createSession, destroySession } from "./session";

export type AuthState = { error?: string };

const field = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

export async function register(_: AuthState, form: FormData): Promise<AuthState> {
  const name = field(form, "name");
  const craft = field(form, "craft");
  const email = field(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!name || !craft || !email.includes("@")) return { error: "Fill in every field with a valid email." };
  if (password.length < 8 || password.length > 72) return { error: "Use a password of 8 to 72 characters." };

  const hash = await bcrypt.hash(password, 12);
  const [artisan] = await sql<{ id: number }[]>`
    insert into artisans (name, craft, story, email, password_hash)
    values (${name}, ${craft}, '', ${email}, ${hash})
    on conflict (email) do nothing returning id`;
  if (!artisan) return { error: "That email is already registered. Sign in instead." };

  await createSession(artisan.id);
  redirect("/dashboard");
}

export async function login(_: AuthState, form: FormData): Promise<AuthState> {
  const email = field(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  const [artisan] = await sql<{ id: number; password_hash: string }[]>`
    select id, password_hash from artisans where email = ${email}`;
  if (!artisan || !(await bcrypt.compare(password, artisan.password_hash))) {
    return { error: "Email or password is incorrect." };
  }
  await createSession(artisan.id);
  redirect("/dashboard");
}

export async function logout() {
  await destroySession();
  redirect("/");
}
