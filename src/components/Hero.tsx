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
        <h1 id="hero-title" className={styles.title}>
          <span className="sr-only">{site.name}, architects and interior designers in Guwahati: </span>
          Realize
          <br />
          <span className={styles.indent}>the true</span>
          <br />
          <em>beauty</em>
          <br />
          in homes
        </h1>
        <address className={`label label-sm muted ${styles.address}`}>
          {site.heroAddress[0]}
          <br />
          {site.heroAddress[1]}
        </address>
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
          (BOOK NOW)
        </Link>
      </div>
    </section>
  );
}
