import Link from "next/link";
import { parsePost } from "@/lib/blog";
import { seedProjects, type Project } from "@/lib/projects";
import { MAX_PUBLICATIONS, seedPublications, type Publication } from "@/lib/publications";
import { MAX_REELS, seedReels, type Reel } from "@/lib/reels";
import { listText, readJson, readText } from "@/lib/storage";
import AdminShell from "./AdminShell";
import SecurityPanel from "./SecurityPanel";
import styles from "./admin.module.css";

export default async function AdminHome() {
  const [projects, reels, publications, postFiles] = await Promise.all([
    readJson<Project[]>("projects.json", seedProjects),
    readJson<Reel[]>("reels.json", seedReels),
    readJson<Publication[]>("publications.json", seedPublications),
    listText("blog"),
  ]);
  const posts = (await Promise.all(postFiles.map(async (f) => parsePost((await readText("blog", f)) ?? "")))).filter(
    Boolean
  );

  return (
    <AdminShell active="home" title="Dashboard" sub="Manage what appears on the Studio.B website.">
      <div className={styles.cards}>
        <Link href="/admin/blog" className={styles.card}>
          <p className={styles.cardCount}>{posts.length}</p>
          <p className={styles.cardLabel}>Blog posts</p>
          <p className={styles.cardHint}>Write and publish articles for the blog page.</p>
        </Link>
        <Link href="/admin/reels" className={styles.card}>
          <p className={styles.cardCount}>
            {reels.length}
            <span style={{ fontSize: 24, color: "var(--ink-muted)" }}> / {MAX_REELS}</span>
          </p>
          <p className={styles.cardLabel}>Instagram reels</p>
          <p className={styles.cardHint}>Reels shown in the home page carousel.</p>
        </Link>
        <Link href="/admin/publications" className={styles.card}>
          <p className={styles.cardCount}>
            {publications.length}
            <span style={{ fontSize: 24, color: "var(--ink-muted)" }}> / {MAX_PUBLICATIONS}</span>
          </p>
          <p className={styles.cardLabel}>Publications</p>
          <p className={styles.cardHint}>Press features shown below Instagram Reels on the home page.</p>
        </Link>
        <Link href="/admin/projects" className={styles.card}>
          <p className={styles.cardCount}>{projects.length}</p>
          <p className={styles.cardLabel}>Projects</p>
          <p className={styles.cardHint}>{projects.filter((p) => p.featured).length} featured on the home page.</p>
        </Link>
      </div>
      <SecurityPanel />
    </AdminShell>
  );
}
