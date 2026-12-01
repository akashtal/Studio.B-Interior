import type { Metadata } from "next";
import { seedProjects, type Project } from "@/lib/projects";
import { readJson } from "@/lib/storage";
import AdminShell from "../AdminShell";
import { deleteProject, toggleFeatured } from "../actions";
import { ConfirmButton } from "../ui";
import ProjectForm from "./ProjectForm";
import styles from "../admin.module.css";

export const metadata: Metadata = { title: "Projects" };

export default async function AdminProjects() {
  const projects = await readJson<Project[]>("projects.json", seedProjects);

  return (
    <AdminShell
      active="projects"
      title="Projects"
      sub="All projects appear on the Projects page. Featured ones also show on the home page."
    >
      <div className={styles.grid2}>
        <div>
          {projects.length === 0 ? (
            <p className={styles.empty}>No projects yet. Add one with the form.</p>
          ) : (
            <ul className={styles.list}>
              {projects.map((p) => (
                <li key={p.slug} className={styles.row}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt="" className={styles.thumb} />
                  <div>
                    <p className={styles.rowTitle}>
                      {p.title}
                      {p.featured && <span className={styles.tag}>Home page</span>}
                    </p>
                    <p className={styles.rowMeta}>
                      {p.category} · {p.location}
                    </p>
                  </div>
                  <div className={styles.rowActions}>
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

        <div className={`${styles.panel} ${styles.sticky}`}>
          <h2 className={styles.panelTitle}>Add a project</h2>
          <ProjectForm />
        </div>
      </div>
    </AdminShell>
  );
}
