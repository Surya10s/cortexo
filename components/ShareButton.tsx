"use client";
import { useState } from "react";
import { ShareIcon, WhatsAppIcon } from "./Icons";

/** Native share sheet where available (most phones); otherwise copy-link + WhatsApp. */
export default function ShareButton({ url, title, variant = "icon" }: { url: string; title: string; variant?: "icon" | "pill" }) {
  const [state, setState] = useState<"idle" | "copied" | "menu">("idle");
  const absolute = () => (url.startsWith("http") ? url : `${window.location.origin}${url}`);

  async function share(e: React.MouseEvent) {
    e.preventDefault(); e.stopPropagation();
    const link = absolute();
    if (typeof navigator.share === "function") {
      try { await navigator.share({ title, url: link }); } catch { /* cancelled */ }
      return;
    }
    setState((s) => (s === "menu" ? "idle" : "menu"));
  }
  async function copy(e: React.MouseEvent) {
    e.preventDefault(); e.stopPropagation();
    try { await navigator.clipboard.writeText(absolute()); setState("copied"); setTimeout(() => setState("idle"), 1800); } catch { setState("idle"); }
  }
  const cls = variant === "icon"
    ? "grid h-9 w-9 place-items-center rounded-full bg-white text-ink shadow-soft transition hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
    : "inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink-soft transition hover:border-primary hover:text-primary";
  return (
    <span className="relative inline-block">
      <button type="button" onClick={share} aria-label={`Share ${title}`} className={cls}>
        <ShareIcon className="h-[18px] w-[18px]" />{variant === "pill" && "Share"}
      </button>
      {state !== "idle" && (
        <span role="menu" className="absolute right-0 top-full z-30 mt-2 w-44 rounded-xl border border-line bg-surface p-1.5 text-sm shadow-lift">
          <button type="button" role="menuitem" onClick={copy} className="block w-full rounded-lg px-3 py-2 text-left hover:bg-surface-alt">{state === "copied" ? "Link copied ✓" : "Copy link"}</button>
          <a role="menuitem" target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}
            href={`https://wa.me/?text=${encodeURIComponent(`${title} ${typeof window !== "undefined" ? absolute() : url}`)}`}
            className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-surface-alt"><WhatsAppIcon className="h-4 w-4" />WhatsApp</a>
        </span>
      )}
    </span>
  );
}
