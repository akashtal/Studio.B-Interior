import type { Metadata } from "next";
import Header from "@/components/Header";
import Work from "@/components/sections/Work";
import { projects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projects — Architecture & Interiors in Guwahati",
  description:
    "Residential, interior, commercial, hospitality, renovation and landscape projects by Studio.B Architects across Guwahati and Northeast India.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <>
      <div id="top" />
      <Header cta />
      <main id="main">
        <Work projects={projects} headingLevel={1} />
      </main>
    </>
  );
}
