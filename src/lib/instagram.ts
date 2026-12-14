import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { sendEmail } from "./mailer";
import { reelCode } from "./reels";
import { site } from "./site";
import { readJson, updateJson } from "./storage";

// ─────────────────────────────────────────────────────────────────────────────
// Instagram connection ("Instagram API with Instagram Login", Standard Access).
//
// The studio's own Instagram account is connected once from the admin panel (Reels → Connect
// Instagram). After that the admin can add reels straight from Instagram: the site copies each
// reel's cover image and video to Cloudinary, so the website plays its own copy.
//
// Setup (Meta developer app, redirect URL, tester invite): see INSTAGRAM_SETUP.md.
// Needs in .env:
//   INSTAGRAM_APP_ID=...        "Instagram app ID"     (Meta app → Instagram → API setup with Instagram login)
//   INSTAGRAM_APP_SECRET=...    "Instagram app secret" (server only, never sent to the browser)
// Optional:
//   INSTAGRAM_REDIRECT_URI=...  defaults to <NEXT_PUBLIC_SITE_URL>/admin/instagram/callback
//
// The login key (access token) lasts 60 days. The site renews it every few days on its own
// (src/instrumentation.ts and whenever the admin panel is used) and emails CONTACT_TO if renewal
// fails, so someone can press "Reconnect" before it runs out. Reels already added keep working
// either way: they play from Cloudinary, not Instagram.
//
// The key is kept in storage/instagram.json (git-ignored, never served by the website).
// ─────────────────────────────────────────────────────────────────────────────

const FILE = "instagram.json";
const GRAPH = "https://graph.instagram.com";
/** Used where Meta's current docs give a version (the rest of the API answers without one). */
const GRAPH_VERSION = "v27.0";
const DAY = 86_400_000;
/** Renew the key when the last renewal is older than this (Instagram allows it once the key is a day old). */
const RENEW_AFTER = 3 * DAY;
/** Start warning by email when a key this close to running out can't be renewed. */
const WARN_WITHIN = 14 * DAY;
const WARN_EVERY = 3 * DAY;
const STATE_TTL = 10 * 60_000;

type Stored = {
  token?: string;
  userId?: string;
  username?: string;
  connectedAt?: number;
  refreshedAt?: number;
  expiresAt?: number;
  lastError?: string;
  lastErrorAt?: number;
  warnedAt?: number;
  /** sha256 of the one-time "state" value of a connect that is in progress. */
  pendingState?: string;
  pendingUntil?: number;
};

export function instagramConfig() {
  const appId = process.env.INSTAGRAM_APP_ID?.trim() ?? "";
  const appSecret = process.env.INSTAGRAM_APP_SECRET?.trim() ?? "";
  if (!appId || !appSecret) return null;
  const redirectUri = process.env.INSTAGRAM_REDIRECT_URI?.trim() || `${site.url}/admin/instagram/callback`;
  return { appId, appSecret, redirectUri };
}

export const IG_NOT_CONFIGURED =
  "The Instagram connection isn't set up yet: add INSTAGRAM_APP_ID and INSTAGRAM_APP_SECRET to .env (see INSTAGRAM_SETUP.md), then restart the site.";

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const read = () => readJson<Stored>(FILE, {});
const save = (fn: (s: Stored) => Stored) => updateJson<Stored>(FILE, {}, fn);

// ───────────── Status (for the admin panel) ─────────────

export type InstagramStatus = {
  configured: boolean;
  connected: boolean;
  username?: string;
  expiresAt?: number;
  refreshedAt?: number;
  /** Last renewal problem, shown in the admin panel until the next success. */
  problem?: string;
};

export async function instagramStatus(): Promise<InstagramStatus> {
  const s = await read();
  const configured = !!instagramConfig();
  const live = !!s.token && !!s.expiresAt && s.expiresAt > Date.now();
  return {
    configured,
    connected: configured && live,
    username: s.username,
    expiresAt: s.expiresAt,
    refreshedAt: s.refreshedAt,
    problem: s.token && !live ? "The Instagram connection has run out. Press “Reconnect Instagram”." : s.lastError,
  };
}

// ───────────── Connecting (OAuth) ─────────────

/** Starts a connect: returns the Instagram login URL and the one-time state to keep in a cookie. */
export async function beginConnect() {
  const cfg = instagramConfig();
  if (!cfg) throw new Error(IG_NOT_CONFIGURED);
  const state = randomBytes(24).toString("base64url");
  await save((s) => ({ ...s, pendingState: sha(state), pendingUntil: Date.now() + STATE_TTL }));
  const url = new URL("https://www.instagram.com/oauth/authorize");
  url.searchParams.set("client_id", cfg.appId);
  url.searchParams.set("redirect_uri", cfg.redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "instagram_business_basic");
  url.searchParams.set("state", state);
  return { url: url.toString(), state };
}

/** True once for the state issued by beginConnect (and only within 10 minutes). */
export async function consumeState(state: string) {
  let ok = false;
  await save((s) => {
    if (s.pendingState && s.pendingUntil && s.pendingUntil > Date.now()) {
      const a = Buffer.from(s.pendingState);
      const b = Buffer.from(sha(state));
      ok = a.length === b.length && timingSafeEqual(a, b);
    }
    return { ...s, pendingState: undefined, pendingUntil: undefined };
  });
  return ok;
}

/** Swaps the code Instagram sent back for a 60-day key and saves the connection. */
export async function completeConnect(code: string) {
  const cfg = instagramConfig();
  if (!cfg) throw new Error(IG_NOT_CONFIGURED);

  // 1. code → short-lived key (1 hour)
  const res = await fetch("https://api.instagram.com/oauth/access_token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: cfg.appId,
      client_secret: cfg.appSecret,
      grant_type: "authorization_code",
      redirect_uri: cfg.redirectUri,
      code: code.replace(/#_$/, ""),
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  const short = (await res.json().catch(() => ({}))) as {
    access_token?: string;
    data?: { access_token?: string; permissions?: unknown }[];
    error_message?: string;
    error?: { message?: string };
  };
  const shortToken = short.access_token ?? short.data?.[0]?.access_token;
  if (!res.ok || !shortToken)
    throw new Error(`Instagram refused the login: ${short.error_message ?? short.error?.message ?? res.status}`);

  // Shown with any failure below, to tell what kind of key Instagram gave (never the key itself):
  // business-login keys start with "IGAA"; a Facebook key ("EAA…") means the Meta app is set up
  // for Facebook login instead of Instagram login.
  const kind = `key type ${shortToken.slice(0, 4)}…, permissions: ${
    (short as { permissions?: unknown; data?: { permissions?: unknown }[] }).permissions ??
    short.data?.[0]?.permissions ??
    "?"
  }`;
  const step = async <T,>(label: string, fn: () => Promise<T>) => {
    try {
      return await fn();
    } catch (e) {
      throw new Error(`${label} failed. ${(e as Error).message} [${kind}]`);
    }
  };

  // 2. short-lived → long-lived key (60 days). Meta documents this without a version number; some
  //    apps get "Unsupported request" there, so the versioned address is tried as well.
  const exchange = (path: string) =>
    graph<{ access_token: string; expires_in: number }>(path, {
      grant_type: "ig_exchange_token",
      client_secret: cfg.appSecret,
      access_token: shortToken,
    });
  const long = await step("Getting the 60-day key", () =>
    exchange("/access_token").catch((e: GraphError) => {
      if (e.code === 100) return exchange(`/${GRAPH_VERSION}/access_token`);
      throw e;
    })
  );

  // 3. which account is this? (answered either directly or wrapped in "data")
  const meRaw = await step("Reading the account name", () =>
    graph<{ user_id?: string; id?: string; username?: string; data?: { user_id?: string; id?: string; username?: string }[] }>(
      `/${GRAPH_VERSION}/me`,
      { fields: "user_id,username", access_token: long.access_token }
    )
  );
  const me = meRaw.data?.[0] ?? meRaw;

  const now = Date.now();
  await save(() => ({
    token: long.access_token,
    userId: String(me.user_id ?? me.id ?? ""),
    username: me.username,
    connectedAt: now,
    refreshedAt: now,
    expiresAt: now + long.expires_in * 1000,
  }));
  return me.username;
}

/** Keeps a connect problem to show in the admin panel (the page URL only carries a short code). */
export async function recordProblem(message: string) {
  await save((s) => ({ ...s, lastError: message.slice(0, 700), lastErrorAt: Date.now() }));
}

/** Forgets the key. Reels already on the website stay. */
export async function disconnect() {
  await save(() => ({}));
}

// ───────────── Keeping the key alive ─────────────

/**
 * Renews the key when the last renewal is a few days old. Safe to call often: it does nothing
 * when no renewal is due. On failure it records the problem and, if the key is close to running
 * out, emails the studio (at most every 3 days).
 */
export async function renewIfDue(): Promise<void> {
  if (!instagramConfig()) return;
  const now = Date.now();
  const before = await read();
  if (!before.token || !before.expiresAt) return;
  if (before.expiresAt > now && before.refreshedAt && now - before.refreshedAt < RENEW_AFTER) return;

  // One renewal at a time: calls that arrive meanwhile wait for it instead of renewing again.
  const current = { ...before, token: before.token, expiresAt: before.expiresAt };
  renewing ??= renew(current, now).finally(() => (renewing = undefined));
  return renewing;
}

let renewing: Promise<void> | undefined;

async function renew(before: Stored & { token: string; expiresAt: number }, now: number) {
  let warn: string | undefined;
  try {
    if (before.expiresAt <= now) throw new Error("The Instagram connection has run out.");
    const r = await graph<{ access_token: string; expires_in: number }>("/refresh_access_token", {
      grant_type: "ig_refresh_token",
      access_token: before.token,
    });
    await save((s) =>
      s.token === before.token
        ? { ...s, token: r.access_token, refreshedAt: now, expiresAt: now + r.expires_in * 1000, lastError: undefined, lastErrorAt: undefined, warnedAt: undefined }
        : s
    );
  } catch (e) {
    const message = (e as Error).message;
    await save((s) => {
      if (s.token !== before.token) return s;
      const next = { ...s, lastError: `Couldn't renew the Instagram connection: ${message}`, lastErrorAt: now };
      const closeToEnd = (s.expiresAt ?? 0) - now < WARN_WITHIN;
      if (closeToEnd && (!s.warnedAt || now - s.warnedAt > WARN_EVERY)) {
        warn = message;
        next.warnedAt = now;
      }
      return next;
    });
    if (warn) await warnByEmail(before, warn);
  }
}

async function warnByEmail(s: Stored, reason: string) {
  if (process.env.NODE_ENV !== "production") return;
  const ends = s.expiresAt
    ? new Date(s.expiresAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "long" })
    : "soon";
  const expired = !!s.expiresAt && s.expiresAt <= Date.now();
  const lines = [
    expired
      ? `The website's connection to Instagram${s.username ? ` (@${s.username})` : ""} has run out.`
      : `The website couldn't renew its connection to Instagram${s.username ? ` (@${s.username})` : ""}. It runs out on ${ends}.`,
    `To fix it, sign in to the admin panel, open Instagram Reels and press “Reconnect Instagram”: ${site.url}/admin/reels`,
    "Reels already on the website keep playing either way. Only adding new reels from Instagram needs the connection.",
    `Reason given: ${reason}`,
  ];
  const esc = (t: string) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  await sendEmail({
    fromName: `${site.name} website`,
    to: process.env.CONTACT_TO?.trim() || site.email,
    replyTo: { name: site.name, email: site.email },
    subject: expired ? "Reconnect Instagram on the website" : "Action needed soon: reconnect Instagram on the website",
    text: lines.join("\n\n"),
    html: lines.map((l) => `<p>${esc(l)}</p>`).join(""),
  }).catch(() => undefined);
}

// ───────────── Reading the account's reels ─────────────

export type IgMedia = {
  id: string;
  caption?: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_product_type?: string;
  /** The video file. Instagram leaves it out for some reels (e.g. ones with licensed music). */
  media_url?: string;
  thumbnail_url?: string;
  permalink: string;
  timestamp: string;
};

const MEDIA_FIELDS = "id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp";
const isReel = (m: IgMedia) => m.media_type === "VIDEO";

/** A usable key, renewed first if due. Throws a message fit for the admin panel when there is none. */
async function token() {
  if (!instagramConfig()) throw new Error(IG_NOT_CONFIGURED);
  await renewIfDue();
  const s = await read();
  if (!s.token || !s.expiresAt || s.expiresAt <= Date.now())
    throw new Error("Instagram isn't connected. Press “Connect Instagram” at the top of this page.");
  return s.token;
}

/** The newest reels on the connected account. */
export async function latestReels(limit = 24) {
  const data = await graph<{ data: IgMedia[] }>("/me/media", {
    fields: MEDIA_FIELDS,
    limit: String(Math.min(limit * 2, 100)),
    access_token: await token(),
  });
  return data.data.filter(isReel).slice(0, limit);
}

/** One reel by Instagram's id (only works for the connected account's own posts). */
export async function reelById(id: string) {
  if (!/^\d{1,30}$/.test(id)) throw new Error("Unknown Instagram reel.");
  const m = await graph<IgMedia>(`/${id}`, { fields: MEDIA_FIELDS, access_token: await token() });
  if (!isReel(m)) throw new Error("That Instagram post isn't a reel or video.");
  return m;
}

/** Finds a reel on the connected account from its link code (looks through the newest 300 posts). */
export async function reelByCode(code: string) {
  const access = await token();
  let after: string | undefined;
  for (let page = 0; page < 6; page++) {
    const params: Record<string, string> = { fields: MEDIA_FIELDS, limit: "50", access_token: access };
    if (after) params.after = after;
    const res = await graph<{ data: IgMedia[]; paging?: { cursors?: { after?: string }; next?: string } }>(
      "/me/media",
      params
    );
    const hit = res.data.find((m) => reelCode(m.permalink) === code);
    if (hit) return isReel(hit) ? hit : null;
    if (!res.paging?.next || !res.paging.cursors?.after) break;
    after = res.paging.cursors.after;
  }
  return null;
}

/** The connected account's username, if any (no network call). */
export async function connectedUsername() {
  const s = await read();
  return s.token ? s.username : undefined;
}

// ───────────── HTTP ─────────────

/** An Instagram API error, with Meta's error code (190 = key no longer valid, 100 = bad request). */
class GraphError extends Error {
  constructor(message: string, readonly code?: number) {
    super(message);
  }
}

async function graph<T>(path: string, params: Record<string, string>): Promise<T> {
  const url = new URL(GRAPH + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  let res: Response;
  try {
    res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(20_000) });
  } catch {
    throw new GraphError("Instagram didn't answer. Please try again in a minute.");
  }
  const body = (await res.json().catch(() => ({}))) as T & {
    error?: { message?: string; code?: number; error_subcode?: number; fbtrace_id?: string };
  };
  if (!res.ok || body.error) {
    // Messages from Instagram never contain the key, so they are safe to show and log.
    const e = body.error;
    if (e?.code === 190) throw new GraphError("Instagram no longer accepts the connection. Press “Reconnect Instagram”.", 190);
    const ref = e ? ` (code ${e.code ?? "?"}${e.error_subcode ? `/${e.error_subcode}` : ""}${e.fbtrace_id ? `, trace ${e.fbtrace_id}` : ""})` : "";
    throw new GraphError(e?.message ? `Instagram: ${e.message}${ref}` : `Instagram request failed (${res.status}).`, e?.code);
  }
  return body;
}
