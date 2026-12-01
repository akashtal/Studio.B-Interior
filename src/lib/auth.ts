import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";

// Admin login. The username and password come from .env:
//   ADMIN_USERNAME=...
//   ADMIN_PASSWORD=...
//   ADMIN_SESSION_SECRET=...   (any long random text; signs the login cookie)
// Changing the password or the secret logs everyone out.

export const SESSION_COOKIE = "sb_admin";
const SESSION_HOURS = 8;

function creds() {
  const user = process.env.ADMIN_USERNAME?.trim() ?? "";
  const pass = process.env.ADMIN_PASSWORD ?? "";
  return { user, pass, configured: user.length > 0 && pass.length >= 8 };
}

function secret() {
  const { user, pass } = creds();
  const s = process.env.ADMIN_SESSION_SECRET?.trim();
  // Fallback keeps the panel usable if the secret is forgotten; it still changes with the password.
  return s && s.length >= 16 ? s : createHash("sha256").update(`studio-b:${user}:${pass}`).digest("hex");
}

export function adminConfigured() {
  return creds().configured;
}

const sha = (s: string) => createHash("sha256").update(s).digest();

/** Constant-time check of the submitted username + password. */
export function checkCredentials(user: string, pass: string) {
  const c = creds();
  if (!c.configured) return false;
  const okUser = timingSafeEqual(sha(user.trim()), sha(c.user));
  const okPass = timingSafeEqual(sha(pass), sha(c.pass));
  return okUser && okPass;
}

const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

function makeToken(user: string) {
  const payload = Buffer.from(JSON.stringify({ u: user, exp: Date.now() + SESSION_HOURS * 3600_000 })).toString(
    "base64url"
  );
  return `${payload}.${sign(payload)}`;
}

function readToken(token: string | undefined) {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as { u: string; exp: number };
    if (data.exp < Date.now() || data.u !== creds().user) return null;
    return data;
  } catch {
    return null;
  }
}

export async function startSession(user: string) {
  (await cookies()).set(SESSION_COOKIE, makeToken(user), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function isAdmin() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  // The expiry check reads the clock, so it must only ever run for a real request.
  await connection();
  return readToken(token) !== null;
}

/** For admin pages: sends logged-out visitors to the login form. */
export async function requireAdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");
}

/** For admin Server Actions: refuses to run without a valid session. */
export async function requireAdminAction() {
  if (!(await isAdmin())) throw new Error("Your session has expired. Please log in again.");
}
