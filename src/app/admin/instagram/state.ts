import "server-only";

// One-time "state" cookie for the Instagram connect round trip (see src/lib/instagram.ts).
// SameSite=Lax, not Strict: the browser must send it back when Instagram redirects to the callback.
const PROD = process.env.NODE_ENV === "production";
export const STATE_COOKIE = PROD ? "__Host-sb_ig_state" : "sb_ig_state";
export const stateCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: PROD,
  path: "/",
  maxAge: 600,
};
