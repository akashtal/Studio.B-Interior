import type { Metadata } from "next";
import Header from "@/components/Header";
import Contact from "@/components/sections/Contact";
import { ContactFooter } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Contact — Start Your Project",
  description:
    "Talk to Studio.B Architects in Guwahati about your home, interior, commercial or renovation project. Call, email or send your project details.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <div id="top" />
      <Header cta />
      <main id="main">
        <Contact headingLevel={1} />
      </main>
      <ContactFooter />
    </>
  );
}
