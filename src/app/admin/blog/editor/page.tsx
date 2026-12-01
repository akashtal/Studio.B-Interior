import type { Metadata } from "next";
import Link from "next/link";
import { parsePost, type Post } from "@/lib/blog";
import { readText } from "@/lib/storage";
import AdminShell from "../../AdminShell";
import PostForm from "./PostForm";
import styles from "../../admin.module.css";

export const metadata: Metadata = { title: "Write a post" };

export default async function PostEditor({ searchParams }: PageProps<"/admin/blog/editor">) {
  const { slug } = await searchParams;
  let post: Post | null = null;
  if (typeof slug === "string" && /^[a-z0-9-]+$/.test(slug)) post = parsePost((await readText("blog", `${slug}.md`)) ?? "");

  return (
    <AdminShell
      active="blog"
      title={post ? "Edit post" : "New post"}
      aside={
        <Link href="/admin/blog" className={styles.small}>
          ← All posts
        </Link>
      }
    >
      {typeof slug === "string" && !post ? (
        <p className={styles.empty}>That post doesn’t exist any more.</p>
      ) : (
        <PostForm post={post} />
      )}
    </AdminShell>
  );
}
