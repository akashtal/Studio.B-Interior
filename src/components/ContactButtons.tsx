import { callHref, callNumber, waHref } from "@/lib/links";
import { IconPhone, IconWhatsApp } from "./icons";

type Props = { className?: string; label?: string; compact?: boolean };

/** Opens WhatsApp (app on phones, WhatsApp Web on desktop) with an optional pre-typed message. */
export function WhatsAppButton({ text, className = "", label = "WhatsApp", compact }: Props & { text?: string }) {
  return (
    <a
      href={waHref(text)}
      target="_blank"
      rel="noopener noreferrer"
      className={`btn btn-wa ${className}`}
      aria-label={compact ? `Chat with us on WhatsApp` : undefined}
    >
      <IconWhatsApp width={16} height={16} />
      {!compact && <span>{label}</span>}
    </a>
  );
}

/** Starts a phone call on mobiles (and offers the call app on desktops). */
export function CallButton({ className = "", label = "Call", compact }: Props) {
  return (
    <a href={callHref} className={`btn btn-call ${className}`} aria-label={compact ? `Call ${callNumber}` : undefined}>
      <IconPhone width={16} height={16} />
      {!compact && <span>{label}</span>}
    </a>
  );
}
