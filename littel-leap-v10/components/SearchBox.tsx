"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SearchIcon } from "./Icons";
import { formatINR } from "@/lib/constants";
import { optimizeImage } from "@/lib/image";

type Sug = {
  products: { slug: string; name: string; price: number; image: string; imageAlt: string | null }[];
  categories: { slug: string; name: string }[];
  skills: { slug: string; label: string; emoji: string }[];
  ages: { slug: string; label: string }[];
};
type Opt = { key: string; href: string; node: React.ReactNode };

export default function SearchBox({ autoFocus = false, onNavigate }: { autoFocus?: boolean; onNavigate?: () => void }) {
  const router = useRouter();
  const id = useId();
  const [q, setQ] = useState("");
  const [data, setData] = useState<Sug | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const seq = useRef(0);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) { setData(null); return; }
    const mine = ++seq.current;
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/search/suggest?q=${encodeURIComponent(term)}`);
        if (r.ok && mine === seq.current) { setData(await r.json()); setActive(-1); }
      } catch { /* offline: plain submit still works */ }
    }, 180);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, []);

  const opts: Opt[] = [];
  if (data) {
    data.ages.forEach((a) => opts.push({ key: `a-${a.slug}`, href: `/age/${a.slug}`, node: <><span className="text-muted">Age · </span><b className="font-medium">{a.label}</b></> }));
    data.skills.forEach((s) => opts.push({ key: `s-${s.slug}`, href: `/skills/${s.slug}`, node: <><span className="text-muted">Skill · </span><b className="font-medium">{s.label}</b></> }));
    data.categories.forEach((c) => opts.push({ key: `c-${c.slug}`, href: `/category/${c.slug}`, node: <><span className="text-muted">Category · </span>{c.name}</> }));
    data.products.forEach((p) => opts.push({
      key: `p-${p.slug}`, href: `/products/${p.slug}`,
      node: (
        <span className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={optimizeImage(p.image, 96)} alt="" width={40} height={40} loading="lazy" className="h-10 w-10 rounded-lg bg-surface-alt object-cover" />
          <span className="min-w-0 flex-1 truncate">{p.name}</span><span className="text-xs font-medium text-muted">{formatINR(p.price)}</span>
        </span>
      ),
    }));
  }
  const showPanel = open && q.trim().length >= 2 && data !== null;

  function go(href: string) { setOpen(false); onNavigate?.(); router.push(href); }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (active >= 0 && opts[active]) return go(opts[active].href);
    const t = q.trim();
    if (t) go(`/shop?q=${encodeURIComponent(t)}`);
  }
  function key(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(opts.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(-1, a - 1)); }
    else if (e.key === "Escape") { setOpen(false); }
  }

  return (
    <div ref={box} className="relative w-full">
      <form role="search" onSubmit={submit} className="relative">
        <label htmlFor={id} className="sr-only">Search toys, ages or skills</label>
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
        <input
          id={id} type="search" value={q} autoFocus={autoFocus} autoComplete="off" enterKeyHint="search" maxLength={60}
          placeholder="Search toys, ages or skills"
          role="combobox" aria-expanded={showPanel} aria-controls={`${id}-list`} aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${id}-o${active}` : undefined}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={key}
          className="h-12 w-full rounded-full border border-line-strong bg-surface pl-12 pr-5 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
        />
      </form>
      {showPanel && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-line bg-surface shadow-lift">
          {opts.length ? (
            <ul id={`${id}-list`} role="listbox" className="max-h-[70vh] overflow-y-auto p-1.5">
              {opts.map((o, i) => (
                <li key={o.key} id={`${id}-o${i}`} role="option" aria-selected={i === active}>
                  <Link href={o.href} onClick={() => { setOpen(false); onNavigate?.(); }} onMouseEnter={() => setActive(i)}
                    className={`block rounded-xl px-3 py-2.5 text-sm ${i === active ? "bg-primary-tint" : "hover:bg-surface-alt"}`}>{o.node}</Link>
                </li>
              ))}
              <li role="presentation" className="border-t border-line p-1.5 pt-2">
                <Link href={`/shop?q=${encodeURIComponent(q.trim())}`} onClick={() => { setOpen(false); onNavigate?.(); }} className="block rounded-xl px-3 py-2 text-sm font-medium text-ink hover:bg-primary-tint">See all results for “{q.trim()}”</Link>
              </li>
            </ul>
          ) : (
            <p id={`${id}-list`} className="px-4 py-5 text-sm text-muted">No matches for “{q.trim()}”. Try a skill such as “problem solving” or an age like “3 years”.</p>
          )}
        </div>
      )}
    </div>
  );
}
