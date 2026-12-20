"use client";
import { useSearchParams } from "next/navigation";

/** Shown after a review is posted (?reviewed=1). Client-side so the product page itself can stay cached. */
export default function ReviewedBanner() {
  if (!useSearchParams().get("reviewed")) return null;
  return <p role="status" className="mt-5 rounded-xl bg-success-soft p-4 text-sm text-success">Thank you! Your review has been posted.</p>;
}
