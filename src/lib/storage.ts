import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { destroyImage, destroyVideo } from "./cloudinary";

// ─────────────────────────────────────────────────────────────────────────────
// All admin-panel content: projects, reels, blog posts, admin sign-ins, the Instagram connection.
//
// Where it is kept depends on where the site runs:
//
//   On Firebase App Hosting (the live site, STORAGE=firestore in apphosting.yaml): in Firestore,
//   collection `store`, one document per item. The server there has no disk that keeps files,
//   it is restarted whenever it has been idle.
//
//   Anywhere else (`next dev`, `next build`, `npm start` on your computer): plain files in STORAGE_DIR:
//     storage/
//       projects.json        project details
//       reels.json           Instagram reels (max 15)
//       publications.json    press/publication features
//       blog/<slug>.md       one text file per blog post
//       instagram.json       the Instagram connection (login key) - private, git-ignored
//       admin-sessions.json, admin-log.json   admin sign-ins - private, git-ignored
//
// Both use the same names: "reels.json" is the file storage/reels.json or the Firestore document
// for key "reels.json"; a blog post is "blog/<slug>.md" either way. The first time the live site
// starts with an empty Firestore, it copies projects, reels and blog posts from the storage/ files
// that were deployed with it (seedFirestore below). After that, Firestore is the only copy.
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

// ---------- Firestore ----------

type Firestore = import("@google-cloud/firestore").Firestore;
type Doc = { key: string; value: string; updatedAt: number };

const COLLECTION = "store";
/** Public content copied from the deployed storage/ files the first time Firestore is used. */
const SEED_JSON = ["projects.json", "reels.json", "publications.json"];
const SEED_DIRS = ["blog"];
const SEED_MARKER = "_meta/seeded";

let firestorePromise: Promise<Firestore> | null = null;

/** Firestore on the live site; null everywhere else (files are used then). */
function firestore(): Promise<Firestore> | null {
  if (process.env.STORAGE?.trim().toLowerCase() !== "firestore") return null;
  firestorePromise ??= (async () => {
    const { Firestore } = await import("@google-cloud/firestore");
    // On App Hosting the project and login come from the server's own Google account.
    const db = new Firestore({ ignoreUndefinedProperties: true });
    await seedFirestore(db);
    return db;
  })().catch((e) => {
    firestorePromise = null; // try again on the next request
    throw e;
  });
  return firestorePromise;
}

/** Document ids can't contain "/", so keys are stored URL-encoded ("blog%2Fpost.md"). */
function docRef(db: Firestore, key: string) {
  return db.collection(COLLECTION).doc(encodeURIComponent(key));
}

async function fsGet(db: Firestore, key: string) {
  const snap = await docRef(db, key).get();
  return snap.exists ? (snap.get("value") as string) : null;
}

async function fsSet(db: Firestore, key: string, value: string) {
  await docRef(db, key).set({ key, value, updatedAt: Date.now() } satisfies Doc);
}

/** First start on an empty Firestore: copy the public content deployed with the site. Runs once ever. */
async function seedFirestore(db: Firestore) {
  const marker = docRef(db, SEED_MARKER);
  if ((await marker.get()).exists) return;
  const docs: Doc[] = [];
  for (const name of SEED_JSON) {
    const value = await readFile(inside(name), "utf8").catch(() => null);
    if (value !== null) docs.push({ key: name, value, updatedAt: Date.now() });
  }
  for (const dir of SEED_DIRS) {
    const names = await readdir(inside(dir)).catch(() => [] as string[]);
    for (const n of names.filter((n) => n.endsWith(".md"))) {
      docs.push({ key: `${dir}/${n}`, value: await readFile(inside(dir, n), "utf8"), updatedAt: Date.now() });
    }
  }
  // create() fails if the document exists, so two servers starting at once can't overwrite edits.
  await db.runTransaction(async (tx) => {
    if ((await tx.get(marker)).exists) return;
    for (const d of docs) tx.set(docRef(db, d.key), d);
    tx.create(marker, { key: SEED_MARKER, value: String(docs.length), updatedAt: Date.now() } satisfies Doc);
  });
  console.log(`Firestore: copied ${docs.length} item(s) from storage/ (first start).`);
}

/** Same rules as `inside()`: a plain relative name, never outside the store. */
function storeKey(...parts: string[]) {
  const key = parts.join("/");
  if (!key || key.split("/").some((p) => !p || p === "." || p === "..")) throw new Error("Invalid storage path");
  return key;
}

// ---------- JSON collections ----------

export async function readJson<T>(name: string, fallback: T): Promise<T> {
  const fs = firestore();
  if (fs) {
    const value = await fsGet(await fs, storeKey(name));
    return value === null ? fallback : (JSON.parse(value) as T);
  }
  try {
    return JSON.parse(await readFile(inside(name), "utf8")) as T;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw e;
  }
}

/** Read-modify-write under a lock. `fn` returns the new value (or throws to abort). */
export async function updateJson<T>(name: string, fallback: T, fn: (current: T) => T | Promise<T>) {
  const fs = firestore();
  if (fs) {
    // A transaction: if someone else saves in between, Firestore re-runs it on the new content.
    const db = await fs;
    const key = storeKey(name);
    const ref = docRef(db, key);
    return db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const next = await fn(snap.exists ? (JSON.parse(snap.get("value")) as T) : fallback);
      tx.set(ref, { key, value: JSON.stringify(next, null, 2), updatedAt: Date.now() } satisfies Doc);
      return next;
    });
  }
  return withLock(name, async () => {
    const next = await fn(await readJson(name, fallback));
    await writeAtomic(inside(name), JSON.stringify(next, null, 2));
    return next;
  });
}

// ---------- Text files (blog posts) ----------

export async function listText(dir: string) {
  const fs = firestore();
  if (fs) {
    const prefix = `${storeKey(dir)}/`;
    const snap = await (await fs)
      .collection(COLLECTION)
      .where("key", ">=", prefix)
      .where("key", "<", `${prefix}\uffff`)
      .select("key")
      .get();
    return snap.docs
      .map((d) => (d.get("key") as string).slice(prefix.length))
      .filter((n) => !n.includes("/") && n.endsWith(".md"));
  }
  try {
    const names = await readdir(inside(dir));
    return names.filter((n) => n.endsWith(".md"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}

export async function readText(dir: string, name: string) {
  const fs = firestore();
  if (fs) return fsGet(await fs, storeKey(dir, name));
  try {
    return await readFile(inside(dir, name), "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}

export async function writeText(dir: string, name: string, data: string) {
  const fs = firestore();
  if (fs) return fsSet(await fs, storeKey(dir, name), data);
  const file = inside(dir, name);
  return withLock(file, () => writeAtomic(file, data));
}

export async function deleteText(dir: string, name: string) {
  const fs = firestore();
  if (fs) {
    await docRef(await fs, storeKey(dir, name)).delete();
    return;
  }
  await rm(inside(dir, name), { force: true });
}

// ---------- Uploaded images ----------
//
// New uploads go to Cloudinary (see src/lib/cloudinary.ts). Images uploaded before the switch
// live in uploads/ and are still served at /media/... until they are moved with
// `npm run migrate:cloudinary`.

/** Deletes an uploaded image (or a reel video copied from Instagram): Cloudinary URLs on Cloudinary, old /media/... files from disk.
 *  Anything else (e.g. built-in /images/...) is left alone. */
export async function deleteImage(url: string | undefined) {
  if (!url) return;
  if (url.startsWith("https://res.cloudinary.com/")) return url.includes("/video/upload/") ? destroyVideo(url) : destroyImage(url);
  if (!url.startsWith("/media/") || firestore()) return;
  const rel = url.slice("/media/".length).split("/");
  await rm(inside("uploads", ...rel), { force: true });
}

/** Reads an uploaded image for the /media route. Returns null if missing. */
export async function readImage(parts: string[]) {
  if (firestore()) return null; // no old upload files on the live site: everything is on Cloudinary there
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
