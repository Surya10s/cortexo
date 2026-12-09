import Link from "next/link";

export default async function FailedPage({ searchParams }: { searchParams: Promise<{ orderId?: string }> }) {
  const { orderId } = await searchParams;
  return (
    <div className="mx-auto max-w-lg text-center">
      <h1 className="text-2xl font-semibold">Payment failed</h1>
      <p className="mt-2 text-stone-600" role="alert">
        Your payment didn&apos;t go through. If money was deducted from your account, it is normally
        refunded by your bank within 5-7 working days. If it isn&apos;t, contact us with the reference below.
      </p>
      {orderId && <p className="mt-2 text-sm text-stone-500">Reference: <span className="break-all">{orderId}</span></p>}
      <p className="mt-2 text-sm text-stone-500">Your cart is still saved.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/checkout" className="rounded-md bg-stone-900 px-5 py-2 font-medium text-white hover:bg-stone-700">Retry payment</Link>
        <Link href="/cart" className="rounded-md border px-5 py-2 font-medium hover:bg-stone-100">Back to cart</Link>
      </div>
    </div>
  );
}