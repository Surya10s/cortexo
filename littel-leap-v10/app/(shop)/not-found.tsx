import Link from "next/link";
import SearchBox from "@/components/SearchBox";
import { AGE_GROUPS } from "@/lib/taxonomy";

export const metadata = { title: "Page not found", robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <div className="container-x max-w-2xl py-20 text-center">
      <p className="text-6xl" aria-hidden>🧩</p>
      <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-[-0.01em] sm:text-4xl">This piece is missing</h1>
      <p className="mt-2 text-ink-soft">That page doesn&apos;t exist or is no longer available. Try searching, or start from an age group below.</p>
      <div className="mx-auto mt-6 max-w-md"><SearchBox /></div>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {AGE_GROUPS.map((a) => <Link key={a.slug} href={`/age/${a.slug}`} className="chip">{a.label}</Link>)}
      </div>
      <Link href="/shop" className="btn btn-primary mt-8">Browse all toys</Link>
    </div>
  );
}
