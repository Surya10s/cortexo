import { CartProvider } from "@/components/CartProvider";
import { WishlistProvider } from "@/components/WishlistProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AnnouncementBar from "@/components/AnnouncementBar";
import NavProgress from "@/components/NavProgress";
import { Suspense } from "react";
import JsonLd from "@/components/JsonLd";
import Analytics from "@/components/Analytics";
import { organizationLd, websiteLd } from "@/lib/seo";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <WishlistProvider>
        <NavProgress />
        <Suspense fallback={null}><Analytics /></Suspense>
        <JsonLd data={[organizationLd(), websiteLd()]} />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
        <div className="flex min-h-screen flex-col">
          <AnnouncementBar />
          <Navbar />
          <main id="main" className="w-full flex-1">{children}</main>
          <Footer />
        </div>
      </WishlistProvider>
    </CartProvider>
  );
}
