import Link from "next/link";

export default function NotFound() {
  return <section><h1>Page not found</h1><p><Link href="/products">Browse the shop</Link></p></section>;
}
