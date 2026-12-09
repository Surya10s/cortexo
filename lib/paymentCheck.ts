// Pure decision: does a payment fetched from Razorpay's API really settle OUR order?
// The browser's signature only proves the payment id belongs to the order id; it says nothing
// about the amount, currency or capture state, so those are checked against server-side data.
export type FetchedPayment = {
  order_id?: string | null;
  currency?: string | null;
  amount?: number | string | null;
  status?: string | null;
};

export type PaymentCheck =
  | { ok: true; amount: number }
  | { ok: false; error: string; status: number };

export function checkPayment(p: FetchedPayment, expectedOrderId: string, expectedTotalPaise: number): PaymentCheck {
  if (p.order_id !== expectedOrderId) return { ok: false, error: "Payment does not belong to this order", status: 400 };
  const amount = typeof p.amount === "string" && p.amount.trim() !== "" ? Number(p.amount) : p.amount;
  if (p.currency !== "INR" || typeof amount !== "number" || !Number.isInteger(amount) || amount !== expectedTotalPaise) {
    return { ok: false, error: "Payment amount or currency does not match this order", status: 400 };
  }
  if (p.status !== "captured") return { ok: false, error: "Payment has not been captured yet", status: 409 };
  return { ok: true, amount };
}
