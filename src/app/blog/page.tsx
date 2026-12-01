import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import { formatDate } from "@/lib/blog";
import { getPosts } from "@/lib/content";
import styles from "./blog.module.css";

export const metadata: Metadata = {
  title: "Blog — Architecture & Interior Ideas",
  description:
    "Ideas, guides and project stories on architecture, interiors and building in Guwahati and Northeast India from Studio.B Architects.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <div id="top" />
      <Header cta />
      <main id="main" className={`container ${styles.section}`}>
        <Reveal className={styles.head}>
          <p className="label muted">(Journal)</p>
          <h1 className="display">
            Notes on <em className={styles.em}>design</em>
          </h1>
          <span className={`rule ${styles.rule}`} aria-hidden="true" />
          <p className={`body ${styles.intro}`}>
            Ideas, practical guides and stories from our projects across Guwahati and Northeast India.
          </p>
        </Reveal>

        {posts.length === 0 ? (
          <p className={`body ${styles.empty}`}>Our first articles are on their way. Check back soon.</p>
        ) : (
          <ul className={styles.grid}>
            {posts.map((p, i) => (
              <Reveal as="li" key={p.slug} delay={(i % 3) * 0.08}>
                <Link href={`/blog/${p.slug}`} className={styles.card}>
                  <div className={styles.media}>
                    {p.cover ? (
                      <Image src={p.cover} alt="" fill unoptimized sizes="(max-width: 809px) 100vw, 33vw" />
                    ) : (
                      <span className={styles.noImg} aria-hidden="true">
                        B.
                      </span>
                    )}
                  </div>
                  <p className={`label muted ${styles.date}`}>
                    <time dateTime={p.date}>{formatDate(p.date)}</time>
                  </p>
                  <h2 className={styles.cardTitle}>{p.title}</h2>
                  <p className={`body-sm ${styles.excerpt}`}>{p.excerpt}</p>
                </Link>
              </Reveal>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
