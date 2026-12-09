"use client";
import { useEffect, useId, useRef } from "react";
import { btnDanger, btnGhost, btnPrimary } from "./styles";

type Props = {
  open: boolean; title?: string; message: string; confirmLabel?: string; cancelLabel?: string;
  tone?: "danger" | "primary"; busy?: boolean; onConfirm: () => void; onCancel: () => void;
};

/** Accessible modal built on the native <dialog>: focus trap, Escape to close and aria-modal come from the browser. */
export default function ConfirmDialog({ open, title = "Are you sure?", message, confirmLabel = "Delete", cancelLabel = "Cancel", tone = "danger", busy = false, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-t`}
      aria-describedby={`${id}-d`}
      onCancel={(e) => { e.preventDefault(); if (!busy) onCancel(); }}
      onClick={(e) => { if (e.target === e.currentTarget && !busy) onCancel(); }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-stone-200 bg-white p-0 text-stone-900 shadow-2xl backdrop:bg-black/50"
    >
      <div className="p-6">
        <h2 id={`${id}-t`} className="text-lg font-semibold">{title}</h2>
        <p id={`${id}-d`} className="mt-2 text-sm text-stone-600">{message}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" autoFocus onClick={onCancel} disabled={busy} className={btnGhost}>{cancelLabel}</button>
          <button type="button" onClick={onConfirm} disabled={busy} className={tone === "danger" ? `${btnDanger} !bg-red-600 !text-white hover:!bg-red-700` : btnPrimary}>{confirmLabel}</button>
        </div>
      </div>
    </dialog>
  );
}
