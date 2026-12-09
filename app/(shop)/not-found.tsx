import Link from "next/link";

export default function NotFound() {
  return (
    <div className="text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-ink-soft">That page doesn&apos;t exist or is no longer available.</p>
      <Link href="/" className="btn btn-primary mt-4">Back to shop</Link>
    </div>
  );
}
