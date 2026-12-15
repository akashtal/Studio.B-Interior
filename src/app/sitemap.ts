import type { MetadataRoute } from "next";
import { getPosts, getProjects, liveContent } from "@/lib/content";
import { categories, categoryHref } from "@/lib/projects";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await liveContent();
  const routes: { path: string; priority: number }[] = [
    { path: "", priority: 1 },
    { path: "/projects", priority: 0.9 },
    { path: "/about", priority: 0.7 },
    { path: "/contact", priority: 0.8 },
    { path: "/blog", priority: 0.7 },
  ];
  const [posts, projects] = await Promise.all([getPosts(), getProjects()]);
  return [
    ...routes.map(({ path, priority }) => ({
      url: `${site.url}${path}`,
      changeFrequency: "monthly" as const,
      priority,
    })),
    // Only categories that have projects, so search engines don't index an empty page
    ...categories
      .filter((c) => projects.some((p) => p.category === c))
      .map((c) => ({ url: `${site.url}${categoryHref(c)}`, changeFrequency: "monthly" as const, priority: 0.8 })),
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
