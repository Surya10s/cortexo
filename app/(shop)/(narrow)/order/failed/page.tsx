import Link from "next/link";

export default async function FailedPage({ searchParams }: { searchParams: Promise<{ orderId?: string }> }) {
  const { orderId } = await searchParams;
  return (
    <div className="mx-auto max-w-lg text-center">
      <h1 className="font-heading text-3xl font-extrabold tracking-[-0.01em]">Payment failed</h1>
      <p className="mt-2 text-ink-soft" role="alert">
        Your payment didn&apos;t go through. If money was deducted from your account, it is normally
        refunded by your bank within 5-7 working days. If it isn&apos;t, contact us with the reference below.
      </p>
      {orderId && <p className="mt-2 text-sm text-muted">Reference: <span className="break-all">{orderId}</span></p>}
      <p className="mt-2 text-sm text-muted">Your cart is still saved.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/checkout" className="btn btn-primary">Retry payment</Link>
        <Link href="/cart" className="rounded-md border px-5 py-2 font-medium hover:bg-surface-alt">Back to cart</Link>
      </div>
    </div>
  );
}