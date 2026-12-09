import Link from "next/link";

// Used for URLs that match nothing (e.g. /admin/typo). Storefront 404s use app/(shop)/not-found.tsx.
export default function RootNotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-stone-600">That page doesn&apos;t exist.</p>
      <Link href="/" className="mt-5 inline-block rounded-md bg-stone-900 px-5 py-2 text-white">Go home</Link>
    </div>
  );
}
