import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import PostBody from "@/components/PostBody";
import { formatDate } from "@/lib/blog";
import { getPost, getPosts } from "@/lib/content";
import { site } from "@/lib/site";
import styles from "../blog.module.css";

// Posts that exist at build time are prerendered; posts published later from the admin panel
// are rendered on their first visit and then cached. With Cache Components the list must not
// be empty, so a placeholder is used when there are no posts yet (it renders a 404).
export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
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
        <Suspense fallback={<div className={`container ${styles.article}`} aria-busy="true" />}>
          <PostContent params={params} />
        </Suspense>
      </main>
    </>
  );
}

async function PostContent({ params }: { params: PageProps<"/blog/[slug]">["params"] }) {
  const post = await getPost((await params).slug);
  if (!post) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    image: post.cover ? `${site.url}${post.cover}` : undefined,
    author: { "@type": "Organization", name: site.name },
    publisher: { "@id": `${site.url}/#business` },
    mainEntityOfPage: `${site.url}/blog/${post.slug}`,
  };

  return (
    <>
      <article className={`container ${styles.article}`}>
        <header className={styles.articleHead}>
          <Link href="/blog" className={`label ${styles.back}`}>
            ← All posts
          </Link>
          <p className={styles.kicker}>Journal by Studio.B{post.category ? ` · ${post.category}` : ""}</p>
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
      </article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
