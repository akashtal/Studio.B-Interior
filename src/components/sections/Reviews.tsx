import Image from "next/image";
import Reveal from "@/components/Reveal";
import { IconArrowUpRight } from "@/components/icons";
import { letters, reviewSummary, type Review } from "@/lib/reviews";
import { site } from "@/lib/site";
import styles from "./Reviews.module.css";

function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={`${styles.stars} ${className ?? ""}`} role="img" aria-label={`${rating} out of 5 stars`}>
      {"★★★★★".slice(0, rating)}
      <span className={styles.starsOff}>{"★★★★★".slice(rating)}</span>
    </span>
  );
}

// Google's export has no profile photos, so each reviewer gets their initial on a warm colour
// picked from their name (the same name always gets the same colour).
const tones = ["#46231a", "#8a5a2b", "#e8961e", "#6b4436", "#a0522d", "#5c6b4a"];
function Avatar({ name }: { name: string }) {
  const letter = name.replace(/^(mr|mrs|ms|dr)\.?\s*/i, "").trim().charAt(0).toUpperCase() || "?";
  const tone = tones[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % tones.length];
  return (
    <span className={styles.avatar} style={{ backgroundColor: tone }} aria-hidden="true">
      {letter}
    </span>
  );
}

function Card({ r }: { r: Review }) {
  return (
    <li className={styles.card} data-size={r.text.length > 140 ? "long" : r.text.length < 45 ? "short" : undefined}>
      <div className={styles.who}>
        <Avatar name={r.name} />
        <div>
          <p className={styles.name}>{r.name}</p>
          <Stars rating={r.rating} />
        </div>
      </div>
      {r.text ? (
        <blockquote className={styles.text}>“{r.text}”</blockquote>
      ) : (
        <p className={styles.noText}>Rated {r.rating} stars on Google</p>
      )}
    </li>
  );
}

/** A row of review cards that scrolls on its own, in a loop (paused on hover; still for reduced motion). */
function Marquee({ items, reverse, label }: { items: Review[]; reverse?: boolean; label: string }) {
  // About 5s per card keeps every row at the same reading speed
  const style = { ["--dur" as string]: `${items.length * 5}s` };
  return (
    <div className={styles.marquee} data-reverse={reverse ? "" : undefined} style={style}>
      <div className={styles.track}>
        <ul className={styles.row} aria-label={label}>
          {items.map((r, i) => (
            <Card key={`${r.name}-${r.date}-${i}`} r={r} />
          ))}
        </ul>
        {/* Second copy so the loop has no gap; hidden from screen readers */}
        <ul className={styles.row} aria-hidden="true">
          {items.map((r, i) => (
            <Card key={`copy-${r.name}-${r.date}-${i}`} r={r} />
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Home page: Google reviews (every one from the profile export) and clients' handwritten letters. */
export default function Reviews() {
  const { count, average, written, ratingOnly } = reviewSummary;
  return (
    <section id="reviews" className={styles.section} aria-labelledby="reviews-title">
      <div className="container">
        <Reveal className={styles.head}>
          <div>
            <p className="label muted">(Client reviews)</p>
            <h2 id="reviews-title" className={`display ${styles.title}`}>
              Kind words from <em className={styles.em}>our clients</em>
            </h2>
            <span className={`rule ${styles.rule}`} aria-hidden="true" />
          </div>
          <div className={styles.score}>
            <p className={styles.average}>{average.toFixed(1)}</p>
            <div>
              <Stars rating={Math.round(average)} />
              <p className={styles.count}>{count} reviews on Google</p>
              <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className={styles.google}>
                See us on Google <IconArrowUpRight width={11} height={11} />
              </a>
            </div>
          </div>
        </Reveal>

        {/* Handwritten letters: small, each opens full size in a new tab */}
        <ul className={styles.letters} aria-label="Client testimonial letters">
          {letters.map((l, i) => (
            <Reveal as="li" key={l.src} delay={i * 0.08} className={styles.letter}>
              <a href={l.src} target="_blank" rel="noopener noreferrer" className={styles.letterLink}>
                <Image src={l.src} alt={l.alt} width={l.width} height={l.height} sizes="180px" className={styles.letterPic} />
              </a>
              <figure className={styles.letterText}>
                <blockquote>“{l.excerpt}”</blockquote>
                <figcaption>
                  <strong>{l.name}</strong>
                  <br />
                  {l.title}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>

      {/* Google reviews: two rows moving in opposite directions, full width */}
      <div className={styles.rows}>
        <Marquee items={written} label="Google reviews" />
        {ratingOnly.length > 0 && <Marquee items={ratingOnly} reverse label="Google star ratings" />}
      </div>
    </section>
  );
}
