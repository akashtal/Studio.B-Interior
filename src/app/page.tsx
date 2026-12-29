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
import Publications from "@/components/sections/Publications";
import About from "@/components/sections/About";
import Reviews from "@/components/sections/Reviews";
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
        // The six loading-screen photos from the studio's Drive ("loading page 6 image"), cropped
        // square to fit the tiles: 1–3 show first, 4–6 after the swap at 2.2s.
        images={[
          { src: "/images/loading/1.jpg", alt: "" },
          { src: "/images/loading/2.jpg", alt: "" },
          { src: "/images/loading/3.jpg", alt: "" },
          { src: "/images/loading/4.jpg", alt: "" },
          { src: "/images/loading/5-convention-centre.jpg", alt: "" },
          { src: "/images/loading/6.jpg", alt: "" },
        ]}
      />
      <div id="top" />
      <Hero />
      <main id="main">
        <Credentials placement="home" />
        <Reviews />
        <Intro />
        <Services />
        <CostGuide />
        <Suspense fallback={null}>
          <HomeWork />
        </Suspense>
        <Suspense fallback={null}>
          <Reels />
        </Suspense>
        <Suspense fallback={null}>
          <Publications />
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
