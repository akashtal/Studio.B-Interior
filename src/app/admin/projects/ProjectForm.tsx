"use client";

import { categories } from "@/lib/projects";
import { addProject } from "../actions";
import { FormMessage, ImageField, SubmitButton, useAdminForm } from "../ui";
import styles from "../admin.module.css";

export default function ProjectForm() {
  const { state, pending, onSubmit, formKey } = useAdminForm(addProject);

  return (
    <div className={styles.form}>
      <FormMessage state={state} />
      {/* Remounts empty after a successful add; keeps everything after an error. */}
      <form onSubmit={onSubmit} className={styles.form} key={formKey}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="p-title">
            Project name *
          </label>
          <input id="p-title" name="title" className={styles.input} maxLength={120} minLength={2} required />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="p-category">
            Category *
          </label>
          <select id="p-category" name="category" className={styles.select} defaultValue="" required>
            <option value="" disabled>
              Choose…
            </option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="p-location">
            Location *
          </label>
          <input
            id="p-location"
            name="location"
            className={styles.input}
            placeholder="Guwahati, Assam"
            defaultValue="Guwahati, Assam"
            maxLength={120}
            required
          />
        </div>
        <ImageField name="image" label="Project image" required hint="JPG, PNG or WebP, up to 8 MB. Landscape or portrait." />
        <div className={styles.field}>
          <label className={styles.label} htmlFor="p-alt">
            Image description
          </label>
          <input
            id="p-alt"
            name="alt"
            className={styles.input}
            maxLength={200}
            placeholder="e.g. Living room with timber ceiling and warm lighting"
          />
          <p className={styles.hint}>Optional. Helps Google and visitors using screen readers.</p>
        </div>
        <label className={styles.check}>
          <input type="checkbox" name="featured" defaultChecked /> Show on the home page
        </label>
        <SubmitButton busy={pending} pending="Uploading…">
          Add project
        </SubmitButton>
      </form>
    </div>
  );
}
