"use client";
import { useRef, useState } from "react";
import { optimizeImage } from "@/lib/image";
import { ACCEPT, uploadToCloudinary } from "./uploadClient";
import { btnSmall, inputCls } from "./styles";

// Several images: upload many at once, reorder, remove. Submits one URL per line under `name`.
export default function GalleryInput({ name, defaultValue = [], folder = "products", max = 8 }: { name: string; defaultValue?: string[]; folder?: string; max?: number }) {
  const [urls, setUrls] = useState<string[]>(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [urlDraft, setUrlDraft] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files: File[] = Array.from((e.target.files ?? []) as ArrayLike<File>).slice(0, max - urls.length);
    e.target.value = "";
    if (!files.length) return;
    setBusy(true); setError("");
    const added: string[] = [];
    const errs: string[] = [];
    for (const f of files) {
      try { added.push(await uploadToCloudinary(f, folder)); }
      catch (err) { errs.push(`${f.name}: ${err instanceof Error ? err.message : "failed"}`); }
    }
    setUrls((u) => [...u, ...added].slice(0, max));
    if (errs.length) setError(errs.join(" | "));
    setBusy(false);
  }

  const move = (i: number, d: number) =>
    setUrls((u) => { const n = [...u]; const j = i + d; if (j < 0 || j >= n.length) return n; [n[i], n[j]] = [n[j], n[i]]; return n; });

  function addUrl() {
    const v = urlDraft.trim();
    if (!v) return;
    if (!/^https:\/\//i.test(v) && !v.startsWith("/products/")) { setError("Use a full https:// image URL"); return; }
    setUrls((u) => (u.includes(v) || u.length >= max ? u : [...u, v]));
    setUrlDraft(""); setError("");
  }

  return (
    <div>
      <textarea name={name} value={urls.join("\n")} readOnly hidden />
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {urls.map((u, i) => (
          <li key={u + i} className="overflow-hidden rounded-lg border border-stone-200 bg-white">
            <div className="aspect-square bg-stone-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={optimizeImage(u, 300)} alt={`Gallery image ${i + 1}`} className="h-full w-full object-cover" />
            </div>
            <div className="flex justify-between gap-1 p-1.5">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move image ${i + 1} earlier`} className={`${btnSmall} disabled:opacity-40`}>&larr;</button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === urls.length - 1} aria-label={`Move image ${i + 1} later`} className={`${btnSmall} disabled:opacity-40`}>&rarr;</button>
              <button type="button" onClick={() => setUrls((x) => x.filter((_, k) => k !== i))} aria-label={`Remove image ${i + 1}`} className={`${btnSmall} text-red-600`}>&times;</button>
            </div>
          </li>
        ))}
        {urls.length < max && (
          <li>
            <button type="button" onClick={() => fileRef.current?.click()} disabled={busy}
              className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-stone-300 text-xs text-stone-500 transition hover:border-black hover:text-black disabled:opacity-50">
              <span className="text-xl leading-none">+</span>
              {busy ? "Uploading..." : "Add images"}
            </button>
          </li>
        )}
      </ul>
      <input ref={fileRef} type="file" accept={ACCEPT} multiple onChange={onFiles} className="sr-only" tabIndex={-1} aria-label="Choose gallery images" />

      <div className="mt-3 flex gap-2">
        <input value={urlDraft} onChange={(e) => setUrlDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addUrl(); } }}
          placeholder="...or paste an image URL" aria-label="Image URL to add" className={inputCls} />
        <button type="button" onClick={addUrl} className={btnSmall}>Add</button>
      </div>
      <p className="mt-2 text-xs text-stone-500">{urls.length} / {max} images. The first image here appears after the main image.</p>
      <p role="status" aria-live="polite" className="sr-only">{busy ? "Uploading" : ""}</p>
      {error && <p role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
