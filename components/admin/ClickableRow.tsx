"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";

/** Clicks on these keep their own behaviour (inline stock edits, toggles, delete buttons, links, dialogs). */
const INTERACTIVE = "a,button,input,select,textarea,label,form,summary,dialog,[role=dialog],[data-row-ignore]";

/**
 * A table row that opens `href` when clicked anywhere, not only on the name/id link.
 * - The row's own link stays in the first cell for keyboard and screen-reader users (and right-click > open in new tab).
 * - Ctrl/Cmd/middle click opens in a new tab; selecting text does not navigate.
 * - The row dims with a spinner cursor while the next page loads, so the click never looks ignored.
 */
export default function ClickableRow({ href, className = "", children }: { href: string; className?: string; children: React.ReactNode }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  const go = (e: React.MouseEvent<HTMLTableRowElement>, newTab: boolean) => {
    const t = e.target as HTMLElement;
    // Ignore clicks from portals (dialogs rendered elsewhere in the DOM) and from interactive children.
    if (!e.currentTarget.contains(t) || t.closest(INTERACTIVE)) return;
    if (window.getSelection()?.toString()) return;
    if (newTab) { window.open(href, "_blank", "noopener"); return; }
    start(() => router.push(href));
  };

  return (
    <tr
      className={`${className} cursor-pointer transition-colors hover:bg-canvas ${pending ? "cursor-progress opacity-60" : ""}`}
      aria-busy={pending || undefined}
      onMouseEnter={() => router.prefetch(href)}
      onClick={(e) => go(e, e.metaKey || e.ctrlKey)}
      onAuxClick={(e) => { if (e.button === 1) go(e, true); }}
    >
      {children}
    </tr>
  );
}
