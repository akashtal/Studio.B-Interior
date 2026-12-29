"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { checkLogin, endAllSessions, endSession, isAdmin, recordLogin, startSession } from "@/lib/auth";
import { sendEmail } from "@/lib/mailer";
import { site } from "@/lib/site";
import { autoExcerpt, parsePost, serializePost, slugify, type Post } from "@/lib/blog";
import { TAGS } from "@/lib/content";
import {
  NOT_CONFIGURED,
  cloudinaryConfig,
  isCloudinaryUrl,
  uploadFromUrl,
  uploadSignature,
  type UploadFolder,
} from "@/lib/cloudinary";
import { disconnect, instagramStatus, reelByCode, reelById, type IgMedia } from "@/lib/instagram";
import { MAX_GALLERY, categories, reservedProjectSlugs, seedProjects, type Category, type Project, type ProjectImage } from "@/lib/projects";
import { MAX_PUBLICATIONS, seedPublications, type Publication } from "@/lib/publications";
import { MAX_REELS, reelCode, seedReels, type Reel } from "@/lib/reels";
import { deleteImage, deleteText, listText, readJson, readText, updateJson, writeText } from "@/lib/storage";

export type FormState = {
  ok?: boolean;
  error?: string;
  message?: string;
  /** Submitted values, so fields can be refilled after an error. */
  values?: Record<string, string>;
  at?: number;
};

const str = (fd: FormData, k: string, max = 200) => String(fd.get(k) ?? "").trim().slice(0, max);
const int = (fd: FormData, k: string) => {
  const n = Number.parseInt(String(fd.get(k) ?? ""), 10);
  return Number.isFinite(n) && n > 0 && n < 20000 ? n : undefined;
};
const fail = (error: string, values?: Record<string, string>): FormState => ({ error, values, at: Date.now() });
const done = (message: string): FormState => ({ ok: true, message, at: Date.now() });

/** For actions behind a plain form (delete buttons): no session -> back to the login page. */
async function guard() {
  if (!(await isAdmin())) redirect("/admin/login");
}

// ───────────────────────── Image uploads (Cloudinary) ─────────────────────────

export type UploadSignature =
  | { error: string }
  | ({ error?: undefined } & ReturnType<typeof uploadSignature>);

/** Signs one direct browser → Cloudinary upload. Admin only; see src/lib/cloudinary.ts. */
export async function getUploadSignature(folder: UploadFolder): Promise<UploadSignature> {
  if (!(await isAdmin())) return { error: "Your session has expired. Please log in again." };
  if (!["projects", "reels", "blog", "publications"].includes(folder)) return { error: "Unknown upload folder." };
  try {
    return uploadSignature(folder);
  } catch (e) {
    return { error: (e as Error).message };
  }
}

/** An image the admin uploaded with ImageField: hidden fields `<name>` (URL), `<name>Width`, `<name>Height`.
 *  Returns undefined when no new image was chosen; throws if the URL isn't on this site's Cloudinary. */
function uploadedImage(fd: FormData, name: string) {
  const src = str(fd, name, 500);
  if (!src) return undefined;
  if (!isCloudinaryUrl(src))
    throw new Error(cloudinaryConfig() ? "That image upload wasn't recognised. Please choose the image again." : NOT_CONFIGURED);
  return { src, width: int(fd, `${name}Width`), height: int(fd, `${name}Height`) };
}

// ───────────────────────── Login ─────────────────────────

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS_PER_IP = 5;
// The IP address comes from request headers, which an attacker can fake to get a fresh 5 tries each time.
// So there is also a site-wide limit: after this many failures in 15 minutes, all logins pause.
const MAX_FAILS_TOTAL = 20;
const fails = new Map<string, number[]>();
let allFails: number[] = [];

/** The visitor's address as reported by the server's own proxy (nginx sets x-real-ip; others append to x-forwarded-for). */
function clientIp(h: Headers) {
  const real = h.get("x-real-ip")?.trim();
  const forwarded = h.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  return (real || forwarded || "local").slice(0, 64);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function login(_prev: FormState, fd: FormData): Promise<FormState> {
  const h = await headers();
  const ip = clientIp(h);
  const agent = h.get("user-agent") ?? "";
  const now = Date.now();
  allFails = allFails.filter((t) => now - t < WINDOW_MS);
  const recent = (fails.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_FAILS_PER_IP) return fail("Too many attempts. Please wait 15 minutes and try again.");
  if (allFails.length >= MAX_FAILS_TOTAL)
    return fail("Login is paused for 15 minutes after too many failed attempts. Please try again later.");

  const user = str(fd, "username", 100);
  const pass = String(fd.get("password") ?? "").slice(0, 200);
  const code = str(fd, "code", 12);
  if (!(await checkLogin(user, pass, code))) {
    fails.set(ip, [...recent, now]);
    allFails.push(now);
    if (fails.size > 5000) fails.clear(); // memory guard against address-spraying
    await recordLogin({ at: now, ok: false, ip, agent });
    await sleep(700); // slows down guessing
    return fail("Wrong username, password or code.", { username: user });
  }
  fails.delete(ip);
  await startSession({ ip, agent });
  await recordLogin({ at: now, ok: true, ip, agent });
  after(() => loginAlert(ip, agent, now));
  redirect("/admin");
}

/** Emails the studio after each successful sign-in on the live site, so an unknown one is noticed.
 *  Off in development, or anywhere with ADMIN_LOGIN_ALERTS=off. */
async function loginAlert(ip: string, agent: string, at: number) {
  if (process.env.NODE_ENV !== "production" || process.env.ADMIN_LOGIN_ALERTS?.trim().toLowerCase() === "off") return;
  const when = new Date(at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
  const esc = (t: string) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const lines = [
    `Someone signed in to the ${site.name} admin panel.`,
    `Time: ${when} (IST)`,
    `IP address: ${ip}`,
    `Browser: ${agent || "unknown"}`,
    "If this wasn't you, change ADMIN_PASSWORD_HASH and ADMIN_SESSION_SECRET on the server right away; that signs everyone out.",
  ];
  await sendEmail({
    fromName: `${site.name} website`,
    to: process.env.CONTACT_TO?.trim() || site.email,
    replyTo: { name: site.name, email: site.email },
    subject: `New sign-in to the ${site.name} admin panel`,
    text: lines.join("\n\n"),
    html: lines.map((l) => `<p>${esc(l)}</p>`).join(""),
  }).catch(() => undefined);
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

/** Ends every admin session on every device, including this one. */
export async function logoutEverywhere() {
  await guard();
  await endAllSessions();
  redirect("/admin/login");
}

// ───────────────────────── Blog ─────────────────────────

export async function savePost(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!(await isAdmin())) return fail("Your session has expired. Please log in again.");

  const values = {
    title: str(fd, "title", 160),
    excerpt: str(fd, "excerpt", 300),
    category: str(fd, "category", 60),
    subtitle: str(fd, "subtitle", 200),
    byline: str(fd, "byline", 120),
    imageTag: str(fd, "imageTag", 40),
    body: String(fd.get("body") ?? "").trim().slice(0, 100_000),
  };
  const editing = str(fd, "slug", 100);
  if (values.title.length < 3) return fail("Please add a title (at least 3 characters).", values);
  if (values.body.length < 20) return fail("The post is too short. Write at least a few sentences.", values);

  let existing: Post | null = null;
  if (editing) {
    existing = parsePost((await readText("blog", `${editing}.md`)) ?? "");
    if (!existing) return fail("That post no longer exists.", values);
  }

  // New post: slug from the title, made unique.
  let slug = existing?.slug ?? slugify(values.title);
  if (!existing) {
    const taken = new Set((await listText("blog")).map((f) => f.replace(/\.md$/, "")));
    const base = slug;
    for (let i = 2; taken.has(slug); i++) slug = `${base}-${i}`;
  }

  let cover = existing?.cover;
  let coverWidth = existing?.coverWidth;
  let coverHeight = existing?.coverHeight;
  let oldCover: string | undefined;
  try {
    const img = uploadedImage(fd, "cover");
    if (img) {
      oldCover = cover;
      cover = img.src;
      coverWidth = img.width;
      coverHeight = img.height;
    } else if (fd.get("removeCover") === "on") {
      oldCover = cover;
      cover = coverWidth = coverHeight = undefined;
    }
  } catch (e) {
    return fail((e as Error).message, values);
  }

  const now = new Date().toISOString();
  const post: Post = {
    slug,
    title: values.title,
    date: existing?.date ?? now,
    updated: existing ? now : undefined,
    excerpt: values.excerpt || autoExcerpt(values.body),
    category: values.category || undefined,
    subtitle: values.subtitle || undefined,
    byline: values.byline || undefined,
    imageTag: values.imageTag || undefined,
    cover,
    coverWidth,
    coverHeight,
    body: values.body,
  };
  await writeText("blog", `${slug}.md`, serializePost(post));
  if (oldCover !== cover) await deleteImage(oldCover);
  updateTag(TAGS.blog);
  redirect(`/admin/blog?saved=${slug}`);
}

export async function deletePost(fd: FormData) {
  await guard();
  const slug = str(fd, "slug", 100);
  if (!/^[a-z0-9-]+$/.test(slug)) return;
  const post = parsePost((await readText("blog", `${slug}.md`)) ?? "");
  await deleteText("blog", `${slug}.md`);
  await deleteImage(post?.cover);
  updateTag(TAGS.blog);
}

// ───────────────────────── Instagram reels ─────────────────────────

export async function addReel(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!(await isAdmin())) return fail("Your session has expired. Please log in again.");

  const values = { url: str(fd, "url", 500), title: str(fd, "title", 120) };
  const code = reelCode(values.url);
  if (!code) return fail("That doesn't look like an Instagram reel link (instagram.com/reel/...).", values);
  let thumb: ReturnType<typeof uploadedImage>;
  try {
    thumb = uploadedImage(fd, "thumbnail");
  } catch (e) {
    return fail((e as Error).message, values);
  }

  const current = await readJson<Reel[]>("reels.json", seedReels);
  if (current.length >= MAX_REELS)
    return fail(`The website already has ${MAX_REELS} reels. Delete one before adding another.`, values);
  if (current.some((r) => reelCode(r.url) === code)) return fail("This reel is already on the website.", values);

  // No thumbnail chosen: take the cover and video from Instagram, if it's connected.
  let media: Partial<Reel> = { poster: thumb?.src };
  let note = "";
  if (!thumb) {
    const ig = await instagramStatus();
    if (!ig.connected) return fail("Please choose a thumbnail image for this reel (or connect Instagram above to fetch it automatically).", values);
    try {
      const m = await reelByCode(code);
      if (!m)
        return fail(
          `This reel wasn't found on @${ig.username ?? "the connected account"} (only its newest 300 posts are searched), so its thumbnail can't be fetched. Please choose a thumbnail image.`,
          values
        );
      const copied = await copyFromInstagram(m);
      media = copied.media;
      note = copied.note;
    } catch (e) {
      return fail((e as Error).message, values);
    }
  }

  try {
    await saveNewReel({ code, title: values.title, ...media });
  } catch (e) {
    await deleteImage(media.video);
    if (!thumb) await deleteImage(media.poster);
    return fail((e as Error).message, values);
  }
  updateTag(TAGS.reels);
  return done(`Reel added. It's now first in the carousel.${note}`);
}

async function saveNewReel(r: { code: string; title?: string } & Partial<Reel>) {
  await updateJson<Reel[]>("reels.json", seedReels, (list) => {
    if (list.length >= MAX_REELS) throw new Error(`The website already has ${MAX_REELS} reels. Delete one first.`);
    if (list.some((x) => reelCode(x.url) === r.code)) throw new Error("This reel is already on the website.");
    const reel: Reel = {
      id: `${r.code}-${Date.now().toString(36)}`,
      url: `https://www.instagram.com/reel/${r.code}/`,
      title: r.title || undefined,
      poster: r.poster,
      video: r.video,
      igId: r.igId,
      createdAt: new Date().toISOString(),
    };
    return [reel, ...list];
  });
}

// ───────────────────────── Reels from the Instagram connection ─────────────────────────

/**
 * Copies a reel's cover image and video from Instagram to Cloudinary. The video is skipped when
 * Instagram doesn't provide it (some reels with licensed music) or Cloudinary refuses it (e.g. too
 * large for the plan); the reel then plays in Instagram's own player, as before.
 */
async function copyFromInstagram(m: IgMedia, need: { poster?: boolean; video?: boolean } = { poster: true, video: true }) {
  if (need.poster && !m.thumbnail_url) throw new Error("Instagram didn't provide a cover image for this reel. Please choose a thumbnail image.");
  const [poster, video] = await Promise.allSettled([
    need.poster && m.thumbnail_url ? uploadFromUrl(m.thumbnail_url, "image", "reels") : Promise.resolve(undefined),
    need.video && m.media_url ? uploadFromUrl(m.media_url, "video", "reels") : Promise.resolve(undefined),
  ]);
  if (poster.status === "rejected") {
    if (video.status === "fulfilled") await deleteImage(video.value);
    throw poster.reason;
  }
  let note = "";
  if (need.video && !m.media_url)
    note = " Instagram doesn't share this reel's video file (often because of licensed music), so it plays in Instagram's player.";
  else if (video.status === "rejected") {
    console.error("Reel video copy failed", video.reason);
    note = ` The video couldn't be copied (${(video.reason as Error).message}), so it plays in Instagram's player.`;
  }
  return {
    media: { poster: poster.value, video: video.status === "fulfilled" ? video.value : undefined, igId: m.id },
    note,
  };
}

/** First line of an Instagram caption, without hashtags, as a short title. */
function titleFromCaption(caption?: string) {
  const line = (caption ?? "").split("\n").map((l) => l.replace(/#[\p{L}\p{N}_]+/gu, "").trim()).find(Boolean) ?? "";
  return line.length > 80 ? `${line.slice(0, 77).replace(/\s+\S*$/, "")}…` : line;
}

/** "Add to website" on a reel in the Instagram list. */
export async function addReelFromInstagram(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!(await isAdmin())) return fail("Your session has expired. Please log in again.");
  try {
    const m = await reelById(str(fd, "igId", 40));
    const code = reelCode(m.permalink);
    if (!code) return fail("Instagram returned an unexpected link for this reel.");
    const current = await readJson<Reel[]>("reels.json", seedReels);
    if (current.length >= MAX_REELS)
      return fail(`The website already has ${MAX_REELS} reels. Delete one before adding another.`);
    if (current.some((r) => reelCode(r.url) === code)) return fail("This reel is already on the website.");

    const { media, note } = await copyFromInstagram(m);
    try {
      await saveNewReel({ code, title: titleFromCaption(m.caption), ...media });
    } catch (e) {
      await deleteImage(media.video);
      await deleteImage(media.poster);
      throw e;
    }
    updateTag(TAGS.reels);
    return done(`Reel added. It's now first in the carousel.${note}`);
  } catch (e) {
    return fail((e as Error).message);
  }
}

/** Fills in missing thumbnails and videos for reels already on the website, from Instagram. */
export async function fillReelsFromInstagram(): Promise<FormState> {
  if (!(await isAdmin())) return fail("Your session has expired. Please log in again.");
  const reels = await readJson<Reel[]>("reels.json", seedReels);
  const todo = reels.filter((r) => !r.poster || !r.video);
  if (todo.length === 0) return done("Every reel already has a thumbnail and video.");

  let filled = 0;
  const skipped: string[] = [];
  try {
    for (const r of todo) {
      const label = r.title ?? reelCode(r.url) ?? r.id;
      const m = await reelByCode(reelCode(r.url) ?? "");
      if (!m || (r.poster && !m.media_url)) {
        skipped.push(label);
        continue;
      }
      const { media } = await copyFromInstagram(m, { poster: !r.poster, video: !r.video });
      if (!media.poster && !media.video) {
        skipped.push(label);
        continue;
      }
      let stale = true;
      await updateJson<Reel[]>("reels.json", seedReels, (list) =>
        list.map((x) => {
          if (x.id !== r.id) return x;
          stale = false;
          return { ...x, poster: x.poster ?? media.poster, video: x.video ?? media.video, igId: m.id };
        })
      );
      if (stale) {
        // Deleted meanwhile: don't leave the copies behind.
        await deleteImage(media.poster);
        await deleteImage(media.video);
      } else filled++;
    }
  } catch (e) {
    if (filled) updateTag(TAGS.reels);
    return fail(`${filled ? `Filled in ${filled} reel(s), then stopped: ` : ""}${(e as Error).message}`);
  }
  if (filled) updateTag(TAGS.reels);
  const rest = skipped.length
    ? ` Not possible for: ${skipped.join(", ")} (not on the connected account, or Instagram doesn't share the video).`
    : "";
  return done(`Filled in ${filled} reel(s).${rest}`);
}

export async function disconnectInstagram() {
  await guard();
  await disconnect();
  redirect("/admin/reels?ig=disconnected");
}

/** Edit an existing reel: link, title and/or thumbnail. The reel keeps its place in the carousel. */
export async function updateReel(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!(await isAdmin())) return fail("Your session has expired. Please log in again.");

  const id = str(fd, "id", 100);
  const values = { url: str(fd, "url", 500), title: str(fd, "title", 120) };
  const code = reelCode(values.url);
  if (!code) return fail("That doesn't look like an Instagram reel link (instagram.com/reel/...).", values);

  const current = await readJson<Reel[]>("reels.json", seedReels);
  if (!current.some((r) => r.id === id)) return fail("This reel no longer exists. It may have been deleted.", values);
  if (current.some((r) => r.id !== id && reelCode(r.url) === code))
    return fail("Another reel on the website already uses this link.", values);

  // New thumbnail is optional when editing; without one the current thumbnail stays.
  let newPoster: string | undefined;
  try {
    newPoster = uploadedImage(fd, "thumbnail")?.src;
  } catch (e) {
    return fail((e as Error).message, values);
  }

  // A different reel link: the copied video (and Instagram id) belonged to the old reel.
  const before = current.find((r) => r.id === id)!;
  const linkChanged = reelCode(before.url) !== code;
  let fetched: Partial<Reel> = {};
  if (linkChanged && (await instagramStatus()).connected) {
    try {
      const m = await reelByCode(code);
      if (m) fetched = (await copyFromInstagram(m, { poster: !newPoster, video: true })).media;
    } catch (e) {
      console.error("Reel refresh from Instagram failed", e);
    }
  }

  const replaced: (string | undefined)[] = [];
  try {
    await updateJson<Reel[]>("reels.json", seedReels, (list) => {
      const i = list.findIndex((r) => r.id === id);
      if (i === -1) throw new Error("This reel no longer exists. It may have been deleted.");
      const r = list[i];
      const poster = newPoster ?? fetched.poster ?? r.poster;
      const video = linkChanged ? fetched.video : r.video;
      if (poster !== r.poster) replaced.push(r.poster);
      if (video !== r.video) replaced.push(r.video);
      const next = [...list];
      next[i] = {
        ...r,
        url: `https://www.instagram.com/reel/${code}/`,
        title: values.title || undefined,
        poster,
        video,
        igId: linkChanged ? fetched.igId : r.igId,
      };
      return next;
    });
  } catch (e) {
    await deleteImage(fetched.poster);
    await deleteImage(fetched.video);
    return fail((e as Error).message, values);
  }
  for (const url of replaced) await deleteImage(url);
  updateTag(TAGS.reels);
  redirect("/admin/reels?saved=1");
}

export async function deleteReel(fd: FormData) {
  await guard();
  const id = str(fd, "id", 100);
  let removed: Reel | undefined;
  await updateJson<Reel[]>("reels.json", seedReels, (list) => {
    removed = list.find((r) => r.id === id);
    return list.filter((r) => r.id !== id);
  });
  await deleteImage(removed?.poster);
  await deleteImage(removed?.video);
  updateTag(TAGS.reels);
}

// ───────────────────────── Projects ─────────────────────────

/** Text fields shared by "Add a project" and "Edit project". */
function projectValues(fd: FormData) {
  return {
    title: str(fd, "title", 120),
    category: str(fd, "category", 40),
    location: str(fd, "location", 120),
    alt: str(fd, "alt", 200),
    year: str(fd, "year", 40),
    area: str(fd, "area", 60),
    scope: str(fd, "scope", 160),
    description: String(fd.get("description") ?? "").trim().slice(0, 6000),
    featured: fd.get("featured") === "on" ? "on" : "",
  };
}
type ProjectValues = ReturnType<typeof projectValues>;

function checkProject(values: ProjectValues) {
  if (values.title.length < 2) return "Please add the project name.";
  if (!categories.includes(values.category as Category)) return "Please choose a category.";
  if (!values.location) return "Please add the location (e.g. Guwahati, Assam).";
  return null;
}

/** The gallery field's photo list (JSON). New photos must be on this site's Cloudinary;
 *  photos the project already had are kept as they are. */
function galleryFrom(fd: FormData, existing: ProjectImage[] = []): ProjectImage[] {
  let raw: unknown;
  try {
    raw = JSON.parse(String(fd.get("gallery") ?? "[]"));
  } catch {
    throw new Error("The photo list couldn't be read. Please reload the page and try again.");
  }
  if (!Array.isArray(raw)) return [];
  const known = new Set(existing.map((g) => g.src));
  const dim = (n: unknown, d: number) => (typeof n === "number" && Number.isInteger(n) && n > 0 && n < 20000 ? n : d);
  const out: ProjectImage[] = [];
  for (const item of raw.slice(0, MAX_GALLERY)) {
    const src = typeof item?.src === "string" ? item.src : "";
    if (!known.has(src) && !isCloudinaryUrl(src)) throw new Error("One of the photos wasn't recognised. Please remove it and add it again.");
    if (out.some((g) => g.src === src)) continue;
    const alt = typeof item.alt === "string" ? item.alt.trim().slice(0, 200) : "";
    const category = categories.includes(item.category) ? (item.category as Category) : undefined;
    out.push({ src, width: dim(item.width, 1200), height: dim(item.height, 900), alt: alt || undefined, category });
  }
  return out;
}

/** Optional detail fields: empty ones are left out of projects.json. */
const details = (v: ProjectValues) => ({
  description: v.description || undefined,
  year: v.year || undefined,
  area: v.area || undefined,
  scope: v.scope || undefined,
});

export async function addProject(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!(await isAdmin())) return fail("Your session has expired. Please log in again.");

  const values = projectValues(fd);
  const problem = checkProject(values);
  if (problem) return fail(problem, values);

  let cover: ReturnType<typeof uploadedImage>;
  let gallery: ProjectImage[];
  try {
    cover = uploadedImage(fd, "image");
    gallery = galleryFrom(fd);
  } catch (e) {
    return fail((e as Error).message, values);
  }
  if (!cover) return fail("Please choose a cover image.", values);
  const image = cover;

  let slug = "";
  await updateJson<Project[]>("projects.json", seedProjects, (list) => {
    const base = slugify(values.title);
    slug = base;
    for (let i = 2; reservedProjectSlugs.includes(slug) || list.some((p) => p.slug === slug); i++) slug = `${base}-${i}`;
    const project: Project = {
      slug,
      title: values.title,
      category: values.category as Category,
      location: values.location,
      image: image.src,
      width: image.width ?? 1200,
      height: image.height ?? 900,
      alt: values.alt || `${values.title}, ${values.location}`,
      featured: values.featured === "on" || undefined,
      ...details(values),
      gallery: gallery.length ? gallery : undefined,
    };
    return [project, ...list];
  });
  updateTag(TAGS.projects);
  return done(`Project added. Its page is /projects/${slug}.`);
}

/** Edit an existing project: details, cover and gallery. Its link (/projects/<slug>) never changes. */
export async function updateProject(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!(await isAdmin())) return fail("Your session has expired. Please log in again.");

  const slug = str(fd, "slug", 100);
  const values = projectValues(fd);
  const problem = checkProject(values);
  if (problem) return fail(problem, values);

  const current = (await readJson<Project[]>("projects.json", seedProjects)).find((p) => p.slug === slug);
  if (!current) return fail("This project no longer exists. It may have been deleted.", values);

  let cover: ReturnType<typeof uploadedImage>;
  let gallery: ProjectImage[];
  try {
    cover = uploadedImage(fd, "image");
    gallery = galleryFrom(fd, current.gallery);
  } catch (e) {
    return fail((e as Error).message, values);
  }

  let before: Project | undefined;
  try {
    await updateJson<Project[]>("projects.json", seedProjects, (list) => {
      const i = list.findIndex((p) => p.slug === slug);
      if (i === -1) throw new Error("This project no longer exists. It may have been deleted.");
      before = list[i];
      const next = [...list];
      next[i] = {
        slug,
        title: values.title,
        category: values.category as Category,
        location: values.location,
        image: cover?.src ?? before.image,
        width: cover ? (cover.width ?? 1200) : before.width,
        height: cover ? (cover.height ?? 900) : before.height,
        alt: values.alt || `${values.title}, ${values.location}`,
        featured: values.featured === "on" || undefined,
        ...details(values),
        gallery: gallery.length ? gallery : undefined,
      };
      return next;
    });
  } catch (e) {
    return fail((e as Error).message, values);
  }

  // Remove photos that were replaced or taken out of the gallery.
  const kept = new Set([cover?.src ?? before!.image, ...gallery.map((g) => g.src)]);
  const dropped = [before!.image, ...(before!.gallery ?? []).map((g) => g.src)].filter((src) => !kept.has(src));
  await Promise.all(dropped.map((src) => deleteImage(src)));
  updateTag(TAGS.projects);
  redirect(`/admin/projects?saved=${slug}`);
}

export async function deleteProject(fd: FormData) {
  await guard();
  const slug = str(fd, "slug", 100);
  let removed: Project | undefined;
  await updateJson<Project[]>("projects.json", seedProjects, (list) => {
    removed = list.find((p) => p.slug === slug);
    return list.filter((p) => p.slug !== slug);
  });
  await Promise.all([removed?.image, ...(removed?.gallery ?? []).map((g) => g.src)].map((src) => deleteImage(src)));
  updateTag(TAGS.projects);
}

export async function toggleFeatured(fd: FormData) {
  await guard();
  const slug = str(fd, "slug", 100);
  await updateJson<Project[]>("projects.json", seedProjects, (list) =>
    list.map((p) => (p.slug === slug ? { ...p, featured: !p.featured || undefined } : p))
  );
  updateTag(TAGS.projects);
}

// ───────────────────────── Publications ─────────────────────────

function publicationValues(fd: FormData) {
  return {
    title: str(fd, "title", 160),
    publisher: str(fd, "publisher", 120),
    url: str(fd, "url", 500),
    date: str(fd, "date", 40),
  };
}
type PublicationValues = ReturnType<typeof publicationValues>;

function checkPublication(values: PublicationValues) {
  if (values.title.length < 2) return "Please add the feature's title.";
  if (!values.publisher) return "Please add who published it (the magazine, newspaper or site's name).";
  if (values.url && !/^https?:\/\//i.test(values.url)) return "The article link should start with http:// or https://.";
  return null;
}

export async function addPublication(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!(await isAdmin())) return fail("Your session has expired. Please log in again.");

  const values = publicationValues(fd);
  const problem = checkPublication(values);
  if (problem) return fail(problem, values);

  let cover: ReturnType<typeof uploadedImage>;
  try {
    cover = uploadedImage(fd, "cover");
  } catch (e) {
    return fail((e as Error).message, values);
  }
  if (!cover) return fail("Please choose a cover image.", values);

  try {
    await updateJson<Publication[]>("publications.json", seedPublications, (list) => {
      if (list.length >= MAX_PUBLICATIONS)
        throw new Error(`The website already has ${MAX_PUBLICATIONS} publications. Delete one before adding another.`);
      const publication: Publication = {
        id: `pub-${Date.now().toString(36)}`,
        title: values.title,
        publisher: values.publisher,
        url: values.url || undefined,
        date: values.date || undefined,
        cover: cover!.src,
        coverWidth: cover!.width ?? 1200,
        coverHeight: cover!.height ?? 900,
        createdAt: new Date().toISOString(),
      };
      return [publication, ...list];
    });
  } catch (e) {
    await deleteImage(cover.src);
    return fail((e as Error).message, values);
  }
  updateTag(TAGS.publications);
  return done("Publication added. It's now first in the “Featured in” section.");
}

/** Edit an existing publication: details and/or cover. On success the action returns to the list. */
export async function updatePublication(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!(await isAdmin())) return fail("Your session has expired. Please log in again.");

  const id = str(fd, "id", 100);
  const values = publicationValues(fd);
  const problem = checkPublication(values);
  if (problem) return fail(problem, values);

  // New cover is optional when editing; without one the current cover stays.
  let cover: ReturnType<typeof uploadedImage>;
  try {
    cover = uploadedImage(fd, "cover");
  } catch (e) {
    return fail((e as Error).message, values);
  }

  let before: Publication | undefined;
  try {
    await updateJson<Publication[]>("publications.json", seedPublications, (list) => {
      const i = list.findIndex((p) => p.id === id);
      if (i === -1) throw new Error("This publication no longer exists. It may have been deleted.");
      before = list[i];
      const next = [...list];
      next[i] = {
        ...before,
        title: values.title,
        publisher: values.publisher,
        url: values.url || undefined,
        date: values.date || undefined,
        cover: cover?.src ?? before.cover,
        coverWidth: cover ? (cover.width ?? 1200) : before.coverWidth,
        coverHeight: cover ? (cover.height ?? 900) : before.coverHeight,
      };
      return next;
    });
  } catch (e) {
    await deleteImage(cover?.src);
    return fail((e as Error).message, values);
  }
  if (cover && before && cover.src !== before.cover) await deleteImage(before.cover);
  updateTag(TAGS.publications);
  redirect("/admin/publications?saved=1");
}

export async function deletePublication(fd: FormData) {
  await guard();
  const id = str(fd, "id", 100);
  let removed: Publication | undefined;
  await updateJson<Publication[]>("publications.json", seedPublications, (list) => {
    removed = list.find((p) => p.id === id);
    return list.filter((p) => p.id !== id);
  });
  await deleteImage(removed?.cover);
  updateTag(TAGS.publications);
}

/** Moves a publication one place earlier or later in the "Featured in" section. */
export async function movePublication(fd: FormData) {
  await guard();
  const id = str(fd, "id", 100);
  const dir = str(fd, "dir", 10);
  await updateJson<Publication[]>("publications.json", seedPublications, (list) => {
    const i = list.findIndex((p) => p.id === id);
    const j = dir === "up" ? i - 1 : i + 1;
    if (i === -1 || j < 0 || j >= list.length) return list;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  });
  updateTag(TAGS.publications);
}
