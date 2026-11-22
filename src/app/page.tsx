import type { Metadata } from "next";
import Preloader from "@/components/Preloader";
import Hero from "@/components/Hero";
import Intro from "@/components/sections/Intro";
import Services from "@/components/sections/Services";
import Work from "@/components/sections/Work";
import CostGuide from "@/components/sections/CostGuide";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import { projects } from "@/lib/projects";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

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
        <Intro />
        <Services />
        <Work projects={projects.filter((p) => p.featured)} showViewAll />
        <CostGuide />
        <About />
        <Contact />
      </main>
    </>
  );
}
