import Link from "next/link";

export default function NotFound() {
  return (
    <div className="text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-stone-600">That page doesn&apos;t exist or is no longer available.</p>
      <Link href="/" className="mt-4 inline-block rounded-md bg-stone-900 px-5 py-2 text-white">Back to shop</Link>
    </div>
  );
}
