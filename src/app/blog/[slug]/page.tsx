import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import PostBody from "@/components/PostBody";
import { formatDate } from "@/lib/blog";
import { getPost, getPosts, liveContent } from "@/lib/content";
import { breadcrumbs, site } from "@/lib/site";
import styles from "../blog.module.css";

// No per-post pages are built ahead of time: every post uses the same pre-built frame (header)
// and its content renders per visit from the cached data (see liveContent in src/lib/content.ts).
// That way an edit in the admin panel shows on the next visit, and survives server restarts.

export async function generateMetadata({
  params,
}: PageProps<"/blog/[slug]">): Promise<Metadata> {
  await liveContent();
  const post = await getPost((await params).slug);
  if (!post) return { title: "Post not found" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.date,
      modifiedTime: post.updated,
      images: post.cover ? [{ url: post.cover }] : undefined,
    },
  };
}

// The header renders straight away; the post itself streams in once the URL's slug is known.
export default function PostPage({ params }: PageProps<"/blog/[slug]">) {
  return (
    <>
      <div id="top" />
      <Header cta />
      <main id="main">
        <Suspense
          fallback={
            <div className={`container ${styles.article}`} aria-busy="true" />
          }
        >
          <PostContent params={params} />
        </Suspense>
      </main>
    </>
  );
}

async function PostContent({
  params,
}: {
  params: PageProps<"/blog/[slug]">["params"];
}) {
  await liveContent();
  const post = await getPost((await params).slug);
  if (!post) notFound();

  // Neighbours in the journal (newest first). With only one post there is nothing to link to.
  const posts = await getPosts();
  const i = posts.findIndex((p) => p.slug === post.slug);
  const many = i !== -1 && posts.length > 1;
  const older = many ? posts[(i + 1) % posts.length] : null;
  // With two posts both would be the same article: then only "Next" is shown.
  const newer = many && posts.length > 2 ? posts[(i - 1 + posts.length) % posts.length] : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.excerpt,
        datePublished: post.date,
        dateModified: post.updated ?? post.date,
        image: post.cover
          ? post.cover.startsWith("http")
            ? post.cover
            : `${site.url}${post.cover}`
          : undefined,
        author: {
          "@id": `${site.url}/#business`,
          "@type": "Organization",
          name: site.name,
          url: site.url,
        },
        publisher: { "@id": `${site.url}/#business` },
        mainEntityOfPage: `${site.url}/blog/${post.slug}`,
        inLanguage: "en-IN",
      },
      breadcrumbs([
        ["Home", "/"],
        ["Journal", "/blog"],
        [post.title, `/blog/${post.slug}`],
      ]),
    ],
  };

  return (
    <>
      <article className={`container ${styles.article}`}>
        <header className={styles.articleHead}>
          <Link href="/blog" className={`label ${styles.back}`}>
            ← All posts
          </Link>
          <p className={styles.kicker}>
            Journal by Studio.B{post.category ? ` · ${post.category}` : ""}
          </p>
          <h1 className={styles.articleTitle}>{post.title}</h1>
          {post.subtitle && <p className={styles.subtitle}>{post.subtitle}</p>}
          <p className={styles.byline}>
            {post.byline && <>{post.byline} · </>}
            <time dateTime={post.date}>{formatDate(post.date)}</time>
          </p>
        </header>
        {post.cover && (
          <figure className={styles.cover}>
            <Image
              src={post.cover}
              alt=""
              width={post.coverWidth ?? 1600}
              height={post.coverHeight ?? 1000}
              unoptimized
              preload
            />
          </figure>
        )}
        <PostBody body={post.body} className={styles.prose} />
        <div className={styles.cta}>
          <p className={styles.ctaText}>Planning a space of your own?</p>
          <Link href="/contact" className="btn btn-solid">
            Start your project
          </Link>
        </div>
        {/* Keep reading: the next (older) article and the previous (newer) one; it loops round. */}
        {older && (
          <nav className={styles.pager} aria-label="More articles">
            {newer ? (
              <Link href={`/blog/${newer.slug}`} className={styles.pagerLink} rel="prev">
                <span className="label muted">← Previous article</span>
                <span className={styles.pagerTitle}>{newer.title}</span>
              </Link>
            ) : (
              <span aria-hidden="true" />
            )}
            <Link href={`/blog/${older.slug}`} className={`${styles.pagerLink} ${styles.pagerNext}`} rel="next">
              <span className="label muted">Next article →</span>
              <span className={styles.pagerTitle}>{older.title}</span>
            </Link>
          </nav>
        )}
      </article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
