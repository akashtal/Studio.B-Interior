"use client";

import { addPublication } from "../actions";
import { FormMessage, ImageField, SubmitButton, useAdminForm } from "../ui";
import styles from "../admin.module.css";

export default function PublicationForm() {
  const { state, pending, onSubmit, formKey } = useAdminForm(addPublication);

  return (
    <div className={styles.form}>
      <FormMessage state={state} />
      {/* Remounts empty after a successful add; keeps everything after an error. */}
      <form onSubmit={onSubmit} className={styles.form} key={formKey}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="pub-title">
            Feature title *
          </label>
          <input id="pub-title" name="title" className={styles.input} maxLength={160} required />
          <p className={styles.hint}>The article or feature&rsquo;s own headline.</p>
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="pub-publisher">
            Publisher *
          </label>
          <input id="pub-publisher" name="publisher" className={styles.input} maxLength={120} required placeholder="e.g. Architectural Digest India" />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="pub-date">
            Date
          </label>
          <input id="pub-date" name="date" className={styles.input} maxLength={40} placeholder="e.g. March 2026" />
          <p className={styles.hint}>Optional. Shown under the title on the website.</p>
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="pub-url">
            Article link
          </label>
          <input id="pub-url" name="url" type="url" className={styles.input} placeholder="https://…" />
          <p className={styles.hint}>Optional. Visitors can read the piece there. Leave empty for a print-only feature.</p>
        </div>
        <ImageField
          name="cover"
          folder="publications"
          label="Cover image"
          required
          hint="A screenshot of the article, or a magazine cover/spread. Landscape works best, JPG, PNG or WebP, up to 8 MB."
        />
        <SubmitButton busy={pending} pending="Adding…">
          Add publication
        </SubmitButton>
      </form>
    </div>
  );
}
