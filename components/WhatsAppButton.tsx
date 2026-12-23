"use client";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { business, whatsappUrl } from "@/lib/business";
import { siteUrl } from "@/lib/seo";

/** "Chat with us" in the corner. Hidden while paying, and kept above the phone's buy bar on toy pages. */
export default function WhatsAppButton() {
  const pathname = usePathname();
  const home = pathname === "/"; // elsewhere only the icon, so it never covers a toy
  const toy = pathname.startsWith("/products/");
  const href = whatsappUrl(toy ? `Hi Little Leap, I have a question about this toy: ${siteUrl()}${pathname}` : "Hi Little Leap, I need help choosing a toy for my child.");
  if (!href || pathname.startsWith("/checkout") || pathname.startsWith("/cart")) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" title={`We answer from ${business.supportHours}`}
      aria-label="Need help choosing a toy for your child? Chat with us on WhatsApp"
      className={`fixed right-4 z-40 inline-flex min-h-[52px] min-w-[52px] items-center justify-center gap-2.5 rounded-full bg-success text-[15px] font-semibold text-white shadow-lift transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 md:bottom-6 md:right-6 ${home ? "md:px-5" : ""} ${toy ? "bottom-[6.25rem]" : "bottom-5"}`}>
      <MessageCircle className="h-6 w-6 shrink-0" aria-hidden="true" />
      {home && <span className="hidden md:inline">Need help choosing? Chat with us</span>}
    </a>
  );
}
