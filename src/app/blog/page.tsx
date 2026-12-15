import type { Metadata } from "next";
import { Suspense } from "react";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import BlogCard from "@/components/BlogCard";
import { getPosts, liveContent } from "@/lib/content";
import styles from "./blog.module.css";

export const metadata: Metadata = {
  title: "Journal — Architecture & Interior Ideas",
  description:
    "Ideas, guides and project stories on architecture, interiors and building in Guwahati and Northeast India from Studio.B Architects.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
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

        <Suspense fallback={<div className={styles.grid} aria-busy="true" />}>
          <PostList />
        </Suspense>
      </main>
    </>
  );
}

async function PostList() {
  await liveContent();
  const posts = await getPosts();
  return posts.length === 0 ? (
    <p className={`body ${styles.empty}`}>Our first articles are on their way. Check back soon.</p>
  ) : (
    <ul className={styles.grid}>
      {posts.map((p, i) => (
        <Reveal as="li" key={p.slug} delay={(i % 3) * 0.08}>
          <BlogCard post={p} href={`/blog/${p.slug}`} eager={i < 3} />
        </Reveal>
      ))}
    </ul>
  );
}
