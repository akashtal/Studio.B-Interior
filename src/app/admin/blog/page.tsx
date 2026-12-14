import type { Metadata } from "next";
import Link from "next/link";
import { formatDate, parsePost, type Post } from "@/lib/blog";
import { listText, readText } from "@/lib/storage";
import AdminShell from "../AdminShell";
import { deletePost } from "../actions";
import { ConfirmButton } from "../ui";
import styles from "../admin.module.css";

export const metadata: Metadata = { title: "Blog" };

export default async function AdminBlog({ searchParams }: PageProps<"/admin/blog">) {
  const { saved } = await searchParams;
  const files = await listText("blog");
  const posts = (await Promise.all(files.map(async (f) => parsePost((await readText("blog", f)) ?? ""))))
    .filter((p): p is Post => p !== null)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <AdminShell
      active="blog"
      title="Blog"
      sub="Posts appear on the website’s Blog page as soon as you publish them."
      aside={
        <Link href="/admin/blog/editor" className="btn btn-solid">
          + New post
        </Link>
      }
    >
      {typeof saved === "string" && (
        <p className={`${styles.msg} ${styles.msgOk}`} role="status" style={{ marginBottom: 20 }}>
          Post saved and published. <Link href={`/blog/${saved}`} style={{ textDecoration: "underline" }}>View it on the site ↗</Link>
        </p>
      )}
      {posts.length === 0 ? (
        <p className={styles.empty}>No posts yet. Click “New post” to write the first one.</p>
      ) : (
        <ul className={styles.list}>
          {posts.map((p) => (
            <li key={p.slug} className={`${styles.row} ${p.cover ? "" : styles.rowNoImg}`}>
              {p.cover && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.cover} alt="" className={styles.thumb} />
              )}
              <div>
                <p className={styles.rowTitle}>{p.title}</p>
                <p className={styles.rowMeta}>
                  {p.category ? `${p.category} · ` : ""}{formatDate(p.date)} · /blog/{p.slug}
                </p>
              </div>
              <div className={styles.rowActions}>
                <Link href={`/blog/${p.slug}`} className={styles.small} target="_blank">
                  View
                </Link>
                <Link href={`/admin/blog/editor?slug=${p.slug}`} className={styles.small}>
                  Edit
                </Link>
                <form action={deletePost}>
                  <input type="hidden" name="slug" value={p.slug} />
                  <ConfirmButton className={`${styles.small} ${styles.danger}`} message={`Delete “${p.title}”? This can’t be undone.`}>
                    Delete
                  </ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
