import type { Metadata } from "next";
import Link from "next/link";
import { MAX_PUBLICATIONS, seedPublications, type Publication } from "@/lib/publications";
import { readJson } from "@/lib/storage";
import AdminShell from "../AdminShell";
import { deletePublication, movePublication } from "../actions";
import { ConfirmButton } from "../ui";
import PublicationEditForm from "./PublicationEditForm";
import PublicationForm from "./PublicationForm";
import styles from "../admin.module.css";

export const metadata: Metadata = { title: "Publications" };

export default async function AdminPublications({ searchParams }: PageProps<"/admin/publications">) {
  const { edit, saved } = await searchParams;
  const publications = await readJson<Publication[]>("publications.json", seedPublications);
  const full = publications.length >= MAX_PUBLICATIONS;
  const editing = typeof edit === "string" ? publications.find((p) => p.id === edit) : undefined;

  return (
    <AdminShell
      active="publications"
      title="Publications"
      sub={`Shown in the “Featured in” section on the home page, below Instagram Reels. Up to ${MAX_PUBLICATIONS} items.`}
    >
      {saved && (
        <p className={`${styles.msg} ${styles.msgOk}`} role="status" style={{ marginBottom: 20 }}>
          Publication updated. The website shows the change now.
        </p>
      )}
      <div className={styles.grid2}>
        <div>
          <div className={`${styles.meter} ${full ? styles.meterFull : ""}`} style={{ marginBottom: 20 }}>
            <span>
              {publications.length} / {MAX_PUBLICATIONS} publications
            </span>
            <span className={styles.meterBar} aria-hidden="true">
              <span
                className={styles.meterFill}
                style={{ display: "block", width: `${(publications.length / MAX_PUBLICATIONS) * 100}%` }}
              />
            </span>
          </div>
          {publications.length === 0 ? (
            <p className={styles.empty}>No publications yet. Add the first one with the form.</p>
          ) : (
            <ul className={styles.pubGrid}>
              {publications.map((p, i) => (
                <li
                  key={p.id}
                  className={styles.pub}
                  style={editing?.id === p.id ? { outline: "2px solid var(--ink)", outlineOffset: 2 } : undefined}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.cover} alt="" className={styles.pubImg} />
                  <div className={styles.pubBody}>
                    <p className={styles.pubPublisher}>{p.publisher}{p.date ? ` · ${p.date}` : ""}</p>
                    <p className={styles.pubTitle}>{p.title}</p>
                    {p.url && (
                      <a href={p.url} target="_blank" rel="noopener noreferrer" className={styles.pubLink}>
                        {p.url.replace(/^https?:\/\/(www\.)?/, "")}
                      </a>
                    )}
                    <div className={styles.rowActions} style={{ justifyContent: "flex-start" }}>
                      <form action={movePublication}>
                        <input type="hidden" name="id" value={p.id} />
                        <input type="hidden" name="dir" value="up" />
                        <button type="submit" className={styles.iconBtn} disabled={i === 0} aria-label="Move earlier" style={{ border: "1px solid var(--line)" }}>
                          ←
                        </button>
                      </form>
                      <form action={movePublication}>
                        <input type="hidden" name="id" value={p.id} />
                        <input type="hidden" name="dir" value="down" />
                        <button
                          type="submit"
                          className={styles.iconBtn}
                          disabled={i === publications.length - 1}
                          aria-label="Move later"
                          style={{ border: "1px solid var(--line)" }}
                        >
                          →
                        </button>
                      </form>
                      <Link href={`/admin/publications?edit=${encodeURIComponent(p.id)}`} className={styles.small} scroll={false}>
                        Edit
                      </Link>
                      <form action={deletePublication}>
                        <input type="hidden" name="id" value={p.id} />
                        <ConfirmButton
                          className={`${styles.small} ${styles.danger}`}
                          message="Delete this publication and its cover from the website?"
                        >
                          Delete
                        </ConfirmButton>
                      </form>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={`${styles.panel} ${styles.sticky}`}>
          {editing ? (
            <>
              <h2 className={styles.panelTitle}>Edit publication</h2>
              {/* key: switching to another publication's Edit starts a fresh form */}
              <PublicationEditForm key={editing.id} publication={editing} />
            </>
          ) : (
            <>
              <h2 className={styles.panelTitle}>Add a publication</h2>
              {full ? (
                <p className={`${styles.msg} ${styles.msgInfo}`}>
                  The website already has {MAX_PUBLICATIONS} publications, the maximum. Delete one to add a new one.
                </p>
              ) : (
                <PublicationForm />
              )}
            </>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
