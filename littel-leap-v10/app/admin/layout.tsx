import type { Metadata } from "next";
import ToastProvider from "@/components/admin/ToastProvider";
import NavProgress from "@/components/NavProgress";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface-alt text-ink">
      <NavProgress />
      <ToastProvider>{children}</ToastProvider>
    </div>
  );
}
