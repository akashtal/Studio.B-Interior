import type { Metadata } from "next";
import Link from "next/link";
import { MAX_REELS, seedReels, type Reel } from "@/lib/reels";
import { readJson } from "@/lib/storage";
import AdminShell from "../AdminShell";
import { deleteReel } from "../actions";
import { ConfirmButton } from "../ui";
import { instagramStatus } from "@/lib/instagram";
import InstagramPanel from "./InstagramPanel";
import ReelEditForm from "./ReelEditForm";
import ReelForm from "./ReelForm";
import styles from "../admin.module.css";

export const metadata: Metadata = { title: "Instagram Reels" };

export default async function AdminReels({ searchParams }: PageProps<"/admin/reels">) {
  const { edit, saved, ig } = await searchParams;
  const reels = await readJson<Reel[]>("reels.json", seedReels);
  const igConnected = (await instagramStatus()).connected;
  const full = reels.length >= MAX_REELS;
  const editing = typeof edit === "string" ? reels.find((r) => r.id === edit) : undefined;

  return (
    <AdminShell
      active="reels"
      title="Instagram Reels"
      sub={`Shown in the “Spaces in motion” carousel on the home page, newest first. Up to ${MAX_REELS} reels.`}
    >
      {saved && (
        <p className={`${styles.msg} ${styles.msgOk}`} role="status" style={{ marginBottom: 20 }}>
          Reel updated. The website shows the change now.
        </p>
      )}
      <InstagramPanel reels={reels} full={full} result={typeof ig === "string" ? ig : undefined} />
      <div className={styles.grid2}>
        <div>
          <div className={`${styles.meter} ${full ? styles.meterFull : ""}`} style={{ marginBottom: 20 }}>
            <span>
              {reels.length} / {MAX_REELS} reels
            </span>
            <span className={styles.meterBar} aria-hidden="true">
              <span
                className={styles.meterFill}
                style={{ display: "block", width: `${(reels.length / MAX_REELS) * 100}%` }}
              />
            </span>
          </div>
          {reels.length === 0 ? (
            <p className={styles.empty}>No reels yet. Add the first one with the form.</p>
          ) : (
            <ul className={styles.reelGrid}>
              {reels.map((r) => (
                <li
                  key={r.id}
                  className={styles.reel}
                  style={editing?.id === r.id ? { outline: "2px solid var(--ink)", outlineOffset: 2 } : undefined}
                >
                  {r.poster ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.poster} alt="" className={styles.reelImg} />
                  ) : (
                    <div className={styles.reelBlank}>No thumbnail</div>
                  )}
                  <div className={styles.reelBody}>
                    {r.title && <p className={styles.reelTitle}>{r.title}</p>}
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className={styles.reelLink}>
                      {r.url.replace("https://www.", "")}
                    </a>
                    <div className={styles.rowActions} style={{ justifyContent: "flex-start" }}>
                      <Link
                        href={`/admin/reels?edit=${encodeURIComponent(r.id)}`}
                        className={styles.small}
                        scroll={false}
                      >
                        Edit
                      </Link>
                      <form action={deleteReel}>
                        <input type="hidden" name="id" value={r.id} />
                        <ConfirmButton
                          className={`${styles.small} ${styles.danger}`}
                          message="Delete this reel and its thumbnail from the website?"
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
              <h2 className={styles.panelTitle}>Edit reel</h2>
              {/* key: switching to another reel's Edit starts a fresh form */}
              <ReelEditForm key={editing.id} reel={editing} />
            </>
          ) : (
            <>
              <h2 className={styles.panelTitle}>Add a reel</h2>
              {full ? (
                <p className={`${styles.msg} ${styles.msgInfo}`}>
                  The website already has {MAX_REELS} reels, the maximum. Delete one to add a new reel.
                </p>
              ) : (
                <ReelForm igConnected={igConnected} />
              )}
            </>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
