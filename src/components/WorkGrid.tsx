"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { categories, projectCategories, type Category, type Project } from "@/lib/projects";
import styles from "./WorkGrid.module.css";
import Reveal from "@/components/Reveal";

/** "Explore Our Work" cards with category filter tabs (design PDF pages 3–4). */
export default function WorkGrid({
  projects,
  eagerImages = 0,
  filters = true,
  badges = true,
}: {
  projects: Project[];
  eagerImages?: number;
  /** The category tabs; off on a category's own page. */
  filters?: boolean;
  /** The category name at the bottom of each card; off on the all-projects page. */
  badges?: boolean;
}) {
  const [active, setActive] = useState<Category | "All">("All");
  const shown = active === "All" ? projects : projects.filter((p) => projectCategories(p).includes(active));

  return (
    <>
      {filters && (
      <Reveal className={styles.filters} role="group" aria-label="Filter projects by category">
        {(["All", ...categories] as const).map((c) => (
          <button
            key={c}
            type="button"
            className={`label ${styles.filter}`}
            aria-pressed={active === c}
            onClick={() => setActive(c)}
          >
            {c}
          </button>
        ))}
      </Reveal>
      )}

      <ul className={styles.grid}>
        {shown.map((p, i) => (
          <Reveal as="li" key={p.slug} className={styles.card} delay={(i % 3) * 0.08}>
            <article className={styles.cardInner}>
              <div className={styles.media}>
                <Image
                  src={p.image}
                  alt={p.alt}
                  fill
                  loading={i < eagerImages ? "eager" : "lazy"}
                  sizes="(max-width: 599px) 50vw, (max-width: 1199px) 34vw, 440px"
                  className={styles.pic}
                  unoptimized={p.image.startsWith("/media/")}
                />
              </div>
              {/* No project name on the card: just the category, centre-bottom.
                  The link covers the whole card; its accessible name still says which project it is. */}
              {badges && (
                <span className={styles.badge} aria-hidden="true">
                  {p.category}
                </span>
              )}
              <Link href={`/projects/${p.slug}`} className={styles.link} aria-label={`${p.title} (${p.category}, ${p.location})`} />
            </article>
          </Reveal>
        ))}
      </ul>
      {shown.length === 0 && (
        <p className={`body ${styles.empty}`}>
          {filters ? `More ${active.toLowerCase()} projects coming soon.` : "Projects in this category are coming soon."}
        </p>
      )}
    </>
  );
}
