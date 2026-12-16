import type { MetadataRoute } from "next";
import { getPosts, getProjects, liveContent } from "@/lib/content";
import { categories, projectInCategoryHref, projectsIn } from "@/lib/projects";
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
  return [
    ...routes.map(({ path, priority }) => ({
      url: `${site.url}${path}`,
      changeFrequency: "monthly" as const,
      priority,
    })),
    // Each category opens its first project (/projects/category/<category> redirects there)
    ...categories
      .map((c) => [c, projectsIn(projects, c)[0]] as const)
      .filter(([, first]) => first)
      .map(([c, first]) => ({ url: `${site.url}${projectInCategoryHref(c, first!.slug)}`, changeFrequency: "monthly" as const, priority: 0.8 })),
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
