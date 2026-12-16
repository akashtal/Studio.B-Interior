import type { Metadata } from "next";
import Link from "next/link";
import { projectCategories, seedProjects, type Project } from "@/lib/projects";
import { readJson } from "@/lib/storage";
import AdminShell from "../AdminShell";
import { deleteProject, toggleFeatured } from "../actions";
import { ConfirmButton } from "../ui";
import ProjectForm from "./ProjectForm";
import styles from "../admin.module.css";

export const metadata: Metadata = { title: "Projects" };

export default async function AdminProjects({ searchParams }: PageProps<"/admin/projects">) {
  const { edit, saved } = await searchParams;
  const projects = await readJson<Project[]>("projects.json", seedProjects);
  const editing = typeof edit === "string" ? projects.find((p) => p.slug === edit) : undefined;
  const savedProject = typeof saved === "string" ? projects.find((p) => p.slug === saved) : undefined;

  return (
    <AdminShell
      active="projects"
      title="Projects"
      sub="All projects appear on the Projects page, and each has its own page with its photos and details. Featured ones also show on the home page."
    >
      {savedProject && (
        <p className={`${styles.msg} ${styles.msgOk}`} role="status" style={{ marginBottom: 20 }}>
          “{savedProject.title}” updated. The website shows the change now.{" "}
          <a href={`/projects/${savedProject.slug}`} target="_blank" rel="noopener noreferrer">
            View its page ↗
          </a>
        </p>
      )}
      <div className={styles.grid2}>
        <div>
          {projects.length === 0 ? (
            <p className={styles.empty}>No projects yet. Add one with the form.</p>
          ) : (
            <ul className={styles.list}>
              {projects.map((p) => (
                <li
                  key={p.slug}
                  className={styles.row}
                  style={editing?.slug === p.slug ? { outline: "2px solid var(--ink)", outlineOffset: 2 } : undefined}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt="" className={styles.thumb} />
                  <div>
                    <p className={styles.rowTitle}>
                      {p.title}
                      {p.featured && <span className={styles.tag}>Home page</span>}
                    </p>
                    <p className={styles.rowMeta}>
                      {projectCategories(p).join(" + ")} · {p.location} · {1 + (p.gallery?.length ?? 0)} photo
                      {p.gallery?.length ? "s" : ""}
                    </p>
                  </div>
                  <div className={styles.rowActions}>
                    <Link href={`/admin/projects?edit=${encodeURIComponent(p.slug)}`} className={styles.small} scroll={false}>
                      Edit
                    </Link>
                    <a href={`/projects/${p.slug}`} target="_blank" rel="noopener noreferrer" className={styles.small}>
                      View ↗
                    </a>
                    <form action={toggleFeatured}>
                      <input type="hidden" name="slug" value={p.slug} />
                      <button type="submit" className={styles.small}>
                        {p.featured ? "Remove from home" : "Show on home"}
                      </button>
                    </form>
                    <form action={deleteProject}>
                      <input type="hidden" name="slug" value={p.slug} />
                      <ConfirmButton
                        className={`${styles.small} ${styles.danger}`}
                        message={`Delete “${p.title}” from the website? This can’t be undone.`}
                      >
                        Delete
                      </ConfirmButton>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={styles.panel}>
          {editing ? (
            <>
              <h2 className={styles.panelTitle}>Edit “{editing.title}”</h2>
              <ProjectForm key={editing.slug} project={editing} />
            </>
          ) : (
            <>
              <h2 className={styles.panelTitle}>Add a project</h2>
              <ProjectForm key="new" />
            </>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
