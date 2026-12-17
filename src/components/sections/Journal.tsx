import Link from "next/link";
import Reveal from "@/components/Reveal";
import BlogCard from "@/components/BlogCard";
import { IconArrowRight, IconArrowUpRight } from "@/components/icons";
import { getPosts, liveContent } from "@/lib/content";
import JournalCarousel from "./JournalCarousel";
import styles from "./Journal.module.css";

/** How many of the newest posts the home page shows. */
const LATEST = 8;

/** Home page: the newest blog posts in a carousel. Hidden until the first post is published. */
export default async function Journal() {
  await liveContent();
  const posts = (await getPosts()).slice(0, LATEST);
  if (posts.length === 0) return null;

  return (
    <section id="journal" className={styles.section} aria-labelledby="journal-title">
      <div className="container">
        <Reveal className={styles.head}>
          <div>
            <p className="label muted">(From the journal)</p>
            <h2 id="journal-title" className={`display ${styles.title}`}>
              Journal By <em className={styles.em}>Studio.B</em>
            </h2>
            <span className={`rule ${styles.rule}`} aria-hidden="true" />
            <p className={`body ${styles.intro}`}>
              Guides and stories on planning, architecture and interiors in Guwahati and Northeast India.
            </p>
          </div>
          <Link href="/blog" className={`btn ${styles.all}`}>
            All articles <IconArrowUpRight width={12} height={12} />
          </Link>
        </Reveal>
        <Reveal delay={0.1}>
          <JournalCarousel label="Latest blog posts">
            {posts.map((p) => (
              <BlogCard key={p.slug} post={p} href={`/blog/${p.slug}`} headingLevel={3} />
            ))}
            <Link href="/blog" className={styles.endCard}>
              <span className="label label-sm">(The journal)</span>
              <span className={styles.endTitle}>
                Every guide and story, <em>in one place.</em>
              </span>
              <span className={styles.endCta}>
                See all articles
                <span className={styles.endIcon} aria-hidden="true">
                  <IconArrowRight width={18} height={11} />
                </span>
              </span>
            </Link>
          </JournalCarousel>
        </Reveal>
      </div>
    </section>
  );
}
