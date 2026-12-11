import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { base32, parseHash, scryptAsync, totpAt } from "@/lib/auth-crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { readJson, updateJson } from "@/lib/storage";

// ─────────────────────────────────────────────────────────────────────────────
// Admin login. Settings in .env (see .env.example):
//   ADMIN_USERNAME=...
//   ADMIN_PASSWORD_HASH=scrypt:...   made with `npm run admin:password` (the password itself is never stored)
//   ADMIN_PASSWORD=...               older plain-text option, still accepted; the dashboard asks you to replace it
//   ADMIN_TOTP_SECRET=...            optional 2-step login with an authenticator app (`npm run admin:2fa`)
//   ADMIN_SESSION_SECRET=...         32+ random characters; signs the login cookie (`npm run admin:secret`)
//
// Sessions are kept on the server (storage/admin-sessions.json), so "Log out" really ends a session,
// idle sessions expire, and "Sign out all devices" ends every one. Changing the username, password,
// 2-step secret or session secret signs everyone out.
// ─────────────────────────────────────────────────────────────────────────────

const PROD = process.env.NODE_ENV === "production";
// "__Host-" makes browsers refuse the cookie unless it is HTTPS-only, for this exact host and path "/".
export const SESSION_COOKIE = PROD ? "__Host-sb_admin" : "sb_admin";
const MAX_HOURS = 8; // a session never lasts longer than this
const IDLE_MINUTES = 60; // ...and ends after this long without activity
const TOUCH_EVERY_MS = 5 * 60_000; // how often "last active" is saved
const MAX_SESSIONS = 10;
const SESSIONS_FILE = "admin-sessions.json";
const LOG_FILE = "admin-log.json";
const LOG_SIZE = 50;

function creds() {
  return {
    user: process.env.ADMIN_USERNAME?.trim() ?? "",
    hash: process.env.ADMIN_PASSWORD_HASH?.trim() ?? "",
    pass: process.env.ADMIN_PASSWORD ?? "",
    totp: process.env.ADMIN_TOTP_SECRET?.trim() ?? "",
    secret: process.env.ADMIN_SESSION_SECRET?.trim() ?? "",
  };
}

const sha = (s: string) => createHash("sha256").update(s).digest();

async function checkPassword(pass: string) {
  const c = creds();
  if (c.hash) {
    const h = parseHash(c.hash);
    if (!h) return false;
    const got = await scryptAsync(pass, h.salt, h.key.length, { N: h.N, r: h.r, p: h.p, maxmem: 256 * h.N * h.r });
    return timingSafeEqual(got, h.key);
  }
  return c.pass.length >= 8 && timingSafeEqual(sha(pass), sha(c.pass));
}

// ───────────── 2-step codes ─────────────

let lastTotpStep = 0; // a code can't be used twice

/** Checks the code against the previous, current and next 30-second step (allows for clock drift). */
function checkTotp(code: string, consume: boolean) {
  const key = base32(creds().totp);
  if (!key || !/^\d{6}$/.test(code)) return false;
  const now = Math.floor(Date.now() / 30_000);
  for (const step of [now - 1, now, now + 1]) {
    if (step <= lastTotpStep) continue;
    if (timingSafeEqual(Buffer.from(totpAt(key, step)), Buffer.from(code))) {
      if (consume) lastTotpStep = step;
      return true;
    }
  }
  return false;
}

// ───────────── Setup status ─────────────

/** What is set up, and what is missing (shown on the login page and dashboard). */
export function adminSetup() {
  const c = creds();
  const missing: string[] = [];
  if (!c.user) missing.push("ADMIN_USERNAME");
  if (c.hash ? !parseHash(c.hash) : c.pass.length < 8) missing.push("ADMIN_PASSWORD_HASH (run npm run admin:password)");
  if (c.secret.length < 32) missing.push("ADMIN_SESSION_SECRET, 32+ random characters (run npm run admin:secret)");
  if (c.totp && !base32(c.totp)) missing.push("a valid ADMIN_TOTP_SECRET (run npm run admin:2fa)");
  return { ready: missing.length === 0, missing, hashed: !!c.hash, twoStep: !!c.totp };
}

/** Constant-time check of username + password (+ 2-step code when switched on). Every part is always checked. */
export async function checkLogin(user: string, pass: string, code: string) {
  const c = creds();
  if (!adminSetup().ready) return false;
  const okUser = timingSafeEqual(sha(user.trim()), sha(c.user));
  const okPass = await checkPassword(pass);
  const okCode = c.totp ? checkTotp(code.replace(/\s/g, ""), okUser && okPass) : true;
  return okUser && okPass && okCode;
}

// ───────────── Sessions ─────────────

type Session = { id: string; created: number; seen: number; ip: string; agent: string; cred: string };
export type SessionInfo = Omit<Session, "id" | "cred"> & { current: boolean };

const hmac = (data: string) => createHmac("sha256", creds().secret).update(data).digest("base64url");
/** Changes whenever a login setting changes, which ends every existing session. */
const credPrint = () => {
  const c = creds();
  return hmac(`cred\n${c.user}\n${c.hash || c.pass}\n${c.totp}`);
};
/** Only a hash of the session id is stored, so the sessions file can't be used to log in. */
const idHash = (id: string) => createHash("sha256").update(id).digest("base64url");

function sessionIdFrom(token: string | undefined) {
  if (!token || !adminSetup().ready) return null;
  const [id, sig] = token.split(".");
  if (!id || !sig) return null;
  const expected = Buffer.from(hmac(`sid\n${id}`));
  const given = Buffer.from(sig);
  return expected.length === given.length && timingSafeEqual(expected, given) ? id : null;
}

const alive = (s: Session, now: number, cred: string) =>
  s.cred === cred && now - s.created < MAX_HOURS * 3_600_000 && now - s.seen < IDLE_MINUTES * 60_000;

export async function startSession(meta: { ip: string; agent: string }) {
  const id = randomBytes(32).toString("base64url");
  const now = Date.now();
  const cred = credPrint();
  const record: Session = { id: idHash(id), created: now, seen: now, ip: meta.ip, agent: meta.agent.slice(0, 200), cred };
  await updateJson<Session[]>(SESSIONS_FILE, [], (list) =>
    [...list.filter((s) => alive(s, now, cred)), record].slice(-MAX_SESSIONS)
  );
  (await cookies()).set(SESSION_COOKIE, `${id}.${hmac(`sid\n${id}`)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: PROD,
    path: "/",
    maxAge: MAX_HOURS * 3600,
  });
}

async function currentSessionId() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  // Session checks read the clock and files, so they must only ever run for a real request.
  await connection();
  return sessionIdFrom(token);
}

/** Ends this browser's session on the server, not just its cookie. */
export async function endSession() {
  const id = await currentSessionId();
  if (id) {
    const h = idHash(id);
    await updateJson<Session[]>(SESSIONS_FILE, [], (list) => list.filter((s) => s.id !== h));
  }
  (await cookies()).delete(SESSION_COOKIE);
}

/** Ends every session, on every device. */
export async function endAllSessions() {
  await updateJson<Session[]>(SESSIONS_FILE, [], () => []);
  (await cookies()).delete(SESSION_COOKIE);
}

export async function isAdmin() {
  const id = await currentSessionId();
  if (!id) return false;
  const h = idHash(id);
  const now = Date.now();
  const session = (await readJson<Session[]>(SESSIONS_FILE, [])).find((s) => s.id === h);
  if (!session || !alive(session, now, credPrint())) return false;
  if (now - session.seen > TOUCH_EVERY_MS) {
    await updateJson<Session[]>(SESSIONS_FILE, [], (list) => list.map((s) => (s.id === h ? { ...s, seen: now } : s)));
  }
  return true;
}

/** Signed-in devices, newest first (for the dashboard). */
export async function listSessions(): Promise<SessionInfo[]> {
  const id = await currentSessionId();
  const mine = id ? idHash(id) : "";
  const now = Date.now();
  const cred = credPrint();
  return (await readJson<Session[]>(SESSIONS_FILE, []))
    .filter((s) => alive(s, now, cred))
    .sort((a, b) => b.seen - a.seen)
    .map(({ id: sid, cred: _c, ...rest }) => ({ ...rest, current: sid === mine })); // eslint-disable-line @typescript-eslint/no-unused-vars
}

// ───────────── Sign-in log ─────────────

export type LoginEvent = { at: number; ok: boolean; ip: string; agent: string };

export async function recordLogin(e: LoginEvent) {
  await updateJson<LoginEvent[]>(LOG_FILE, [], (list) => [{ ...e, agent: e.agent.slice(0, 200) }, ...list].slice(0, LOG_SIZE));
}

export async function loginLog() {
  await connection();
  const log = await readJson<LoginEvent[]>(LOG_FILE, []);
  const now = Date.now();
  return { log, failed24h: log.filter((e) => !e.ok && now - e.at < 86_400_000).length };
}

// ───────────── Guards ─────────────

/** For admin pages: sends logged-out visitors to the login form. */
export async function requireAdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");
}

/** For admin Server Actions: refuses to run without a valid session. */
export async function requireAdminAction() {
  if (!(await isAdmin())) throw new Error("Your session has expired. Please log in again.");
}
