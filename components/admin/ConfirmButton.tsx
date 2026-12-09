"use client";
import { useRef, useState } from "react";
import ConfirmDialog from "./ConfirmDialog";
import { Spinner, useActionForm } from "./form";

/**
 * Button that opens a confirmation dialog, then submits its surrounding <ActionForm>.
 * Replaces window.confirm(). Disabled (with a spinner) while the request is running, so a second
 * click cannot delete twice.
 */
export default function ConfirmButton({ message, title = "Are you sure?", confirmLabel = "Delete", className, children }: {
  message: string; title?: string; confirmLabel?: string; className?: string; children: React.ReactNode;
}) {
  const { pending, requestSubmit } = useActionForm();
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={btn} type="button" className={className} disabled={pending} aria-busy={pending} onClick={() => setOpen(true)}>
        {pending ? <><Spinner />{children}</> : children}
      </button>
      <ConfirmDialog
        open={open} title={title} message={message} confirmLabel={confirmLabel}
        onCancel={() => { setOpen(false); btn.current?.focus(); }}
        onConfirm={() => { setOpen(false); requestSubmit(); }}
      />
    </>
  );
}
