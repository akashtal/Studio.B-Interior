import Image from "next/image";
import Link from "next/link";
import Header from "./Header";
import HeroScroll from "./HeroScroll";
import { site } from "@/lib/site";
import styles from "./Hero.module.css";

const sectors = ["Residential", "Commercial", "Hospitality", "Interiors"];

/**
 * First screen, built to the hero reference: one full-bleed dusk photograph (house on the right,
 * misty trees and a sunset sky on the left) with the headline set over the haze.
 *
 * Photo: "Modern multi-story house with balconies and rooftop garden", a rendered view by
 * Hardik Panchal on Unsplash (unsplash.com/photos/gto28gGSTcY), Unsplash License: free for
 * commercial use, no credit required. Recomposed for this hero (wider frame, sunset sky, warm
 * grade) and stored locally in public/images. It is a mood image, not a Studio.B project.
 */
export default function Hero() {
  return (
    <section id="hero" className={styles.hero} aria-labelledby="hero-title">
      <HeroScroll targetId="hero" />

      <div className={styles.media}>
        <div className={styles.inner}>
          <Image
            src="/images/hero-house-dusk.jpg"
            alt="Contemporary two-storey house at dusk with timber cladding, lit glass walls and a roof garden"
            fill
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            className={styles.pic}
          />
        </div>
      </div>
      <div className={styles.veil} aria-hidden="true" />

      <Header cta variant="hero" current="/" />

      <div className={styles.copy}>
        <span className={styles.kicker} aria-hidden="true" />
        <h1 id="hero-title" className={styles.title}>
          <span className="sr-only">{site.name}, architects and interior designers in Guwahati: </span>
          <span className={styles.line}>Architecture shaped</span>{" "}
          <span className={styles.line}>by place.</span>{" "}
          <em className={styles.accent}>Designed for the way you live.</em>
        </h1>
        <p className={styles.deck}>
          Thoughtful architecture, refined interiors and considered renovations across Guwahati and
          Northeast India.
        </p>
        <Link href="/projects" className={`btn ${styles.primary}`}>
          Explore our work
          <svg viewBox="0 0 30 12" width="30" height="12" aria-hidden="true" className={styles.arrow}>
            <path d="M0 6h28M23 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.1" />
          </svg>
        </Link>
      </div>

      <ul className={styles.sectors} aria-label="What we design">
        {sectors.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>

      <a href="#main" className={styles.scroll} aria-label="Scroll to content">
        <span className={styles.mouse} aria-hidden="true">
          <span className={styles.wheel} />
        </span>
      </a>
    </section>
  );
}
