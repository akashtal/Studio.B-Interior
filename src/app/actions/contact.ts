"use server";

import { headers } from "next/headers";
import {
  readFields,
  summary,
  typeLabel,
  validate,
  type ContactState,
} from "@/lib/contact";
import { sendEmail, emailProvider } from "@/lib/mailer";
import { site } from "@/lib/site";

// Simple per-IP limit: 5 enquiries per 10 minutes (per server instance).
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const at = Date.now();

  // Honeypot: real visitors never see or fill this field.
  if (String(formData.get("company") ?? "").trim()) {
    return { status: "success", message: "Thank you — we’ll be in touch shortly.", at };
  }

  const fields = readFields(formData);
  const errors = validate(fields);
  if (Object.keys(errors).length) {
    return { status: "error", message: "Please check the highlighted fields.", errors, at };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    return {
      status: "error",
      message: "You’ve sent several messages already. Please try again in a few minutes, or message us on WhatsApp.",
      at,
    };
  }

  const text = summary(fields);
  const rows = text
    .split("\n")
    .map((l) => (l ? `<p style="margin:0 0 6px">${escapeHtml(l)}</p>` : "<br />"))
    .join("");

  const result = await sendEmail({
    fromName: `${site.name} website`,
    to: process.env.CONTACT_TO?.trim() || site.email,
    replyTo: { name: fields.name, email: fields.email },
    subject: `New enquiry — ${typeLabel(fields.type)} — ${fields.name}`,
    text: `New enquiry from the website:\n\n${text}`,
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;color:#46231a"><h2 style="font-weight:400">New enquiry from the website</h2>${rows}</div>`,
  });

  if (!result.ok) {
    console.error(`[contact] ${emailProvider()} ${result.reason}: ${result.detail ?? ""}`);
    return {
      status: "error",
      message:
        result.reason === "not-configured"
          ? "Our online form is temporarily unavailable. Please send your details on WhatsApp or call us."
          : "Sorry, your message couldn’t be sent just now. Please try again, or reach us on WhatsApp or by phone.",
      at,
    };
  }

  recent.push(now);
  hits.set(ip, recent);
  return { status: "success", message: "Thank you — your message has been sent. We’ll get back to you shortly.", at };
}
