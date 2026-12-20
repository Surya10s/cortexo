"use client";
import { useEffect, useState } from "react";
import { CloseIcon, FilterIcon } from "./Icons";

/** Desktop: a sticky sidebar. Mobile: a slide-up drawer opened by a floating "Filters" pill (thumb-friendly). */
export default function FilterShell({ activeCount, children }: { activeCount: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", esc);
    return () => { document.body.style.overflow = ""; document.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog"
        className="fixed bottom-5 left-1/2 z-40 flex min-h-[48px] -translate-x-1/2 items-center gap-2 rounded-full bg-primary px-6 text-[15px] font-semibold text-on-primary shadow-lift lg:hidden">
        <FilterIcon className="h-5 w-5" />Filters{activeCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-sun px-1 text-xs font-bold text-ink">{activeCount}</span>}
      </button>
      <div className={open ? "fixed inset-0 z-[80] flex items-end lg:static lg:block" : "hidden lg:block"} role={open ? "dialog" : undefined} aria-modal={open || undefined} aria-label="Filters">
        <button type="button" tabIndex={-1} aria-label="Close filters" onClick={() => setOpen(false)} className="absolute inset-0 bg-ink/50 motion-safe:animate-[fade_.2s_ease-out] lg:hidden" />
        <aside className="relative max-h-[88vh] w-full overflow-y-auto rounded-t-4xl bg-canvas p-5 pb-8 motion-safe:animate-[sheet_.28s_cubic-bezier(.22,1,.36,1)] lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:animate-none lg:overflow-y-auto lg:rounded-none lg:bg-transparent lg:p-0 lg:pr-2">
          <div className="mb-3 flex items-center justify-between lg:hidden">
            <h2 className="font-heading text-xl font-extrabold">Filters</h2>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close filters" className="grid h-11 w-11 place-items-center rounded-full hover:bg-surface-alt"><CloseIcon className="h-6 w-6" /></button>
          </div>
          {children}
        </aside>
      </div>
    </>
  );
}
