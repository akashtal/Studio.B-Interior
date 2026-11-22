// WhatsApp + call link helpers, set in .env (NEXT_PUBLIC_* so buttons can use them in the browser).

export const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919387492310").replace(/\D/g, "");
export const callNumber = (process.env.NEXT_PUBLIC_CALL_NUMBER || "+919387492310").replace(/[^\d+]/g, "");

/** wa.me link that opens a chat with the studio, optionally with a pre-typed message. */
export function waHref(text?: string) {
  return `https://wa.me/${whatsappNumber}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export const callHref = `tel:${callNumber}`;
