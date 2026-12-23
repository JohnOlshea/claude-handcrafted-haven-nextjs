import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const head = Bricolage_Grotesque({ subsets: ["latin"], variable: "--head" });
const body = Figtree({ subsets: ["latin"], variable: "--body" });

export const metadata: Metadata = {
  title: { default: "Handcrafted Haven", template: "%s | Handcrafted Haven" },
  description: "Buy handmade goods from independent artisans.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${head.variable} ${body.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="wrap site-header">
          <Link className="logo" href="/">Handcrafted Haven</Link>
          <nav aria-label="Main">
            <Link href="/products">Shop</Link>
            <Link href="/artisans">Artisans</Link>
          </nav>
        </header>
        <main id="main" className="wrap">{children}</main>
        <footer className="wrap site-footer"><p>Handcrafted Haven. Made by hand, sold by its makers.</p></footer>
      </body>
    </html>
  );
}
