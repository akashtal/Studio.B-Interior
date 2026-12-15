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
import Journal from "@/components/sections/Journal";
import Contact from "@/components/sections/Contact";
import { getProjects, liveContent } from "@/lib/content";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/** Home page "Explore Our Work": one card per category (the cover is a featured project's photo). */
async function HomeWork() {
  await liveContent();
  return <Work projects={await getProjects()} byCategory />;
}

export default function HomePage() {
  return (
    <>
      <Preloader
        wordmark={site.shortName}
        wordmark2="ARCHITECTS"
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
        <Suspense fallback={null}>
          <Journal />
        </Suspense>
        <Contact />
      </main>
    </>
  );
}
