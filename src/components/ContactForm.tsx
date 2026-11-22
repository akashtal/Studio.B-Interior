"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { site } from "@/lib/site";
import styles from "./ContactForm.module.css";

export const projectTypes = [
  { value: "build-home", label: "Build a home" },
  { value: "renovate-home", label: "Renovate a home" },
  { value: "commercial", label: "Build commercial" },
  { value: "hospitality", label: "Create hospitality" },
  { value: "interiors", label: "Interior design" },
  { value: "landscape", label: "Landscape design" },
  { value: "permission", label: "Permission & approvals" },
  { value: "advisory", label: "Property advisory" },
  { value: "not-sure", label: "Not sure yet" },
];

const timelines = ["Immediately", "Within 1–3 months", "Within 3–6 months", "6+ months", "Just exploring"];

/**
 * "Let's Discuss Your Project" form (design PDF page 6).
 * There is no mail backend yet, so submitting opens the visitor's email app with the
 * details filled in, addressed to the studio. Swap `onSubmit` for an API call when one exists.
 */
export default function ContactForm() {
  const typeRef = useRef<HTMLSelectElement>(null);
  const [sent, setSent] = useState(false);

  // Pre-select the project type when arriving from a "What are you planning?" tile (?type=...).
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("type");
    if (t && typeRef.current && projectTypes.some((p) => p.value === t)) typeRef.current.value = t;
  }, []);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const typeLabel = projectTypes.find((p) => p.value === get("type"))?.label ?? get("type");
    const body = [
      `Name: ${get("name")}`,
      `Phone / WhatsApp: ${get("phone")}`,
      `Email: ${get("email")}`,
      `Project type: ${typeLabel}`,
      `Project location: ${get("location")}`,
      `Approximate budget (₹): ${get("budget")}`,
      `Expected start: ${get("start") || "—"}`,
      "",
      get("message"),
    ].join("\n");
    const subject = `Project enquiry — ${typeLabel} — ${get("name")}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} aria-labelledby="form-title">
      <h2 id="form-title" className={styles.title}>
        Let’s Discuss Your Project
      </h2>
      <span className={`rule ${styles.rule}`} aria-hidden="true" />

      <Field label="Name" name="name" placeholder="Your name" autoComplete="name" required />
      <Field
        label="Phone / WhatsApp"
        name="phone"
        type="tel"
        placeholder="+91 00000 00000"
        autoComplete="tel"
        inputMode="tel"
        pattern="[0-9+ ()-]{8,}"
        required
      />
      <Field label="Email" name="email" type="email" placeholder="your.email@example.com" autoComplete="email" required />

      <label className={styles.field}>
        <span className={styles.label}>Project Type *</span>
        <select ref={typeRef} name="type" required defaultValue="" className={styles.input}>
          <option value="" disabled>
            Select project type
          </option>
          {projectTypes.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </label>

      <Field label="Project Location" name="location" placeholder="City / Location" autoComplete="address-level2" required />
      <Field label="Approximate Budget (₹)" name="budget" placeholder="e.g. 50 Lakh – 1 Crore" required />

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
        <textarea name="message" rows={3} placeholder="Tell us about your project..." className={styles.input} />
      </label>

      <button type="submit" className={`btn btn-solid ${styles.submit}`}>
        Send message
      </button>
      <p className={styles.status} role="status">
        {sent ? "Your email app should open with your message ready to send." : ""}
      </p>
    </form>
  );
}

function Field({
  label,
  required,
  ...input
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>
        {label}
        {required ? " *" : ""}
      </span>
      <input {...input} required={required} className={styles.input} />
    </label>
  );
}
