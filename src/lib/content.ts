import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { parsePost, type Post, type PostMeta } from "./blog";
import { categories, projectsIn, seedProjects, type Category, type Project } from "./projects";
import { seedPublications, type Publication } from "./publications";
import { seedReels, type Reel } from "./reels";
import { listText, readJson, readText } from "./storage";

// Cached reads used by the public pages. The admin actions call updateTag(...) after every
// change, so the site shows new content straight away without re-reading files on every visit.

export const TAGS = { projects: "projects", reels: "reels", blog: "blog", publications: "publications" } as const;

/**
 * Call at the top of any page part that shows admin content (inside a <Suspense>).
 *
 * It makes that part render for each visit instead of being baked into a page built ahead of
 * time. The data itself still comes from the cached getters below, so this is cheap. It is
 * needed on Firebase App Hosting: its server restarts from the build whenever it has been idle,
 * so content baked in at build time would come back after every restart, undoing admin edits.
 * The page frame (header, design) is still built ahead of time.
 */
export async function liveContent() {
  await connection();
}

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.projects);
  return readJson("projects.json", seedProjects);
}

/** One project by its slug, plus its neighbours (for previous / next links).
    Without a category: neighbours in the whole project list.
    With a category: the category's projects in order, and after its last project, Next goes on
    to the first project of the next category (Previous goes back the same way). After the last
    category it starts again from the first. Each neighbour carries the category it is shown in. */
export async function getProject(slug: string, category?: Category) {
  const all = await getProjects();
  const seq: { project: Project; category?: Category }[] = category
    ? categories.flatMap((c) => projectsIn(all, c).map((project) => ({ project, category: c })))
    : all.map((project) => ({ project }));
  const i = seq.findIndex((e) => e.project.slug === slug && e.category === category);
  if (i === -1) return null;
  return {
    project: seq[i].project,
    prev: seq[(i - 1 + seq.length) % seq.length],
    next: seq[(i + 1) % seq.length],
    total: seq.length,
  };
}

export async function getReels(): Promise<Reel[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.reels);
  return readJson("reels.json", seedReels);
}

export async function getPublications(): Promise<Publication[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.publications);
  return readJson("publications.json", seedPublications);
}

/** All posts, newest first (without the body). */
export async function getPosts(): Promise<PostMeta[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.blog);
  const files = await listText("blog");
  const posts = await Promise.all(files.map(async (f) => parsePost((await readText("blog", f)) ?? "")));
  return posts
    .filter((p): p is Post => p !== null)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    .map(({ body, ...meta }) => meta)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export async function getPost(slug: string): Promise<Post | null> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.blog);
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  return parsePost((await readText("blog", `${slug}.md`)) ?? "");
}
