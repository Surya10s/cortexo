"use client";
import { useState } from "react";
import { inputCls } from "./styles";

/** Checkbox list with a filter box. Filtering only hides rows, so ticked products are always submitted. */
export default function ProductPicker({ products, selected }: { products: { id: string; name: string; active: boolean }[]; selected: string[] }) {
  const [q, setQ] = useState("");
  const chosen = new Set(selected);
  return (
    <div>
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter products…" className={inputCls} aria-label="Filter products" />
      <ul className="mt-2 max-h-72 divide-y overflow-y-auto rounded-lg border">
        {products.map((p) => (
          <li key={p.id} className={p.name.toLowerCase().includes(q.trim().toLowerCase()) ? "" : "hidden"}>
            <label className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm hover:bg-canvas">
              <input type="checkbox" name="productIds" value={p.id} defaultChecked={chosen.has(p.id)} />
              <span className="flex-1">{p.name}</span>{!p.active && <span className="text-xs text-muted">hidden</span>}
            </label>
          </li>
        ))}
        {products.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">Add products first.</li>}
      </ul>
    </div>
  );
}
