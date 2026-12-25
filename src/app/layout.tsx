import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import Link from "next/link";
import { logout } from "@/lib/auth-actions";
import { getArtisan } from "@/lib/data";
import { getArtisanId } from "@/lib/session";
import "./globals.css";

const head = Bricolage_Grotesque({ subsets: ["latin"], variable: "--head" });
const body = Figtree({ subsets: ["latin"], variable: "--body" });

export const metadata: Metadata = {
  title: { default: "Handcrafted Haven", template: "%s | Handcrafted Haven" },
  description: "Buy handmade goods from independent artisans.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const id = await getArtisanId();
  const artisan = id ? await getArtisan(id) : undefined;
  return (
    <html lang="en" className={`${head.variable} ${body.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="wrap site-header">
          <Link className="logo" href="/">Handcrafted Haven</Link>
          <nav aria-label="Main">
            <Link href="/products">Shop</Link>
            <Link href="/artisans">Artisans</Link>
            {artisan ? (
              <>
                <Link href="/dashboard" className="account" aria-label={`Dashboard for ${artisan.name}`}>
                  {artisan.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="avatar" src={artisan.image_url} alt="" />
                  ) : (
                    <span className="avatar" aria-hidden="true">{artisan.name.charAt(0).toUpperCase()}</span>
                  )}
                </Link>
                <form action={logout}><button className="link-button">Sign out</button></form>
              </>
            ) : (
              <Link href="/login">Sign in</Link>
            )}
          </nav>
        </header>
        <main id="main" className="wrap">{children}</main>
        <footer className="wrap site-footer"><p>Handcrafted Haven. Made by hand, sold by its makers.</p></footer>
      </body>
    </html>
  );
}
