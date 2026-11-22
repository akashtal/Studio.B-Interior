"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";
import { sendContact } from "@/app/actions/contact";
import {
  initialContactState,
  projectTypes,
  readFields,
  summary,
  timelines,
  type FieldName,
} from "@/lib/contact";
import { waHref } from "@/lib/links";
import { IconWhatsApp } from "./icons";
import styles from "./ContactForm.module.css";

export { projectTypes };

/**
 * "Let's Discuss Your Project" form (design PDF page 6).
 * Submits to the `sendContact` server action, which validates and emails the enquiry (SMTP in .env).
 * "Send on WhatsApp" opens WhatsApp with the same details typed out.
 */
export default function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const typeRef = useRef<HTMLSelectElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const [state, action, pending] = useActionState(sendContact, initialContactState);

  // Pre-select the project type when arriving from a "What are you planning?" tile (?type=...).
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("type");
    if (t && typeRef.current && projectTypes.some((p) => p.value === t)) typeRef.current.value = t;
  }, []);

  // "Get an exact quote" in the fee calculator fills in the project type and the estimate.
  useEffect(() => {
    const onPrefill = (e: Event) => {
      const { type, message } = (e as CustomEvent<{ type?: string; message?: string }>).detail ?? {};
      if (type && typeRef.current && projectTypes.some((p) => p.value === type)) typeRef.current.value = type;
      if (message && messageRef.current) messageRef.current.value = message;
    };
    window.addEventListener("studio:prefill", onPrefill);
    return () => window.removeEventListener("studio:prefill", onPrefill);
  }, []);

  // Clear the form after a successful send; focus the first problem field after an error.
  useEffect(() => {
    const form = formRef.current;
    if (!form || !state.at) return;
    if (state.status === "success") form.reset();
    if (state.status === "error" && state.errors) {
      const first = Object.keys(state.errors)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    }
  }, [state]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    // Submit manually so a failed send doesn't wipe what the visitor typed.
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => action(fd));
  }

  function sendOnWhatsApp() {
    const form = formRef.current;
    if (!form) return;
    const f = readFields(new FormData(form));
    const filled = Object.values(f).some(Boolean);
    const text = filled
      ? `Hello Studio.B Architects, I'd like to discuss a project.\n\n${summary(f)}`
      : "Hello Studio.B Architects, I'd like to discuss a project.";
    window.open(waHref(text), "_blank", "noopener,noreferrer");
  }

  const err = (n: FieldName) => (state.status === "error" ? state.errors?.[n] : undefined);

  return (
    <form ref={formRef} className={styles.form} onSubmit={onSubmit} aria-labelledby="form-title" noValidate>
      <h2 id="form-title" className={styles.title}>
        Let’s Discuss Your Project
      </h2>
      <span className={`rule ${styles.rule}`} aria-hidden="true" />

      {/* Honeypot for bots — hidden from people and screen readers */}
      <div className={styles.hp} aria-hidden="true">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Field label="Name" name="name" placeholder="Your name" autoComplete="name" required error={err("name")} />
      <Field
        label="Phone / WhatsApp"
        name="phone"
        type="tel"
        placeholder="+91 00000 00000"
        autoComplete="tel"
        inputMode="tel"
        required
        error={err("phone")}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        placeholder="your.email@example.com"
        autoComplete="email"
        required
        error={err("email")}
      />

      <label className={styles.field}>
        <span className={styles.label}>Project Type *</span>
        <select
          ref={typeRef}
          name="type"
          required
          defaultValue=""
          className={styles.input}
          aria-invalid={err("type") ? true : undefined}
          aria-describedby={err("type") ? "err-type" : undefined}
        >
          <option value="" disabled>
            Select project type
          </option>
          {projectTypes.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
        {err("type") && (
          <span id="err-type" className={styles.error}>
            {err("type")}
          </span>
        )}
      </label>

      <Field
        label="Project Location"
        name="location"
        placeholder="City / Location"
        autoComplete="address-level2"
        required
        error={err("location")}
      />
      <Field label="Approximate Budget (₹)" name="budget" placeholder="e.g. 50 Lakh – 1 Crore" required error={err("budget")} />

      <label className={styles.field}>
        <span className={styles.label}>Expected Start Time</span>
        <select name="start" defaultValue="" className={styles.input}>
          <option value="">Select timeline</option>
          {timelines.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Message</span>
        <textarea
          ref={messageRef}
          name="message"
          rows={3}
          maxLength={2000}
          placeholder="Tell us about your project..."
          className={styles.input}
          aria-invalid={err("message") ? true : undefined}
        />
        {err("message") && <span className={styles.error}>{err("message")}</span>}
      </label>

      <div className={styles.actions}>
        <button type="submit" className={`btn btn-solid ${styles.submit}`} disabled={pending} aria-busy={pending}>
          {pending ? "Sending…" : "Send message"}
        </button>
        <button type="button" className={`btn btn-wa ${styles.submit}`} onClick={sendOnWhatsApp}>
          <IconWhatsApp width={16} height={16} />WhatsApp
        </button>
      </div>

      <p
        className={styles.status}
        data-status={state.status}
        role={state.status === "error" ? "alert" : "status"}
        aria-live="polite"
      >
        {state.status !== "idle" ? state.message : ""}
      </p>
    </form>
  );
}

function Field({
  label,
  required,
  error,
  name,
  ...input
}: { label: string; error?: string; name: FieldName } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>
        {label}
        {required ? " *" : ""}
      </span>
      <input
        {...input}
        name={name}
        required={required}
        className={styles.input}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `err-${name}` : undefined}
      />
      {error && (
        <span id={`err-${name}`} className={styles.error}>
          {error}
        </span>
      )}
    </label>
  );
}
