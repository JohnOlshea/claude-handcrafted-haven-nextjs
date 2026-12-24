import "server-only";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";

function key() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters");
  return new TextEncoder().encode(secret);
}

export async function createSession(artisanId: number) {
  const token = await new SignJWT({ artisanId })
    .setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(key());
  (await cookies()).set("session", token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getArtisanId() {
  const token = (await cookies()).get("session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    return payload.artisanId as number;
  } catch {
    return null;
  }
}

export async function destroySession() {
  (await cookies()).delete("session");
}
