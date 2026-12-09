import type { Metadata } from "next";
import ToastProvider from "@/components/admin/ToastProvider";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-stone-100 text-stone-900">
      <ToastProvider>{children}</ToastProvider>
    </div>
  );
}
