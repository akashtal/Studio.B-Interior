import type { Metadata } from "next";
import Header from "@/components/Header";
import About from "@/components/sections/About";

export const metadata: Metadata = {
  title: "About Bidisha Bhattacharya — Founder & Principal Architect",
  description:
    "Bidisha Bhattacharya is the Founder and Principal Architect of Studio.B Architects in Guwahati, designing residential, commercial, hospitality and healthcare projects across Northeast India.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <div id="top" />
      <Header cta />
      <main id="main">
        <About headingLevel={1} />
      </main>
    </>
  );
}
