"use client";

import { addReel } from "../actions";
import { FormMessage, ImageField, SubmitButton, useAdminForm } from "../ui";
import styles from "../admin.module.css";

export default function ReelForm({ igConnected = false }: { igConnected?: boolean }) {
  const { state, pending, onSubmit, formKey } = useAdminForm(addReel);

  return (
    <div className={styles.form}>
      <FormMessage state={state} />
      {/* Remounts empty after a successful add; keeps everything after an error. */}
      <form onSubmit={onSubmit} className={styles.form} key={formKey}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="url">
            Instagram reel link *
          </label>
          <input id="url" name="url" type="url" className={styles.input} placeholder="https://www.instagram.com/reel/…" required />
          <p className={styles.hint}>On Instagram: open the reel → ••• → Copy link, then paste it here.</p>
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="reel-title">
            Title
          </label>
          <input id="reel-title" name="title" className={styles.input} maxLength={120} />
          <p className={styles.hint}>Optional. Shown under the reel on the website.</p>
        </div>
        <ImageField
          name="thumbnail"
        folder="reels"
          label={igConnected ? "Thumbnail (optional)" : "Thumbnail"}
          required={!igConnected}
          tall
          hint={
            igConnected
              ? "Leave empty to take the thumbnail and video from Instagram automatically. Or choose a portrait image (9:16) to use instead."
              : "Portrait image (9:16 works best), JPG, PNG or WebP, up to 8 MB."
          }
        />
        <SubmitButton busy={pending} pending={igConnected ? "Adding… fetching from Instagram" : "Adding…"}>
          Add reel
        </SubmitButton>
      </form>
    </div>
  );
}
