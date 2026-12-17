import type { MetadataRoute } from "next";
import { getPosts, getProjects, liveContent } from "@/lib/content";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await liveContent();
  const routes: { path: string; priority: number }[] = [
    { path: "", priority: 1 },
    { path: "/projects", priority: 0.9 },
    { path: "/projects/all", priority: 0.8 },
    { path: "/about", priority: 0.7 },
    { path: "/contact", priority: 0.8 },
    { path: "/blog", priority: 0.7 },
  ];
  const [posts, projects] = await Promise.all([getPosts(), getProjects()]);
  // The newest post date stands in for "last changed" on the journal index.
  const latestPost = posts.map((p) => p.updated ?? p.date).sort().at(-1);
  return [
    ...routes.map(({ path, priority }) => ({
      url: `${site.url}${path}`,
      ...(path === "/blog" && latestPost ? { lastModified: latestPost } : {}),
      changeFrequency: "monthly" as const,
      priority,
    })),
    // Category pages (/projects/category/...) are left out: each project's main address is
    // /projects/<slug>, which their pages name as canonical, so Search Console sees no duplicates.
    ...projects.map((p) => ({
      url: `${site.url}/projects/${p.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
    ...posts.map((p) => ({
      url: `${site.url}/blog/${p.slug}`,
      lastModified: p.updated ?? p.date,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
