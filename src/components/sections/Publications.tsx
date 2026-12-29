import Reveal from "@/components/Reveal";
import PublicationCarousel from "@/components/PublicationCarousel";
import { getPublications, liveContent } from "@/lib/content";
import styles from "./Publications.module.css";

/** Home page "Featured in": press and publication features, managed in /admin/publications.
 *  Shown directly below Instagram Reels. Hidden until the first publication is added. */
export default async function Publications() {
  await liveContent();
  const publications = await getPublications();
  if (publications.length === 0) return null;

  return (
    <section id="publications" className={styles.section} aria-labelledby="publications-title">
      <div className="container">
        <Reveal className={styles.head}>
          <div>
            <p className="label muted">(In the press)</p>
            <h2 id="publications-title" className="display">
              Featured in <em className={styles.em}>publications</em>
            </h2>
            <span className={`rule ${styles.rule}`} aria-hidden="true" />
            <p className={`body ${styles.intro}`}>
              Our work covered by magazines, newspapers and design publications across India.
            </p>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <PublicationCarousel publications={publications} />
        </Reveal>
      </div>
    </section>
  );
}
