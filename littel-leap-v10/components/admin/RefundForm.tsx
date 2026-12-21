"use client";
import { useState } from "react";
import ActionForm, { type ServerAction } from "./form";
import ConfirmButton from "./ConfirmButton";
import { rupeesToPaise } from "@/lib/refundLogic";
import { formatINR } from "@/lib/constants";
import { btnDanger, btnGhost, inputCls } from "./styles";

/** Refund any amount up to `refundable` (paise). The confirm dialog repeats the exact amount before money moves. */
export default function RefundForm({ action, orderId, refundable, total }: { action: ServerAction; orderId: string; refundable: number; total: number }) {
  const full = (refundable / 100).toFixed(2).replace(/\.00$/, "");
  const [amount, setAmount] = useState(full);
  const paise = rupeesToPaise(amount);
  const valid = paise !== null && paise >= 100 && paise <= refundable;
  const quick = [
    { label: "Full", value: refundable },
    ...(refundable === total && total >= 200 ? [{ label: "Half", value: Math.round(total / 2) }] : []),
  ];

  // Enter must not submit: money only moves through the confirm dialog.
  const noEnter = (e: React.KeyboardEvent) => { if (e.key === "Enter") e.preventDefault(); };

  return (
    <ActionForm action={action} className="space-y-3">
      <input type="hidden" name="id" value={orderId} />
      <div>
        <label htmlFor="refund-amount" className="mb-1 block text-sm font-medium">Amount to refund (₹)</label>
        <div className="flex gap-2">
          <input id="refund-amount" name="amount" inputMode="decimal" autoComplete="off" value={amount} onChange={(e) => setAmount(e.target.value)} onKeyDown={noEnter}
            aria-invalid={!valid} aria-describedby="refund-help" className={inputCls} />
          {quick.map((q) => (
            <button key={q.label} type="button" className={`${btnGhost} shrink-0 px-3 text-xs`} onClick={() => setAmount((q.value / 100).toFixed(2).replace(/\.00$/, ""))}>{q.label}</button>
          ))}
        </div>
        <p id="refund-help" className={`mt-1 text-xs ${valid || !amount ? "text-muted" : "text-danger"}`}>
          {valid || !amount ? `Up to ${formatINR(refundable)}. Partial refunds are fine, e.g. for one damaged item or shipping.` : paise !== null && paise > refundable ? `Maximum is ${formatINR(refundable)}.` : "Enter an amount like 250 or 250.50 (at least ₹1)."}
        </p>
      </div>
      <div>
        <label htmlFor="refund-reason" className="mb-1 block text-sm font-medium">Reason <span className="font-normal text-muted">(optional, saved with the refund)</span></label>
        <input id="refund-reason" name="reason" maxLength={250} placeholder="e.g. Item arrived damaged" onKeyDown={noEnter} className={inputCls} />
      </div>
      <ConfirmButton
        title="Send this refund?"
        confirmLabel={valid ? `Refund ${formatINR(paise!)}` : "Refund"}
        message={valid ? `${formatINR(paise!)} will be sent back to the customer's original payment method through Razorpay. This cannot be undone.` : "Check the amount first."}
        className={`${btnDanger} w-full ${valid ? "" : "pointer-events-none opacity-50"}`}
      >
        {valid ? `Refund ${formatINR(paise!)}` : "Refund"}
      </ConfirmButton>
    </ActionForm>
  );
}
