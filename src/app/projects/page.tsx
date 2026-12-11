import type { Metadata } from "next";
import Header from "@/components/Header";
import Work from "@/components/sections/Work";
import { getProjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Projects — Architecture & Interiors in Guwahati",
  description:
    "Residential, interior, commercial, hospitality, renovation and landscape projects by Studio.B Architects across Guwahati and Northeast India.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <>
      <div id="top" />
      <Header cta />
      <main id="main">
        {/* The first row of cards is on screen as the page opens, so those photos load first */}
        <Work projects={projects} headingLevel={1} eagerImages={3} />
      </main>
    </>
  );
}
