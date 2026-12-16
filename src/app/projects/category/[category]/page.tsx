import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import WorkGrid from "@/components/WorkGrid";
import { getProjects, liveContent } from "@/lib/content";
import { categories, categoryFromSlug, categoryHref, categorySlug, projectsIn } from "@/lib/projects";
import { site } from "@/lib/site";
import styles from "@/components/sections/Work.module.css";

// One page per category (/projects/category/interiors, …). A category with projects never shows this
// page: proxy.ts sends visitors on to its first project (/projects/category/<category>/<slug>). So in
// practice it is the "coming soon" page for a category that has no projects yet.

export function generateStaticParams() {
  return categories.map((c) => ({ category: categorySlug(c) }));
}

export async function generateMetadata({ params }: PageProps<"/projects/category/[category]">): Promise<Metadata> {
  const category = categoryFromSlug((await params).category);
  if (!category) return { title: "Page not found" };
  return {
    title: `${category} Projects — Guwahati & Northeast India`,
    description: `${category} projects by ${site.name} across Guwahati and Northeast India.`,
    alternates: { canonical: categoryHref(category) },
  };
}

/** Heading and projects. Reads the address inside <Suspense> so the page frame shows at once;
    unknown categories never get here (proxy.ts answers them with a 404). */
async function CategoryContent({ params }: { params: PageProps<"/projects/category/[category]">["params"] }) {
  const category = categoryFromSlug((await params).category);
  if (!category) notFound();
  await liveContent();
  const projects = projectsIn(await getProjects(), category);
  return (
    <>
      <Reveal as="header" className={styles.head}>
        <h1 id="work-title" className={styles.title}>
          {category}
        </h1>
      </Reveal>
      <WorkGrid projects={projects} filters={false} eagerImages={3} />
    </>
  );
}

export default function CategoryPage({ params }: PageProps<"/projects/category/[category]">) {
  return (
    <>
      <div id="top" />
      <Header cta />
      <main id="main">
        <section className={styles.section} aria-labelledby="work-title">
          <div className="container">
            <Suspense fallback={<div style={{ minHeight: "60vh" }} aria-busy="true" />}>
              <CategoryContent params={params} />
            </Suspense>
          </div>
        </section>
      </main>
    </>
  );
}
