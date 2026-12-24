import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Sign in" };

export default function Page() {
  return (
    <section>
      <h1>Sign in</h1>
      <AuthForm mode="login" />
      <p>New artisan? <Link href="/register">Create an account</Link></p>
    </section>
  );
}
