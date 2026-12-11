import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { destroyImage } from "./cloudinary";

// ─────────────────────────────────────────────────────────────────────────────
// All admin-panel content lives in plain files - no database.
//
//   storage/
//     projects.json        project details
//     reels.json           Instagram reels (max 10)
//     blog/<slug>.md       one text file per blog post
//     uploads/             images uploaded before the move to Cloudinary (served at /media/...)
//
// The folder sits OUTSIDE the code (and is git-ignored) so redeploying new code never
// wipes what the admin added. Set STORAGE_DIR in .env to keep it somewhere else.
// Uploaded images are stored on Cloudinary (src/lib/cloudinary.ts); only their URLs are kept here.
// ─────────────────────────────────────────────────────────────────────────────

// The storage folder is only known at runtime, so tell the bundler not to trace it.
export const STORAGE_DIR = path.resolve(
  /*turbopackIgnore: true*/ process.env.STORAGE_DIR?.trim() || path.join(/*turbopackIgnore: true*/ process.cwd(), "storage")
);
const UPLOADS = path.join(STORAGE_DIR, "uploads");

export const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};

/** Resolves a path inside STORAGE_DIR and refuses anything that escapes it. */
function inside(...parts: string[]) {
  const p = path.resolve(STORAGE_DIR, ...parts);
  if (p !== STORAGE_DIR && !p.startsWith(STORAGE_DIR + path.sep)) throw new Error("Invalid storage path");
  return p;
}

// One write at a time per file, so two quick saves can't interleave.
const locks = new Map<string, Promise<unknown>>();
async function withLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const prev = locks.get(key) ?? Promise.resolve();
  const next = prev.then(fn, fn);
  locks.set(key, next.catch(() => {}));
  return next;
}

/** Write to a temp file then rename, so a crash never leaves a half-written file. */
async function writeAtomic(file: string, data: string) {
  await mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${randomBytes(4).toString("hex")}.tmp`;
  await writeFile(tmp, data, "utf8");
  await rename(tmp, file);
}

// ---------- JSON collections ----------

export async function readJson<T>(name: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(inside(name), "utf8")) as T;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw e;
  }
}

/** Read-modify-write under a lock. `fn` returns the new value (or throws to abort). */
export async function updateJson<T>(name: string, fallback: T, fn: (current: T) => T | Promise<T>) {
  return withLock(name, async () => {
    const next = await fn(await readJson(name, fallback));
    await writeAtomic(inside(name), JSON.stringify(next, null, 2));
    return next;
  });
}

// ---------- Text files (blog posts) ----------

export async function listText(dir: string) {
  try {
    const names = await readdir(inside(dir));
    return names.filter((n) => n.endsWith(".md"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}

export async function readText(dir: string, name: string) {
  try {
    return await readFile(inside(dir, name), "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}

export async function writeText(dir: string, name: string, data: string) {
  const file = inside(dir, name);
  return withLock(file, () => writeAtomic(file, data));
}

export async function deleteText(dir: string, name: string) {
  await rm(inside(dir, name), { force: true });
}

// ---------- Uploaded images ----------
//
// New uploads go to Cloudinary (see src/lib/cloudinary.ts). Images uploaded before the switch
// live in uploads/ and are still served at /media/... until they are moved with
// `npm run migrate:cloudinary`.

/** Deletes an uploaded image: Cloudinary URLs on Cloudinary, old /media/... files from disk.
 *  Anything else (e.g. built-in /images/...) is left alone. */
export async function deleteImage(url: string | undefined) {
  if (!url) return;
  if (url.startsWith("https://res.cloudinary.com/")) return destroyImage(url);
  if (!url.startsWith("/media/")) return;
  const rel = url.slice("/media/".length).split("/");
  await rm(inside("uploads", ...rel), { force: true });
}

/** Reads an uploaded image for the /media route. Returns null if missing. */
export async function readImage(parts: string[]) {
  if (parts.length !== 2 || parts.some((p) => !/^[\w.-]+$/.test(p) || p.startsWith("."))) return null;
  const ext = parts[1].split(".").pop()?.toLowerCase() ?? "";
  const type = MIME_BY_EXT[ext];
  if (!type) return null;
  try {
    const data = await readFile(path.join(UPLOADS, parts[0], parts[1]));
    return { data, type };
  } catch {
    return null;
  }
}
