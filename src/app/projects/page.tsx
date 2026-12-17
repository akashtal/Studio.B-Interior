import type { Metadata } from "next";
import { Suspense } from "react";
import Header from "@/components/Header";
import Work from "@/components/sections/Work";
import CostGuide from "@/components/sections/CostGuide";
import { getProjects, liveContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Projects — Architecture & Interiors in Guwahati",
  description:
    "Residential, interior, commercial, hospitality, renovation and landscape projects by Studio.B Architects across Guwahati and Northeast India.",
  alternates: { canonical: "/projects" },
};

async function ProjectList() {
  await liveContent();
  return <Work projects={await getProjects()} headingLevel={1} byCategory showViewAll />;
}

export default function ProjectsPage() {
  return (
    <>
      <div id="top" />
      <Header cta />
      <main id="main">
        {/* Same category cards as the home page; "All" and "View all projects" open /projects/all */}
        <Suspense fallback={null}>
          <ProjectList />
        </Suspense>
        {/* The cost calculator, after the projects */}
        <CostGuide />
      </main>
    </>
  );
}
