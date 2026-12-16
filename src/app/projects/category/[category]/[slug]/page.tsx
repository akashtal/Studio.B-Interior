import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import ProjectView, { projectMetadata } from "@/app/projects/[slug]/ProjectView";
import { categoryFromSlug } from "@/lib/projects";
import styles from "@/app/projects/[slug]/project.module.css";

// A project shown inside one category (/projects/category/interiors/<slug>): the home page's
// category cards open the category's first project here; only that category's photos are shown,
// and previous / next move to the category's other projects.

type Props = PageProps<"/projects/category/[category]/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, slug } = await params;
  const c = categoryFromSlug(category);
  if (!c) return { title: "Page not found" };
  return projectMetadata(slug, c);
}

async function Content({ params }: { params: Props["params"] }) {
  const { category, slug } = await params;
  const c = categoryFromSlug(category);
  if (!c) notFound();
  return <ProjectView slug={slug} category={c} />;
}

export default function CategoryProjectPage({ params }: Props) {
  return (
    <>
      <div id="top" />
      <Header cta />
      <main id="main">
        <Suspense fallback={<div className={`container ${styles.page}`} aria-busy="true" />}>
          <Content params={params} />
        </Suspense>
      </main>
    </>
  );
}
