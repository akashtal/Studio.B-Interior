"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { checkCredentials, endSession, isAdmin, startSession } from "@/lib/auth";
import { autoExcerpt, parsePost, serializePost, slugify, type Post } from "@/lib/blog";
import { TAGS } from "@/lib/content";
import { categories, seedProjects, type Category, type Project } from "@/lib/projects";
import { MAX_REELS, reelCode, seedReels, type Reel } from "@/lib/reels";
import {
  deleteImage,
  deleteText,
  isImageFile,
  listText,
  readJson,
  readText,
  saveImage,
  updateJson,
  writeText,
} from "@/lib/storage";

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
  const file = fd.get("cover");
  try {
    if (isImageFile(file)) {
      const url = await saveImage("blog", file);
      await deleteImage(cover);
      cover = url;
      coverWidth = int(fd, "coverWidth");
      coverHeight = int(fd, "coverHeight");
    } else if (fd.get("removeCover") === "on") {
      await deleteImage(cover);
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
  const thumb = fd.get("thumbnail");
  if (!isImageFile(thumb)) return fail("Please choose a thumbnail image for this reel.", values);

  // Check the limit before saving the image, so a refused reel leaves nothing behind.
  const current = await readJson<Reel[]>("reels.json", seedReels);
  if (current.length >= MAX_REELS)
    return fail(`The website already has ${MAX_REELS} reels. Delete one before adding another.`, values);
  if (current.some((r) => reelCode(r.url) === code)) return fail("This reel is already on the website.", values);

  let poster: string;
  try {
    poster = await saveImage("reels", thumb);
  } catch (e) {
    return fail((e as Error).message, values);
  }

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
    await deleteImage(poster);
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
  const thumb = fd.get("thumbnail");
  let newPoster: string | undefined;
  if (isImageFile(thumb)) {
    try {
      newPoster = await saveImage("reels", thumb);
    } catch (e) {
      return fail((e as Error).message, values);
    }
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
    await deleteImage(newPoster);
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

export async function addProject(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!(await isAdmin())) return fail("Your session has expired. Please log in again.");

  const values = {
    title: str(fd, "title", 120),
    category: str(fd, "category", 40),
    location: str(fd, "location", 120),
    alt: str(fd, "alt", 200),
    featured: fd.get("featured") === "on" ? "on" : "",
  };
  if (values.title.length < 2) return fail("Please add the project name.", values);
  if (!categories.includes(values.category as Category)) return fail("Please choose a category.", values);
  if (!values.location) return fail("Please add the location (e.g. Guwahati, Assam).", values);
  const file = fd.get("image");
  if (!isImageFile(file)) return fail("Please choose a project image.", values);

  let image: string;
  try {
    image = await saveImage("projects", file);
  } catch (e) {
    return fail((e as Error).message, values);
  }

  await updateJson<Project[]>("projects.json", seedProjects, (list) => {
    const base = slugify(values.title);
    let slug = base;
    for (let i = 2; list.some((p) => p.slug === slug); i++) slug = `${base}-${i}`;
    const project: Project = {
      slug,
      title: values.title,
      category: values.category as Category,
      location: values.location,
      image,
      width: int(fd, "imageWidth") ?? 1200,
      height: int(fd, "imageHeight") ?? 900,
      alt: values.alt || `${values.title}, ${values.location}`,
      featured: values.featured === "on" || undefined,
    };
    return [project, ...list];
  });
  updateTag(TAGS.projects);
  return done("Project added to the website.");
}

export async function deleteProject(fd: FormData) {
  await guard();
  const slug = str(fd, "slug", 100);
  let removed: Project | undefined;
  await updateJson<Project[]>("projects.json", seedProjects, (list) => {
    removed = list.find((p) => p.slug === slug);
    return list.filter((p) => p.slug !== slug);
  });
  await deleteImage(removed?.image);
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
