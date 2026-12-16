import { NextResponse, type NextRequest } from "next/server";
import { parsePost } from "@/lib/blog";
import { allProjectsHref, categoryFromSlug, projectInCategoryHref, projectsIn, seedProjects, type Project } from "@/lib/projects";
import { readJson, readText } from "@/lib/storage";

// Proper "404 Not Found" answers for project, project-category and blog addresses that don't exist.
//
// Those pages send their pre-built frame first and fill in the content afterwards, so by the time
// the page itself finds out a post is missing, the browser has already been told "200 OK" (it
// still shows "not found" and tells search engines not to list it). Checking here, before the
// page starts, lets the server answer 404, which is what search engines expect.

const TTL = 30_000;
const known = new Map<string, number>(); // address → when it was last confirmed to exist

async function exists(kind: string, slug: string) {
  if (!/^[a-z0-9-]+$/.test(slug)) return false;
  if (kind === "projects") {
    const projects = await readJson<Project[]>("projects.json", seedProjects);
    return projects.some((p) => p.slug === slug);
  }
  const raw = await readText("blog", `${slug}.md`);
  return raw !== null && parsePost(raw) !== null;
}

export async function proxy(request: NextRequest) {
  if (request.method !== "GET" && request.method !== "HEAD") return NextResponse.next();
  // Category addresses: /projects/category/<category> opens the category's first project
  // (/projects/category/<category>/<slug>); with no projects yet, its own "coming soon" page.
  const cat = request.nextUrl.pathname.match(/^\/projects\/category\/([^/]+)(?:\/([^/]+))?$/);
  if (cat) {
    const category = categoryFromSlug(decodeURIComponent(cat[1]));
    const notFound = () => NextResponse.rewrite(new URL("/_not-found-page", request.url));
    if (!category) return notFound();
    let projects: Project[];
    try {
      projects = projectsIn(await readJson<Project[]>("projects.json", seedProjects), category);
    } catch (e) {
      console.error("Page check failed", e);
      return NextResponse.next();
    }
    if (!cat[2]) {
      return projects[0]
        ? NextResponse.redirect(new URL(projectInCategoryHref(category, projects[0].slug), request.url), 307)
        : NextResponse.next();
    }
    return projects.some((p) => p.slug === decodeURIComponent(cat[2]!)) ? NextResponse.next() : notFound();
  }
  const [, kind, slug] = request.nextUrl.pathname.split("/");
  // /projects/all (the list of every project) is a page of its own, not a project
  if (request.nextUrl.pathname === allProjectsHref) return NextResponse.next();
  const id = `${kind}/${slug}`;
  // Pages seen recently are let through without asking the database again. A missing page is
  // always re-checked, so a post published a second ago is never turned away.
  if (Date.now() - (known.get(id) ?? 0) < TTL) return NextResponse.next();
  try {
    if (await exists(kind, decodeURIComponent(slug))) {
      if (known.size > 500) known.clear();
      known.set(id, Date.now());
      return NextResponse.next();
    }
  } catch (e) {
    // If the check itself fails, show the page anyway: it handles a missing item on its own.
    console.error("Page check failed", e);
    return NextResponse.next();
  }
  // An address with no page behind it, so Next.js answers with the site's 404 page and status.
  return NextResponse.rewrite(new URL("/_not-found-page", request.url));
}

export const config = {
  matcher: ["/projects/:slug", "/projects/category/:category", "/projects/category/:category/:slug", "/blog/:slug"],
};
