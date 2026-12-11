import Image from "next/image";
import Link from "next/link";
import Header from "./Header";
import HeroScroll from "./HeroScroll";
import { site } from "@/lib/site";
import styles from "./Hero.module.css";

/** First screen, laid out like the reference site's hero (shown as the preloader fades). */
export default function Hero() {
  return (
    <section id="hero" className={styles.hero} aria-labelledby="hero-title">
      <HeroScroll targetId="hero" />
      <Header />

      <div className={styles.copy}>
        <div className={styles.lead}>
          <h1 id="hero-title" className={styles.title}>
            <span className="sr-only">{site.name}, architects and interior designers in Guwahati: </span>
            Architecture shaped by place.{" "}
            <em>Designed for the way you live.</em>
          </h1>
          <p className={styles.deck}>
            Thoughtful architecture, refined interiors and considered renovations across Guwahati and
            Northeast India.
          </p>
          <p className={styles.sectors}>
            Residential <span aria-hidden="true">·</span> Commercial <span aria-hidden="true">·</span>{" "}
            Hospitality <span aria-hidden="true">·</span> Interiors
          </p>
        </div>
        <p className={styles.credit}>
          <span className={styles.creditPart}>Principal Architect-led practice</span>{" "}
          <span className={styles.rule} aria-hidden="true">|</span>{" "}
          <span className={styles.creditPart}>Guwahati, Assam</span>
        </p>
      </div>

      <div className={styles.media}>
        <figure className={`${styles.frame} ${styles.frameA}`}>
          <div className={styles.inner}>
            <Image
              src="/images/renovation-residence-night.jpg"
              alt="Residence by Studio.B Architects with a lit pergola and entrance gate at night"
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 809px) 50vw, 25vw"
              className={styles.pic}
            />
          </div>
        </figure>
        <figure className={`${styles.frame} ${styles.frameB}`}>
          <div className={styles.inner}>
            <Image
              src="/images/interior-bedroom-guwahati.jpg"
              alt="Bedroom interior with timber panelling designed by Studio.B Architects"
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 809px) 50vw, 25vw"
              className={styles.pic}
            />
          </div>
        </figure>
      </div>

      <div className={styles.ctas}>
        <Link href="/contact" className={`btn ${styles.ctaBtn}`}>
          Discuss your project
        </Link>
      </div>
    </section>
  );
}
