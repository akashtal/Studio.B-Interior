import "server-only";
// Server-only email sending. Imported by the contact server action, never by client components.
// Provider is chosen with EMAIL_PROVIDER: "smtp" (Gmail, what the site uses) or "turbosmtp" (HTTP API,
// the default when EMAIL_PROVIDER is not set).

import { randomUUID } from "node:crypto";
import nodemailer from "nodemailer";

export type Mail = {
  fromName: string;
  to: string;
  replyTo: { name: string; email: string };
  subject: string;
  text: string;
  html: string;
};

export type SendResult = { ok: true; id?: string } | { ok: false; reason: "not-configured" | "failed"; detail?: string };

// Header-safe: no line breaks in anything that ends up in a mail header.
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim().slice(0, 200);
// Display names with quotes/commas/angle brackets must be quoted in an address header.
const displayName = (s: string) => `"${oneLine(s).replace(/["\\<>]/g, "")}"`;

export function emailProvider() {
  return (process.env.EMAIL_PROVIDER?.trim().toLowerCase() || "turbosmtp") as "turbosmtp" | "smtp";
}

/** turboSMTP HTTP API v2 — POST /mail/send with consumerKey / consumerSecret headers. */
async function sendWithTurboSmtp(mail: Mail): Promise<SendResult> {
  const key = process.env.TURBOSMTP_CONSUMER_KEY?.trim();
  const secret = process.env.TURBOSMTP_CONSUMER_SECRET?.trim();
  const from = process.env.CONTACT_FROM?.trim();
  if (!key || !secret || !from) {
    return {
      ok: false,
      reason: "not-configured",
      detail: "Set TURBOSMTP_CONSUMER_KEY, TURBOSMTP_CONSUMER_SECRET and CONTACT_FROM in .env",
    };
  }
  const host =
    process.env.TURBOSMTP_REGION?.trim().toLowerCase() === "eu"
      ? "https://api.eu.turbo-smtp.com"
      : "https://api.turbo-smtp.com";
  const endpoint = process.env.TURBOSMTP_API_URL?.trim() || `${host}/api/v2/mail/send`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      consumerKey: key,
      consumerSecret: secret,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      from: `${displayName(mail.fromName)} <${oneLine(from)}>`,
      to: mail.to,
      subject: oneLine(mail.subject),
      content: mail.text,
      html_content: mail.html,
      custom_headers: { "Reply-To": `${displayName(mail.replyTo.name)} <${oneLine(mail.replyTo.email)}>` },
      reference_id: randomUUID(),
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });

  const body = await res.text();
  if (!res.ok) {
    // Never log the credentials; status + turboSMTP's message is enough to diagnose.
    return { ok: false, reason: "failed", detail: `turboSMTP ${res.status}: ${body.slice(0, 300)}` };
  }
  let id: string | undefined;
  try {
    id = String(JSON.parse(body).mid ?? "") || undefined;
  } catch {
    /* non-JSON success body — still queued */
  }
  return { ok: true, id };
}

/** Plain SMTP: Gmail (smtp.gmail.com, port 465) with a Google App password. */
async function sendWithSmtp(mail: Mail): Promise<SendResult> {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  // Google shows App passwords in groups ("abcd efgh ijkl mnop"); the spaces are not part of it
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, "");
  if (!host || !user || !pass) {
    return { ok: false, reason: "not-configured", detail: "Set SMTP_HOST, SMTP_USER and SMTP_PASS in .env" };
  }
  const port = Number(process.env.SMTP_PORT || 465);
  const transporter = nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } });
  const info = await transporter.sendMail({
    from: { name: oneLine(mail.fromName), address: process.env.CONTACT_FROM?.trim() || user },
    to: mail.to,
    replyTo: { name: oneLine(mail.replyTo.name), address: oneLine(mail.replyTo.email) },
    subject: oneLine(mail.subject),
    text: mail.text,
    html: mail.html,
  });
  return { ok: true, id: info.messageId };
}

export async function sendEmail(mail: Mail): Promise<SendResult> {
  try {
    return emailProvider() === "smtp" ? await sendWithSmtp(mail) : await sendWithTurboSmtp(mail);
  } catch (err) {
    return { ok: false, reason: "failed", detail: err instanceof Error ? err.message : String(err) };
  }
}
