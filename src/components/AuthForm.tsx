"use client";
import { useActionState } from "react";
import { login, register, type AuthState } from "@/lib/auth-actions";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isNew = mode === "register";
  const [state, action, pending] = useActionState<AuthState, FormData>(isNew ? register : login, {});
  return (
    <form className="review-form" action={action}>
      {isNew && (
        <>
          <label>Name <input name="name" autoComplete="name" maxLength={80} required /></label>
          <label>Craft <input name="craft" maxLength={80} required /></label>
        </>
      )}
      <label>Email <input type="email" name="email" autoComplete="email" required /></label>
      <label>Password
        <input type="password" name="password" required minLength={isNew ? 8 : undefined} maxLength={72}
          autoComplete={isNew ? "new-password" : "current-password"} />
      </label>
      <p role="alert">{state.error}</p>
      <button className="btn" disabled={pending}>{isNew ? "Create account" : "Sign in"}</button>
    </form>
  );
}
