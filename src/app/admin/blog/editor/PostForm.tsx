"use client";

import type { Post } from "@/lib/blog";
import { savePost } from "../../actions";
import { FormMessage, ImageField, SubmitButton, useAdminForm } from "../../ui";
import styles from "../../admin.module.css";

export default function PostForm({ post }: { post: Post | null }) {
  // On success the action redirects to the post list; on an error every field (and the chosen image) stays.
  const { state, pending, onSubmit } = useAdminForm(savePost);

  return (
    <form onSubmit={onSubmit} className={styles.grid2}>
      {post && <input type="hidden" name="slug" value={post.slug} />}

      <div className={styles.form}>
        <FormMessage state={state} />
        <div className={styles.field}>
          <label className={styles.label} htmlFor="title">
            Title *
          </label>
          <input
            id="title"
            name="title"
            className={styles.input}
            defaultValue={post?.title}
            required
            minLength={3}
            maxLength={160}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="body">
            Post *
          </label>
          <textarea id="body" name="body" className={styles.textarea} defaultValue={post?.body} required minLength={20} />
          <p className={styles.hint}>
            At least a few sentences. Leave an empty line between paragraphs. Start a line with <code>## </code> for a
            heading, <code>### </code> for a smaller heading, or <code>- </code> for a bullet point.
          </p>
        </div>
      </div>

      <div className={`${styles.panel} ${styles.form} ${styles.sticky}`}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="excerpt">
            Short summary
          </label>
          <textarea
            id="excerpt"
            name="excerpt"
            className={`${styles.textarea} ${styles.textareaSm}`}
            defaultValue={post?.excerpt}
            maxLength={300}
          />
          <p className={styles.hint}>Shown on the blog list and in Google. Leave empty to use the first lines of the post.</p>
        </div>
        <ImageField
          name="cover"
          folder="blog"
          label="Cover image"
          current={post?.cover}
          hint="Shown at the top of the post and on the blog list. JPG, PNG or WebP, up to 8 MB."
        />
        {post?.cover && (
          <label className={styles.check}>
            <input type="checkbox" name="removeCover" /> Remove the current cover image
          </label>
        )}
        <div className={styles.actions}>
          <SubmitButton busy={pending} pending="Publishing…">
            {post ? "Save changes" : "Publish post"}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}
