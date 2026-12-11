"use client";

import Link from "next/link";
import type { Reel } from "@/lib/reels";
import { updateReel } from "../actions";
import { FormMessage, ImageField, SubmitButton, useAdminForm } from "../ui";
import styles from "../admin.module.css";

/** Edit an existing reel. On success the action returns to the reel list; on an error every field stays. */
export default function ReelEditForm({ reel }: { reel: Reel }) {
  const { state, pending, onSubmit } = useAdminForm(updateReel);

  return (
    <form onSubmit={onSubmit} className={styles.form}>
      <input type="hidden" name="id" value={reel.id} />
      <FormMessage state={state} />
      <ImageField
        name="thumbnail"
        folder="reels"
        label="Thumbnail"
        tall
        current={reel.poster}
        hint="Choose a new image to replace the current one, or leave it to keep it. JPG, PNG or WebP, up to 8 MB."
      />
      <div className={styles.field}>
        <label className={styles.label} htmlFor="edit-url">
          Instagram reel link *
        </label>
        <input id="edit-url" name="url" type="url" className={styles.input} defaultValue={reel.url} required />
      </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="edit-title">
          Title
        </label>
        <input id="edit-title" name="title" className={styles.input} maxLength={120} defaultValue={reel.title} />
      </div>
      <div className={styles.actions}>
        <SubmitButton busy={pending} pending="Saving…">
          Save changes
        </SubmitButton>
        <Link href="/admin/reels" className={styles.small}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
