"use client";
import { useWishlist } from "./WishlistProvider";
import { HeartIcon } from "./Icons";

export default function WishlistButton({ productId, name, variant = "icon" }: { productId: string; name: string; variant?: "icon" | "pill" }) {
  const w = useWishlist();
  const saved = w.ready && w.has(productId);
  const onClick = (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); w.toggle(productId); };
  if (variant === "pill") {
    return (
      <button type="button" onClick={onClick} aria-pressed={saved}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${saved ? "border-primary bg-accent text-primary" : "border-line-strong bg-surface text-ink-soft hover:border-primary hover:text-primary"} motion-safe:aria-pressed:[&>svg]:animate-[pop_.35s_ease-out]`}>
        <HeartIcon className="h-[18px] w-[18px]" filled={saved} />{saved ? "Saved" : "Save"}
      </button>
    );
  }
  return (
    <button type="button" onClick={onClick} aria-pressed={saved} aria-label={saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      className={`grid h-10 w-10 place-items-center rounded-full bg-surface/95 shadow-soft transition active:scale-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary motion-safe:aria-pressed:[&>svg]:animate-[pop_.35s_ease-out] ${saved ? "text-primary" : "text-ink hover:text-primary"}`}>
      <HeartIcon className="h-[18px] w-[18px]" filled={saved} />
    </button>
  );
}
