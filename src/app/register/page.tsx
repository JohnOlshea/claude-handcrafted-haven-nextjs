import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Register" };

export default function Page() {
  return (
    <section>
      <h1>Create your artisan account</h1>
      <AuthForm mode="register" />
      <p>Already registered? <Link href="/login">Sign in</Link></p>
    </section>
  );
}
