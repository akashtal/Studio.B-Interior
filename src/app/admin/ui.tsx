"use client";

import { startTransition, useActionState, useState, type FormEvent, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "./actions";
import styles from "./admin.module.css";

/**
 * Runs a Server Action from a form's onSubmit instead of its `action` prop.
 * React clears a form after an `action` runs, which would also drop a chosen image whenever
 * the server rejects the save. Submitting this way keeps every field, image included, so the
 * admin only fixes what the message says. `formKey` changes after a successful save, so the
 * form can be remounted empty then.
 */
export function useAdminForm(fn: (prev: FormState, fd: FormData) => Promise<FormState>) {
  const [state, dispatch, pending] = useActionState<FormState, FormData>(fn, {});
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
  return { state, pending, onSubmit, formKey: state.ok ? `ok-${state.at}` : "form" };
}

export function SubmitButton({
  children,
  pending: pendingText,
  busy,
}: {
  children: ReactNode;
  pending?: string;
  /** Pass the hook's `pending` when the form uses useAdminForm. */
  busy?: boolean;
}) {
  const status = useFormStatus();
  const pending = busy ?? status.pending;
  return (
    <button type="submit" className="btn btn-solid" disabled={pending} aria-disabled={pending}>
      {pending ? (pendingText ?? "Saving…") : children}
    </button>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  if (state.error)
    return (
      <p className={`${styles.msg} ${styles.msgError}`} role="alert">
        {state.error}
      </p>
    );
  if (state.ok && state.message)
    return (
      <p className={`${styles.msg} ${styles.msgOk}`} role="status">
        {state.message}
      </p>
    );
  return null;
}

/**
 * Image picker with a preview. Also records the image's pixel size in hidden fields
 * (`<name>Width` / `<name>Height`) so the site can lay it out without layout shift.
 */
export function ImageField({
  name,
  label,
  hint,
  required,
  tall,
  current,
}: {
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  tall?: boolean;
  current?: string;
}) {
  const [preview, setPreview] = useState<string | undefined>(current);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [error, setError] = useState("");

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={`f-${name}`}>
        {label}
        {required && " *"}
      </label>
      <div className={styles.file}>
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className={`${styles.preview} ${tall ? styles.previewTall : ""}`} />
        )}
        <input
          id={`f-${name}`}
          type="file"
          name={name}
          accept="image/jpeg,image/png,image/webp,image/avif"
          required={required}
          className={styles.input}
          onChange={(e) => {
            const f = e.currentTarget.files?.[0];
            setError("");
            setSize(null);
            if (!f) return setPreview(current);
            if (f.size > 8 * 1024 * 1024) {
              setError("This image is larger than 8 MB. Please choose a smaller one.");
              e.currentTarget.value = "";
              return setPreview(current);
            }
            const url = URL.createObjectURL(f);
            setPreview(url);
            const probe = new Image();
            probe.onload = () => setSize({ w: probe.naturalWidth, h: probe.naturalHeight });
            probe.src = url;
          }}
        />
      </div>
      <input type="hidden" name={`${name}Width`} value={size?.w ?? ""} />
      <input type="hidden" name={`${name}Height`} value={size?.h ?? ""} />
      {error ? (
        <p className={`${styles.msg} ${styles.msgError}`}>{error}</p>
      ) : (
        hint && <p className={styles.hint}>{hint}</p>
      )}
    </div>
  );
}

/** Submit button that asks for confirmation first (used for deletes). */
export function ConfirmButton({ children, message, className }: { children: ReactNode; message: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {pending ? "…" : children}
    </button>
  );
}
