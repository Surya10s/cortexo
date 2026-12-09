"use client";
import { Suspense, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

// Thin bar at the top that shows as soon as an internal link is clicked and hides when the new page arrives
// (category changes, filters, pagination...), so the site never looks frozen while the server works.
function Bar() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [busy, setBusy] = useState(false);

  useEffect(() => { setBusy(false); }, [pathname, search]);

  useEffect(() => {
    if (!busy) return;
    const t = setTimeout(() => setBusy(false), 15000); // never leave the bar stuck
    return () => clearTimeout(t);
  }, [busy]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      let u: URL;
      try { u = new URL(a.href, window.location.href); } catch { return; }
      if (u.origin !== window.location.origin) return;
      if (u.pathname === window.location.pathname && u.search === window.location.search) return; // same page / #hash
      setBusy(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  if (!busy) return null;
  return (
    <div className="fixed inset-x-0 top-0 z-[70] h-1 overflow-hidden bg-primary/20" role="progressbar" aria-label="Loading page">
      <div className="nav-progress-bar h-full w-1/3 bg-primary" />
    </div>
  );
}

export default function NavProgress() {
  return <Suspense fallback={null}><Bar /></Suspense>;
}
