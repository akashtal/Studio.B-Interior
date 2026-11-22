import Image from "next/image";
import Reveal from "@/components/Reveal";
import styles from "./About.module.css";

/** Design PDF page 5. Used on the home page (h2) and on /about (h1). */
export default function About({ headingLevel = 2 }: { headingLevel?: 1 | 2 }) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  const onPage = headingLevel === 1;
  return (
    <section id="about" className={onPage ? undefined : styles.home} aria-labelledby="about-title">
      <div className={`container ${styles.wrap}`}>
        <Reveal className={styles.copy}>
          <Heading id="about-title" className={styles.title}>
            About us
          </Heading>
          <p className={`label ${styles.tag}`}>Design rooted in the context of Northeast India:</p>
          <p className={styles.para}>
            Architecture that blends sustainable regional building practices with modern structural design.
          </p>
          <p className={styles.para}>
            We leverage authentic materials like regional stone, timber, and sustainable features to create
            structures that last and belong to their environment.
          </p>
        </Reveal>
        <Reveal as="figure" className={styles.photo} delay={0.12}>
          <Image
            src="/images/about-studio.jpg"
            alt="Studio.B Architects principal seated in a designed lounge interior"
            width={1024}
            height={1280}
            loading={onPage ? "eager" : "lazy"}
            sizes="(max-width: 809px) 100vw, 45vw"
          />
        </Reveal>
      </div>
    </section>
  );
}
