"use client";

import { useState } from "react";
import BlogCard from "@/components/BlogCard";
import { BLOG_CATEGORIES, autoExcerpt, type Post } from "@/lib/blog";
import { savePost } from "../../actions";
import { FormMessage, ImageField, SubmitButton, useAdminForm } from "../../ui";
import styles from "../../admin.module.css";

/** Fields mirrored into the live card preview as the admin types. */
const PREVIEW_FIELDS = ["title", "excerpt", "body", "category", "subtitle", "byline", "imageTag"] as const;
type PreviewField = (typeof PREVIEW_FIELDS)[number];

export default function PostForm({ post }: { post: Post | null }) {
  // On success the action redirects to the post list; on an error every field (and the chosen image) stays.
  const { state, pending, onSubmit } = useAdminForm(savePost);
  const [live, setLive] = useState<Record<PreviewField, string>>({
    title: post?.title ?? "",
    excerpt: post?.excerpt ?? "",
    body: post?.body ?? "",
    category: post?.category ?? "",
    subtitle: post?.subtitle ?? "",
    byline: post?.byline ?? "",
    imageTag: post?.imageTag ?? "",
  });
  const [cover, setCover] = useState(post?.cover);
  const [removeCover, setRemoveCover] = useState(false);
  const [now] = useState(() => new Date().toISOString());

  const onInput = (e: React.FormEvent<HTMLFormElement>) => {
    const t = e.target as HTMLInputElement;
    if ((PREVIEW_FIELDS as readonly string[]).includes(t.name)) setLive((v) => ({ ...v, [t.name]: t.value }));
    if (t.name === "removeCover") setRemoveCover(t.checked);
  };

  return (
    <form onSubmit={onSubmit} onInput={onInput} className={styles.grid2}>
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
          <p className={styles.hint}>Short and punchy works best, e.g. “Before you build.” It is shown in capitals on the card.</p>
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="subtitle">
            Subtitle
          </label>
          <input
            id="subtitle"
            name="subtitle"
            className={styles.input}
            defaultValue={post?.subtitle}
            maxLength={200}
            placeholder="7 things every homeowner in Guwahati should know."
          />
          <p className={styles.hint}>The large line under the title. Leave empty to show the short summary instead.</p>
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
          <span className={styles.label}>Card preview</span>
          <div style={{ maxWidth: 420 }}>
            <BlogCard
              post={{
                title: live.title,
                date: post?.date ?? now,
                excerpt: live.excerpt || (live.body.trim().length ? autoExcerpt(live.body) : ""),
                cover: removeCover ? undefined : cover,
                category: live.category,
                subtitle: live.subtitle,
                byline: live.byline,
                imageTag: live.imageTag,
              }}
            />
          </div>
          <p className={styles.hint}>This is how the post appears on the Blog page. It updates as you type.</p>
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="category">
            Category
          </label>
          <input
            id="category"
            name="category"
            list="blog-categories"
            className={styles.input}
            defaultValue={post?.category}
            maxLength={60}
            placeholder="Architecture"
          />
          <datalist id="blog-categories">
            {BLOG_CATEGORIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <p className={styles.hint}>Shown as “Journal by Studio.B · Category”. Pick one or type your own.</p>
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="byline">
            Byline
          </label>
          <input
            id="byline"
            name="byline"
            className={styles.input}
            defaultValue={post?.byline}
            maxLength={120}
            placeholder="A practical guide by Studio.B Architects"
          />
          <p className={styles.hint}>The small grey line at the bottom of the card. Leave empty to show the date.</p>
        </div>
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
          <p className={styles.hint}>Used in Google results. Leave empty to use the first lines of the post.</p>
        </div>
        <ImageField
          name="cover"
          folder="blog"
          label="Cover image"
          current={post?.cover}
          onPreview={setCover}
          hint="Shown at the top of the post and on the blog card (wide photos look best). JPG, PNG or WebP, up to 8 MB."
        />
        <div className={styles.field}>
          <label className={styles.label} htmlFor="imageTag">
            Photo label
          </label>
          <input
            id="imageTag"
            name="imageTag"
            className={styles.input}
            defaultValue={post?.imageTag}
            maxLength={40}
            placeholder="e.g. photographer or brand"
          />
          <p className={styles.hint}>Optional. Shown as a small dark pill on the bottom-left of the cover photo.</p>
        </div>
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
