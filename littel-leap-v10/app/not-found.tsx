import Link from "next/link";

// Used for URLs that match nothing (e.g. /admin/typo). Storefront 404s use app/(shop)/not-found.tsx.
export default function RootNotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-ink-soft">That page doesn&apos;t exist.</p>
      <Link href="/" className="btn btn-primary mt-5">Go home</Link>
    </div>
  );
}
