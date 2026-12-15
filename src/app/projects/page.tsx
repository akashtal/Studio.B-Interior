import type { Metadata } from "next";
import { Suspense } from "react";
import Header from "@/components/Header";
import Work from "@/components/sections/Work";
import { getProjects, liveContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Projects — Architecture & Interiors in Guwahati",
  description:
    "Residential, interior, commercial, hospitality, renovation and landscape projects by Studio.B Architects across Guwahati and Northeast India.",
  alternates: { canonical: "/projects" },
};

async function ProjectList() {
  await liveContent();
  return <Work projects={await getProjects()} headingLevel={1} eagerImages={3} showFilters={false} />;
}

export default function ProjectsPage() {
  return (
    <>
      <div id="top" />
      <Header cta />
      <main id="main">
        {/* The first row of cards is on screen as the page opens, so those photos load first */}
        <Suspense fallback={null}>
          <ProjectList />
        </Suspense>
      </main>
    </>
  );
}
