import type { Metadata } from "next";
import { WishlistGrid } from "@/components/SavedProducts";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = { title: "Your wishlist", robots: { index: false, follow: false } };

export default function WishlistPage() {
  return (
    <div className="container-x py-8 sm:py-10">
      <Breadcrumbs items={[{ name: "Wishlist", path: "/wishlist" }]} />
      <h1 className="mt-4 font-heading text-[2.1rem] font-extrabold tracking-[-0.015em] sm:text-5xl">Your wishlist</h1>
      <p className="mt-2 text-ink-soft">Toys you&apos;ve saved for later. They stay on this device.</p>
      <div className="mt-8"><WishlistGrid /></div>
    </div>
  );
}
