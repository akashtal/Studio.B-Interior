import "server-only";
import { createHash } from "node:crypto";

// ─────────────────────────────────────────────────────────────────────────────
// Cloudinary: where every image uploaded in the admin panel is stored.
//
// How an upload works:
//   1. The admin picks an image. The browser asks the server (getUploadSignature, admin only)
//      for a one-off signature.
//   2. The browser sends the file straight to Cloudinary with that signature. The file never
//      passes through this server, so host request-size limits (e.g. Vercel's 4.5 MB) don't apply.
//   3. The form is saved with the Cloudinary URL. The server checks the URL belongs to this
//      Cloudinary account (isCloudinaryUrl) before storing it.
//
// Needs three values in .env (Cloudinary dashboard → Settings → API Keys):
//   CLOUDINARY_CLOUD_NAME=...
//   CLOUDINARY_API_KEY=...
//   CLOUDINARY_API_SECRET=...     (secret: never exposed to the browser)
// Optional: CLOUDINARY_FOLDER=studio-b   (top folder for this site's uploads)
// ─────────────────────────────────────────────────────────────────────────────

export type UploadFolder = "projects" | "reels" | "blog" | "publications";

/** Formats Cloudinary will accept for this site; anything else is refused at upload. */
export const ALLOWED_FORMATS = "jpg,jpeg,png,webp,avif";

export function cloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim() ?? "";
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() ?? "";
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() ?? "";
  const folder = (process.env.CLOUDINARY_FOLDER?.trim() || "studio-b").replace(/^\/+|\/+$/g, "");
  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret, folder };
}

export const NOT_CONFIGURED =
  "Image uploads aren't set up yet: add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET to .env, then restart the site.";

/** Cloudinary's signature: SHA-1 of the sorted params joined as a query string, plus the secret. */
function sign(params: Record<string, string | number>, apiSecret: string) {
  const payload = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(payload + apiSecret).digest("hex");
}

/** Everything the browser needs for one signed upload into <CLOUDINARY_FOLDER>/<folder>. */
export function uploadSignature(folder: UploadFolder) {
  const cfg = cloudinaryConfig();
  if (!cfg) throw new Error(NOT_CONFIGURED);
  const params = {
    allowed_formats: ALLOWED_FORMATS,
    folder: `${cfg.folder}/${folder}`,
    timestamp: Math.floor(Date.now() / 1000),
  };
  return {
    url: `https://api.cloudinary.com/v1_1/${cfg.cloudName}/image/upload`,
    apiKey: cfg.apiKey,
    signature: sign(params, cfg.apiSecret),
    ...params,
  };
}

const deliveryPrefix = (cloudName: string) => `https://res.cloudinary.com/${cloudName}/image/upload/`;

/** True only for an image URL on this site's own Cloudinary account (no query string, no odd characters). */
export function isCloudinaryUrl(url: string | undefined): url is string {
  const cfg = cloudinaryConfig();
  if (!cfg || !url) return false;
  const prefix = deliveryPrefix(cfg.cloudName);
  return url.startsWith(prefix) && /^[\w\-./]+$/.test(url.slice(prefix.length)) && !url.includes("..");
}

/** ".../image/upload/v1712345678/studio-b/projects/abc.jpg" → "studio-b/projects/abc" */
function publicIdOf(url: string, cloudName: string) {
  const rest = url
    .slice(deliveryPrefix(cloudName).length)
    .replace(/^v\d+\//, "");
  return rest.replace(/\.[a-z0-9]+$/i, "");
}

/** Deletes an image from Cloudinary. Failures are logged, never thrown: a leftover file is harmless. */
export async function destroyImage(url: string) {
  const cfg = cloudinaryConfig();
  if (!cfg || !isCloudinaryUrl(url)) return;
  await destroy("image", publicIdOf(url, cfg.cloudName));
}

// ───────────── Copies made by the server (Instagram reels) ─────────────
//
// When a reel is added from Instagram, the server asks Cloudinary to fetch the reel's cover image
// and video straight from Instagram's CDN (the file never passes through this server). After that
// the website plays its own copy, so it keeps working even if Instagram's links expire.

const videoPrefix = (cloudName: string) => `https://res.cloudinary.com/${cloudName}/video/upload/`;

/** True only for a video URL on this site's own Cloudinary account. */
export function isCloudinaryVideoUrl(url: string | undefined): url is string {
  const cfg = cloudinaryConfig();
  if (!cfg || !url) return false;
  const prefix = videoPrefix(cfg.cloudName);
  return url.startsWith(prefix) && /^[\w\-./]+$/.test(url.slice(prefix.length)) && !url.includes("..");
}

/** Has Cloudinary download `sourceUrl` into <CLOUDINARY_FOLDER>/<folder>. Returns the new file's URL. */
export async function uploadFromUrl(sourceUrl: string, kind: "image" | "video", folder: UploadFolder) {
  const cfg = cloudinaryConfig();
  if (!cfg) throw new Error(NOT_CONFIGURED);
  const params: Record<string, string | number> = {
    folder: `${cfg.folder}/${folder}`,
    timestamp: Math.floor(Date.now() / 1000),
  };
  if (kind === "image") params.allowed_formats = ALLOWED_FORMATS;
  const body = new URLSearchParams({
    ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])),
    file: sourceUrl,
    api_key: cfg.apiKey,
    signature: sign(params, cfg.apiSecret),
  });
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cfg.cloudName}/${kind}/upload`, {
    method: "POST",
    body,
    cache: "no-store",
    // Videos can take a while: Cloudinary downloads and processes the whole file first.
    signal: AbortSignal.timeout(kind === "video" ? 180_000 : 60_000),
  });
  const data = (await res.json().catch(() => ({}))) as { secure_url?: string; error?: { message?: string } };
  if (!res.ok || !data.secure_url) throw new Error(`Cloudinary: ${data.error?.message ?? `upload failed (${res.status})`}`);
  return data.secure_url;
}

/** Deletes a video from Cloudinary. Like destroyImage, never throws. */
export async function destroyVideo(url: string) {
  const cfg = cloudinaryConfig();
  if (!cfg || !isCloudinaryVideoUrl(url)) return;
  const publicId = url.slice(videoPrefix(cfg.cloudName).length).replace(/^v\d+\//, "").replace(/\.[a-z0-9]+$/i, "");
  await destroy("video", publicId);
}

async function destroy(kind: "image" | "video", publicId: string) {
  const cfg = cloudinaryConfig();
  if (!cfg) return;
  const params = { invalidate: "true", public_id: publicId, timestamp: Math.floor(Date.now() / 1000) };
  const body = new URLSearchParams({
    ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])),
    api_key: cfg.apiKey,
    signature: sign(params, cfg.apiSecret),
  });
  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cfg.cloudName}/${kind}/destroy`, { method: "POST", body });
    if (!res.ok) console.error("Cloudinary delete failed", res.status, await res.text());
  } catch (e) {
    console.error("Cloudinary delete failed", e);
  }
}
