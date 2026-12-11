// Moves images uploaded before the switch to Cloudinary (storage/uploads/..., shown at /media/...)
// onto Cloudinary, and updates projects.json, reels.json and the blog posts to the new URLs.
//
//   npm run migrate:cloudinary
//
// Safe to run more than once: only /media/... links are changed. The old files are left in
// storage/uploads/ so nothing is lost; delete that folder once the site looks right.
// Restart the site afterwards so it reads the updated files.

import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const cloud = process.env.CLOUDINARY_CLOUD_NAME?.trim();
const key = process.env.CLOUDINARY_API_KEY?.trim();
const secret = process.env.CLOUDINARY_API_SECRET?.trim();
const top = (process.env.CLOUDINARY_FOLDER?.trim() || "studio-b").replace(/^\/+|\/+$/g, "");
if (!cloud || !key || !secret) {
  console.error("Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET to .env first.");
  process.exit(1);
}

const storage = path.resolve(process.env.STORAGE_DIR?.trim() || "storage");
const MIME = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" };

// Files that can contain /media/... links.
const files = ["projects.json", "reels.json"].map((f) => path.join(storage, f));
try {
  for (const f of await readdir(path.join(storage, "blog"))) if (f.endsWith(".md")) files.push(path.join(storage, "blog", f));
} catch {}

const texts = new Map();
for (const f of files) {
  try {
    texts.set(f, await readFile(f, "utf8"));
  } catch {}
}

const links = new Set();
for (const t of texts.values()) for (const m of t.matchAll(/\/media\/(projects|reels|blog)\/[\w.-]+/g)) links.add(m[0]);
if (links.size === 0) {
  console.log("Nothing to move: no /media/ images are in use.");
  process.exit(0);
}

const sign = (params) =>
  createHash("sha1")
    .update(Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&") + secret)
    .digest("hex");

const moved = new Map();
for (const link of links) {
  const [, , folder, name] = link.split("/");
  const ext = name.split(".").pop().toLowerCase();
  let data;
  try {
    data = await readFile(path.join(storage, "uploads", folder, name));
  } catch {
    console.warn(`Skipped ${link}: file not found in storage/uploads.`);
    continue;
  }
  const params = { folder: `${top}/${folder}`, timestamp: Math.floor(Date.now() / 1000) };
  const body = new FormData();
  body.append("file", new Blob([data], { type: MIME[ext] ?? "application/octet-stream" }), name);
  body.append("api_key", key);
  body.append("folder", params.folder);
  body.append("timestamp", String(params.timestamp));
  body.append("signature", sign(params));
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.secure_url) {
    console.error(`Failed ${link}: ${json.error?.message ?? res.status}`);
    continue;
  }
  moved.set(link, json.secure_url);
  console.log(`Moved ${link} → ${json.secure_url}`);
}

for (const [file, text] of texts) {
  let next = text;
  for (const [from, to] of moved) next = next.split(from).join(to);
  if (next !== text) {
    await writeFile(file, next, "utf8");
    console.log(`Updated ${path.relative(storage, file)}`);
  }
}
console.log(`\nDone: ${moved.size} of ${links.size} images moved. Restart the site to see the change.`);
