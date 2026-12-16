"use client";

import Link from "next/link";
import { MAX_GALLERY, categories, type Project } from "@/lib/projects";
import { addProject, updateProject } from "../actions";
import { FormMessage, GalleryField, ImageField, SubmitButton, useAdminForm } from "../ui";
import styles from "../admin.module.css";

/**
 * Add a project, or edit one when `project` is given. Everything here appears on the project's
 * own page (/projects/<slug>); the card on the home and Projects pages uses the cover image.
 */
export default function ProjectForm({ project }: { project?: Project }) {
  const { state, pending, onSubmit, formKey } = useAdminForm(project ? updateProject : addProject);
  // After an error the server sends back what was typed, so nothing is lost.
  const v = (k: keyof Project & string) => state.values?.[k] ?? (project?.[k] as string | undefined) ?? "";
  const id = (k: string) => `p-${k}${project ? "-edit" : ""}`;

  return (
    <div className={styles.form}>
      <FormMessage state={state} />
      {/* Remounts empty after a successful add; keeps everything after an error. */}
      <form onSubmit={onSubmit} className={styles.form} key={formKey}>
        {project && <input type="hidden" name="slug" value={project.slug} />}
        <div className={styles.field}>
          <label className={styles.label} htmlFor={id("title")}>
            Project name *
          </label>
          <input id={id("title")} name="title" className={styles.input} maxLength={120} minLength={2} required defaultValue={v("title")} />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={id("category")}>
            Category *
          </label>
          <select id={id("category")} name="category" className={styles.select} defaultValue={v("category")} required>
            <option value="" disabled>
              Choose…
            </option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={id("location")}>
            Location *
          </label>
          <input
            id={id("location")}
            name="location"
            className={styles.input}
            placeholder="Guwahati, Assam"
            defaultValue={v("location") || "Guwahati, Assam"}
            maxLength={120}
            required
          />
        </div>

        <ImageField
          name="image"
          label="Cover image"
          folder="projects"
          required={!project}
          current={project?.image}
          hint={
            project
              ? "Shown on the project card and at the top of its page. Choose a new image to replace it, or leave it to keep it."
              : "Shown on the project card and at the top of its page. JPG, PNG or WebP, up to 8 MB."
          }
        />
        <div className={styles.field}>
          <label className={styles.label} htmlFor={id("alt")}>
            Cover image description
          </label>
          <input
            id={id("alt")}
            name="alt"
            className={styles.input}
            maxLength={200}
            defaultValue={v("alt")}
            placeholder="e.g. Living room with timber ceiling and warm lighting"
          />
          <p className={styles.hint}>Optional. Helps Google and visitors using screen readers.</p>
        </div>

        <GalleryField
          name="gallery"
          label="More photos"
          folder="projects"
          max={MAX_GALLERY}
          current={project?.gallery}
          categories={categories}
          hint="Shown on the project's page below the cover. Choose several at once; use ← → to change the order. Give a photo another category (e.g. Interiors in a Residential project) and it also appears when visitors open that category on the home page. The cover always counts as the project's own category."
        />

        <div className={styles.field}>
          <label className={styles.label} htmlFor={id("description")}>
            About the project
          </label>
          <textarea
            id={id("description")}
            name="description"
            className={`${styles.textarea} ${styles.textareaSm}`}
            maxLength={6000}
            defaultValue={v("description")}
            placeholder="The brief, the site, the design idea and the materials used."
          />
          <p className={styles.hint}>Optional. Leave a blank line between paragraphs.</p>
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={id("year")}>
            Year
          </label>
          <input id={id("year")} name="year" className={styles.input} maxLength={40} defaultValue={v("year")} placeholder="e.g. 2024" />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={id("area")}>
            Size
          </label>
          <input id={id("area")} name="area" className={styles.input} maxLength={60} defaultValue={v("area")} placeholder="e.g. 3,200 sq ft" />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={id("scope")}>
            Scope of work
          </label>
          <input
            id={id("scope")}
            name="scope"
            className={styles.input}
            maxLength={160}
            defaultValue={v("scope")}
            placeholder="e.g. Architecture, interiors and landscape"
          />
          <p className={styles.hint}>Optional fields are only shown on the website when filled in.</p>
        </div>

        <label className={styles.check}>
          <input
            type="checkbox"
            name="featured"
            defaultChecked={state.values ? state.values.featured === "on" : project ? !!project.featured : true}
          />{" "}
          Show on the home page
        </label>
        <div className={styles.actions}>
          <SubmitButton busy={pending} pending="Saving…">
            {project ? "Save changes" : "Add project"}
          </SubmitButton>
          {project && (
            <Link href="/admin/projects" className={styles.small}>
              Cancel
            </Link>
          )}
        </div>
      </form>
    </div>
  );
}
