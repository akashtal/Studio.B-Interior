import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import WorkGrid from "@/components/WorkGrid";
import { getProjects, liveContent } from "@/lib/content";
import { allProjectsHref, categories, projectsIn } from "@/lib/projects";
import styles from "@/components/sections/Work.module.css";

// Every project in one list (the "All" card on the home and Projects pages opens this). The
// Projects page itself shows the category cards, the same as the home page.

export const metadata: Metadata = {
  title: "All Projects — Architecture & Interiors in Guwahati",
  description:
    "Every project by Studio.B Architects: residential, healthcare, hospitality, interiors, landscape and renovation work across Guwahati and Northeast India.",
  alternates: { canonical: allProjectsHref },
};

async function AllProjects() {
  await liveContent();
  // Grouped by main category in the site's order (Residential, Healthcare, Hospitality, Commercial,
  // Interiors, Renovation, Landscape). Within a category, the set order applies (Residential starts
  // with Bhargav Nath, Interiors with Ruhul Amin Laskar; see categoryLead), then the admin's order.
  const all = await getProjects();
  const projects = categories.flatMap((c) => projectsIn(all, c).filter((p) => p.category === c));
  return (
    <>
      <Reveal as="header" className={styles.head}>
        <Link href="/projects" className={`label ${styles.back}`}>
          ← Browse by category
        </Link>
        <h1 id="work-title" className={styles.title}>
          All Projects
        </h1>
        <p className={`body ${styles.sub}`}>
          Multiple projects across Guwahati and Northeast India. Open any one to see its photos.
        </p>
      </Reveal>
      {/* The first row of cards is on screen as the page opens, so those photos load first */}
      <WorkGrid projects={projects} filters={false} badges={false} eagerImages={3} />
    </>
  );
}

export default function AllProjectsPage() {
  return (
    <>
      <div id="top" />
      <Header cta />
      <main id="main">
        <section className={styles.section} aria-labelledby="work-title">
          <div className="container">
            <Suspense fallback={<div style={{ minHeight: "60vh" }} aria-busy="true" />}>
              <AllProjects />
            </Suspense>
          </div>
        </section>
      </main>
    </>
  );
}
