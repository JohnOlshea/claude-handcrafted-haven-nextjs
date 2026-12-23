"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <section><h1>Something went wrong</h1><button className="btn" onClick={reset}>Try again</button></section>;
}
