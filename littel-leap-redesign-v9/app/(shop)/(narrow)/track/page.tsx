import { trackOrder } from "./actions";

export const metadata = { title: "Track your order" };
const field = "input";

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <form action={trackOrder} className="mx-auto max-w-md space-y-4">
      <h1 className="font-heading text-[1.75rem] font-extrabold tracking-[-0.01em] sm:text-[2rem]">Track your order</h1>
      <p className="text-sm text-ink-soft">Enter the order number from your confirmation email and the mobile number (or email) you used at checkout.</p>
      <label className="block text-sm"><span className="mb-1 block font-medium">Order number</span>
        <input name="orderNumber" inputMode="numeric" required placeholder="e.g. 1001" className={field} /></label>
      <label className="block text-sm"><span className="mb-1 block font-medium">Mobile number or email</span>
        <input name="contact" required autoComplete="username" className={field} /></label>
      {error && <p role="alert" className="text-sm text-danger">{error === "rate" ? "Too many attempts. Try again in a few minutes." : "We couldn't find an order with those details."}</p>}
      <button className="btn btn-primary">Find order</button>
    </form>
  );
}
