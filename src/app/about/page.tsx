import type { Metadata } from "next";
import Header from "@/components/Header";
import About from "@/components/sections/About";

export const metadata: Metadata = {
  title: "About — Design Rooted in Northeast India",
  description:
    "Studio.B Architects blends sustainable regional building practices with modern structural design, using regional stone, timber and sustainable features.",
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
