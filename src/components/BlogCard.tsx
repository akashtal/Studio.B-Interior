import Link from "next/link";
import { formatDate, type PostMeta } from "@/lib/blog";
import styles from "./BlogCard.module.css";

type CardPost = Pick<PostMeta, "title" | "date" | "excerpt" | "cover" | "category" | "subtitle" | "byline" | "imageTag">;

/**
 * Blog card: cover photo with an optional label pill, then "Journal by Studio.B · <category>",
 * the title in bold caps, a large subtitle (or the summary) and a byline (or the date).
 * Used on the Blog page and as the live preview in the admin post editor, so both always match.
 */
export default function BlogCard({ post, href, eager }: { post: CardPost; href?: string; eager?: boolean }) {
  const lead = post.subtitle || post.excerpt;
  const inner = (
    <>
      <div className={styles.media}>
        {post.cover ? (
          // Covers are already sized by Cloudinary; the admin preview also shows not-yet-saved local files.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.cover} alt="" loading={eager ? "eager" : "lazy"} decoding="async" />
        ) : (
          <span className={styles.noImg} aria-hidden="true">
            B.
          </span>
        )}
        {post.imageTag && <span className={styles.pill}>{post.imageTag}</span>}
      </div>
      <div className={styles.body}>
        <p className={styles.eyebrow}>
          Journal by Studio.B{post.category ? ` · ${post.category}` : ""}
        </p>
        <h2 className={styles.title}>{post.title || "Post title"}</h2>
        {lead && <p className={styles.lead}>{lead}</p>}
        <p className={styles.byline}>
          {post.byline || <time dateTime={post.date}>{formatDate(post.date)}</time>}
        </p>
      </div>
    </>
  );
  return href ? (
    <Link href={href} className={styles.card}>
      {inner}
    </Link>
  ) : (
    <div className={styles.card}>{inner}</div>
  );
}
