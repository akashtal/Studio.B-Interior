import type { Metadata } from "next";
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
import { getProjects } from "@/lib/content";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const projects = await getProjects();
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
        <Work projects={projects.filter((p) => p.featured)} showViewAll />
        <CostGuide />
        <Reels />
        <About />
        <Contact />
      </main>
    </>
  );
}
