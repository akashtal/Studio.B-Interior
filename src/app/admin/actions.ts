"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { checkCredentials, endSession, isAdmin, startSession } from "@/lib/auth";
import { autoExcerpt, parsePost, serializePost, slugify, type Post } from "@/lib/blog";
import { TAGS } from "@/lib/content";
import {
  NOT_CONFIGURED,
  cloudinaryConfig,
  isCloudinaryUrl,
  uploadSignature,
  type UploadFolder,
} from "@/lib/cloudinary";
import { MAX_GALLERY, categories, seedProjects, type Category, type Project, type ProjectImage } from "@/lib/projects";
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
  if (!["projects", "reels", "blog"].includes(folder)) return { error: "Unknown upload folder." };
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
const MAX_FAILS = 5;
const fails = new Map<string, number[]>();

export async function login(_prev: FormState, fd: FormData): Promise<FormState> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  const now = Date.now();
  const recent = (fails.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_FAILS) return fail("Too many attempts. Please wait 15 minutes and try again.");

  const user = str(fd, "username", 100);
  const pass = String(fd.get("password") ?? "").slice(0, 200);
  if (!checkCredentials(user, pass)) {
    fails.set(ip, [...recent, now]);
    return fail("Wrong username or password.", { username: user });
  }
  fails.delete(ip);
  await startSession(user);
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

// ───────────────────────── Blog ─────────────────────────

export async function savePost(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!(await isAdmin())) return fail("Your session has expired. Please log in again.");

  const values = {
    title: str(fd, "title", 160),
    excerpt: str(fd, "excerpt", 300),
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
  if (!thumb) return fail("Please choose a thumbnail image for this reel.", values);

  const current = await readJson<Reel[]>("reels.json", seedReels);
  if (current.length >= MAX_REELS)
    return fail(`The website already has ${MAX_REELS} reels. Delete one before adding another.`, values);
  if (current.some((r) => reelCode(r.url) === code)) return fail("This reel is already on the website.", values);

  const poster = thumb.src;
  try {
    await updateJson<Reel[]>("reels.json", seedReels, (list) => {
      if (list.length >= MAX_REELS) throw new Error(`The website already has ${MAX_REELS} reels. Delete one first.`);
      const reel: Reel = {
        id: `${code}-${Date.now().toString(36)}`,
        url: `https://www.instagram.com/reel/${code}/`,
        title: values.title || undefined,
        poster,
        createdAt: new Date().toISOString(),
      };
      return [reel, ...list];
    });
  } catch (e) {
    return fail((e as Error).message, values);
  }
  updateTag(TAGS.reels);
  return done("Reel added. It's now first in the carousel.");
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

  let oldPoster: string | undefined;
  try {
    await updateJson<Reel[]>("reels.json", seedReels, (list) => {
      const i = list.findIndex((r) => r.id === id);
      if (i === -1) throw new Error("This reel no longer exists. It may have been deleted.");
      const r = list[i];
      if (newPoster) oldPoster = r.poster;
      const next = [...list];
      next[i] = {
        ...r,
        url: `https://www.instagram.com/reel/${code}/`,
        title: values.title || undefined,
        poster: newPoster ?? r.poster,
      };
      return next;
    });
  } catch (e) {
    return fail((e as Error).message, values);
  }
  await deleteImage(oldPoster);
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
    out.push({ src, width: dim(item.width, 1200), height: dim(item.height, 900), alt: alt || undefined });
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
    for (let i = 2; list.some((p) => p.slug === slug); i++) slug = `${base}-${i}`;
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
