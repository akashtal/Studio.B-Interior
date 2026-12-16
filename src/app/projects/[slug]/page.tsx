import type { Metadata } from "next";
import { Suspense } from "react";
import Header from "@/components/Header";
import ProjectView, { projectMetadata } from "./ProjectView";
import styles from "./project.module.css";

// Same as the blog: one pre-built frame for every project, content rendered per visit.

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  return projectMetadata((await params).slug);
}

async function ProjectContent({ params }: { params: PageProps<"/projects/[slug]">["params"] }) {
  return <ProjectView slug={(await params).slug} />;
}

export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <>
      <div id="top" />
      <Header cta />
      <main id="main">
        <Suspense fallback={<div className={`container ${styles.page}`} aria-busy="true" />}>
          <ProjectContent params={params} />
        </Suspense>
      </main>
    </>
  );
}
