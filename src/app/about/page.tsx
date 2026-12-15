import type { Metadata } from "next";
import Header from "@/components/Header";
import About from "@/components/sections/About";

export const metadata: Metadata = {
  title: "About Studio.B Architects & Bidisha Bhattacharya",
  description:
    "Studio.B Architects is a Guwahati-based architecture and design practice working across Northeast India, led by Founder and Principal Architect Bidisha Bhattacharya.",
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
