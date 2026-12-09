"use client";
import { Children, cloneElement, createContext, isValidElement, startTransition, useActionState, useContext, useEffect, useId, useMemo, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { fail, type ActionState } from "@/lib/actionResult";
import { isFrameworkSignal } from "@/lib/errors";
import { useToast } from "./ToastProvider";

type Ctx = { pending: boolean; errors: Record<string, string>; requestSubmit: () => void };
const FormCtx = createContext<Ctx>({ pending: false, errors: {}, requestSubmit: () => {} });
export const useActionForm = () => useContext(FormCtx);

export type ServerAction = (prev: ActionState, formData: FormData) => Promise<NonNullable<ActionState>>;

export function Spinner({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={`${className} animate-spin`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * <form> for admin server actions. It
 *  - shows the result as a toast (success OR error) - never alert();
 *  - disables every control while the request runs and ignores repeat submits;
 *  - keeps what the user typed when the server rejects it (field errors appear under the inputs);
 *  - turns network failures into a toast instead of crashing the page.
 */
export default function ActionForm({ action, className, children }: { action: ServerAction; className?: string; children: React.ReactNode }) {
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const locked = useRef(false);

  const wrapped = useMemo(
    () => async (prev: ActionState, fd: FormData): Promise<NonNullable<ActionState>> => {
      let r: NonNullable<ActionState>;
      try {
        r = await action(prev, fd);
      } catch (e) {
        if (isFrameworkSignal(e)) throw e; // redirects are handled by Next
        r = fail("Could not reach the server. Check your connection and try again.");
      }
      // Toast here, not in an effect: the form may unmount (row deleted) in the same render as the result.
      (r.ok ? toast.success : toast.error)(r.message);
      return r;
    },
    [action, toast]
  );

  const [state, dispatch, pending] = useActionState(wrapped, null);
  useEffect(() => { if (!pending) locked.current = false; }, [pending]);

  // Move focus to the first invalid field so keyboard and screen-reader users land on the problem.
  useEffect(() => {
    if (state && !state.ok && state.fieldErrors) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  const ctx = useMemo<Ctx>(() => ({
    pending,
    errors: state && !state.ok ? state.fieldErrors ?? {} : {},
    requestSubmit: () => formRef.current?.requestSubmit(),
  }), [pending, state]);

  return (
    <FormCtx.Provider value={ctx}>
      <form
        ref={formRef}
        className={className}
        noValidate={false}
        onSubmit={(e) => {
          e.preventDefault(); // calling dispatch ourselves (not via action=) stops React from resetting the inputs
          if (locked.current || pending) return;
          locked.current = true;
          const fd = new FormData(e.currentTarget);
          startTransition(() => dispatch(fd));
        }}
      >
        {/* a disabled fieldset disables every input and button inside it while the request runs */}
        <fieldset disabled={pending} className="contents">{children}</fieldset>
      </form>
    </FormCtx.Provider>
  );
}

export function SubmitButton({ children, pendingText, className, disabled }: { children: React.ReactNode; pendingText?: string; className?: string; disabled?: boolean }) {
  const { pending } = useActionForm();
  return (
    <button type="submit" disabled={pending || disabled} aria-busy={pending} className={className}>
      {pending ? <><Spinner />{pendingText ?? children}</> : children}
    </button>
  );
}

/** Label + input + field-level error. Pass `name` (same as the input's name) to show server validation errors. */
export function Field({ label, hint, name, children }: { label: string; hint?: string; name?: string; children: React.ReactNode }) {
  const { errors } = useActionForm();
  const id = useId();
  const error = name ? errors[name] : undefined;
  const kids = Children.map(children, (c) =>
    isValidElement<{ className?: string }>(c) && typeof c.type === "string"
      ? cloneElement(c as React.ReactElement<Record<string, unknown>>, error
          ? { "aria-invalid": true, "aria-describedby": `${id}-e`, className: `${c.props.className ?? ""} !border-red-500` }
          : {})
      : c
  );
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-stone-800">{label}</span>
      {kids}
      {error && <span id={`${id}-e`} role="alert" className="mt-1 block text-xs font-medium text-red-600">{error}</span>}
      {hint && !error && <span className="mt-1 block text-xs text-stone-500">{hint}</span>}
    </label>
  );
}

/** Error line for custom inputs that are not wrapped in <Field> (image pickers). */
export function FieldError({ name }: { name: string }) {
  const { errors } = useActionForm();
  return errors[name] ? <p role="alert" className="mt-1 text-xs font-medium text-red-600">{errors[name]}</p> : null;
}

/** Shows ?ok= / ?error= (set by redirecting actions) as a toast once, then removes them from the URL. */
export function FlashToast({ ok, error }: { ok?: string; error?: string }) {
  const toast = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const shown = useRef<string>("");
  useEffect(() => {
    const key = `${ok ?? ""}|${error ?? ""}`;
    if (key === "|" || shown.current === key) return;
    shown.current = key;
    if (error) toast.error(error); else if (ok) toast.success(ok);
    const next = new URLSearchParams(sp.toString());
    next.delete("ok"); next.delete("error");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [ok, error, toast, router, pathname, sp]);
  return null;
}
