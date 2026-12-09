"use client";
import { useRef, useState } from "react";
import { optimizeImage } from "@/lib/image";
import { ACCEPT, uploadToCloudinary } from "./uploadClient";
import { btnGhost, btnSmall, inputCls } from "./styles";

// One image: upload to Cloudinary or paste a URL. Submits the URL under `name`.
export default function ImageInput({ name, defaultValue = "", folder = "products", required = false }: { name: string; defaultValue?: string; folder?: string; required?: boolean }) {
  const [value, setValue] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true); setError("");
    try { setValue(await uploadToCloudinary(file, folder)); }
    catch (err) { setError(err instanceof Error ? err.message : "Upload failed"); }
    setBusy(false);
  }

  return (
    <div className="flex gap-4">
      <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-stone-200 bg-stone-100 text-xs text-stone-400">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={optimizeImage(value, 300)} alt="Preview" className="h-full w-full object-cover" />
        ) : "No image"}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className={btnGhost}>
            {busy ? "Uploading..." : value ? "Replace image" : "Upload image"}
          </button>
          {value && !busy && <button type="button" onClick={() => setValue("")} className={btnSmall}>Remove</button>}
        </div>
        <input ref={fileRef} type="file" accept={ACCEPT} onChange={onFile} className="sr-only" tabIndex={-1} aria-label="Choose an image file" />
        <input name={name} value={value} onChange={(e) => setValue(e.target.value)} required={required} placeholder="...or paste an image URL" className={inputCls} />
        <p role="status" aria-live="polite" className="text-xs text-stone-500">{busy ? "Uploading, please wait..." : ""}</p>
        {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
      </div>
    </div>
  );
}
