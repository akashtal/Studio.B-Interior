"use client";

import Link from "next/link";
import type { Publication } from "@/lib/publications";
import { updatePublication } from "../actions";
import { FormMessage, ImageField, SubmitButton, useAdminForm } from "../ui";
import styles from "../admin.module.css";

/** Edit an existing publication. On success the action returns to the list; on an error every field stays. */
export default function PublicationEditForm({ publication }: { publication: Publication }) {
  const { state, pending, onSubmit } = useAdminForm(updatePublication);

  return (
    <form onSubmit={onSubmit} className={styles.form}>
      <input type="hidden" name="id" value={publication.id} />
      <FormMessage state={state} />
      <ImageField
        name="cover"
        folder="publications"
        label="Cover image"
        current={publication.cover}
        hint="Choose a new image to replace the current one, or leave it to keep it. JPG, PNG or WebP, up to 8 MB."
      />
      <div className={styles.field}>
        <label className={styles.label} htmlFor="edit-pub-title">
          Feature title *
        </label>
        <input id="edit-pub-title" name="title" className={styles.input} maxLength={160} defaultValue={publication.title} required />
      </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="edit-pub-publisher">
          Publisher *
        </label>
        <input id="edit-pub-publisher" name="publisher" className={styles.input} maxLength={120} defaultValue={publication.publisher} required />
      </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="edit-pub-date">
          Date
        </label>
        <input id="edit-pub-date" name="date" className={styles.input} maxLength={40} defaultValue={publication.date} placeholder="e.g. March 2026" />
      </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="edit-pub-url">
          Article link
        </label>
        <input id="edit-pub-url" name="url" type="url" className={styles.input} defaultValue={publication.url} placeholder="https://…" />
      </div>
      <div className={styles.actions}>
        <SubmitButton busy={pending} pending="Saving…">
          Save changes
        </SubmitButton>
        <Link href="/admin/publications" className={styles.small}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
