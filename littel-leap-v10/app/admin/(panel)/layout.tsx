import Link from "next/link";
import { logout } from "../actions";
import AdminNav from "@/components/admin/AdminNav";

const row = "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left font-medium text-white/70 transition hover:bg-white/10 hover:text-white";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AdminNav
        footer={
          <>
            <Link href="/" target="_blank" rel="noopener" className={row}>View store <span aria-hidden="true">&#8599;</span></Link>
            <form action={logout}><button className={row}>Log out</button></form>
          </>
        }
      />
      <main className="lg:pl-60">
        <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </>
  );
}
