import type { Metadata } from "next";
import { Suspense } from "react";
import Preloader from "@/components/Preloader";
import Hero from "@/components/Hero";
import Credentials from "@/components/Credentials";
import Intro from "@/components/sections/Intro";
import Services from "@/components/sections/Services";
import Work from "@/components/sections/Work";
import CostGuide from "@/components/sections/CostGuide";
import Reels from "@/components/sections/Reels";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import { getProjects, liveContent } from "@/lib/content";
import type { Project } from "@/lib/projects";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/** Home page shows 6 projects: the featured ones first, topped up with the rest if fewer are featured. */
const HOME_PROJECTS = 6;
const homeProjects = (all: Project[]) =>
  [...all.filter((p) => p.featured), ...all.filter((p) => !p.featured)].slice(0, HOME_PROJECTS);

async function HomeWork() {
  await liveContent();
  return <Work projects={homeProjects(await getProjects())} showViewAll />;
}

export default function HomePage() {
  return (
    <>
      <Preloader
        wordmark={site.shortName}
        images={[
          { src: "/images/interior-bedroom-guwahati.jpg", alt: "" },
          { src: "/images/landscape-villa-guwahati.jpg", alt: "" },
          { src: "/images/residential-apartment-guwahati.jpg", alt: "" },
        ]}
      />
      <div id="top" />
      <Hero />
      <main id="main">
        <Credentials placement="home" />
        <Intro />
        <Services />
        <Suspense fallback={null}>
          <HomeWork />
        </Suspense>
        <CostGuide />
        <Suspense fallback={null}>
          <Reels />
        </Suspense>
        <About />
        <Contact />
      </main>
    </>
  );
}
