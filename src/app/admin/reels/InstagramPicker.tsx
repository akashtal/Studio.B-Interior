"use client";

import { useActionState, useState, startTransition } from "react";
import { addReelFromInstagram, fillReelsFromInstagram, type FormState } from "../actions";
import { FormMessage } from "../ui";
import styles from "../admin.module.css";

type Item = { id: string; thumb?: string; caption?: string; date: string; onSite: boolean; hasVideo: boolean };

/** The connected account's latest reels, each with an "Add to website" button. */
export default function InstagramPicker({ items, full, missing }: { items: Item[]; full: boolean; missing: number }) {
  const [addState, add, adding] = useActionState<FormState, FormData>(addReelFromInstagram, {});
  const [fillState, fill, filling] = useActionState<FormState, FormData>(fillReelsFromInstagram, {});
  const [busyId, setBusyId] = useState<string | null>(null);
  const busy = adding || filling;
  const state = (fillState.at ?? 0) > (addState.at ?? 0) ? fillState : addState;

  const addOne = (id: string) => {
    setBusyId(id);
    const fd = new FormData();
    fd.set("igId", id);
    startTransition(() => add(fd));
  };

  return (
    <div className={styles.form} style={{ marginTop: 8 }}>
      <FormMessage state={state} />
      {missing > 0 && (
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.small}
            disabled={busy}
            onClick={() => startTransition(() => fill(new FormData()))}
          >
            {filling ? "Fetching… this can take a minute" : `Fill in missing thumbnails & videos (${missing})`}
          </button>
          <span className={styles.hint}>For reels already on the website that were added without them.</span>
        </div>
      )}
      <h3 className={styles.label} style={{ marginTop: 8 }}>
        Latest reels on Instagram
      </h3>
      {items.length === 0 ? (
        <p className={styles.empty}>No reels found on this Instagram account yet.</p>
      ) : (
        <ul className={styles.reelGrid}>
          {items.map((m) => (
            <li key={m.id} className={styles.reel}>
              {m.thumb ? (
                // Instagram's own image link, only shown here in the admin panel.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.thumb} alt="" className={styles.reelImg} referrerPolicy="no-referrer" loading="lazy" />
              ) : (
                <div className={styles.reelBlank}>No cover</div>
              )}
              <div className={styles.reelBody}>
                {m.caption && <p className={styles.reelTitle}>{m.caption}</p>}
                <p className={styles.hint}>
                  {m.date}
                  {!m.hasVideo && " · plays in Instagram’s player"}
                </p>
                {m.onSite ? (
                  <span className={styles.tag}>On website</span>
                ) : (
                  <button
                    type="button"
                    className={styles.small}
                    disabled={busy || full}
                    title={full ? "The website already has the maximum number of reels." : undefined}
                    onClick={() => addOne(m.id)}
                  >
                    {adding && busyId === m.id ? "Adding…" : "Add to website"}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {full && <p className={styles.hint}>The website already has the maximum number of reels. Delete one to add another.</p>}
    </div>
  );
}
