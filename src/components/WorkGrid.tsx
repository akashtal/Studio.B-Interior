"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { categories, type Category, type Project } from "@/lib/projects";
import styles from "./WorkGrid.module.css";
import Reveal from "@/components/Reveal";

/** "Explore Our Work" cards with category filter tabs (design PDF pages 3–4). */
export default function WorkGrid({ projects, eagerImages = 0 }: { projects: Project[]; eagerImages?: number }) {
  const [active, setActive] = useState<Category | "All">("All");
  const shown = active === "All" ? projects : projects.filter((p) => p.category === active);

  return (
    <>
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
              <div className={styles.meta}>
                <p className={styles.metaRow}>
                  <span className={`label ${styles.cat}`}>{p.category}</span>
                  <span className={styles.loc}>{p.location}</span>
                </p>
                <h3 className={styles.title} title={p.title}>
                  {/* Stretched link: the whole card opens the project's page */}
                  <Link href={`/projects/${p.slug}`} className={styles.link}>
                    {p.title}
                  </Link>
                </h3>
              </div>
            </article>
          </Reveal>
        ))}
      </ul>
      {shown.length === 0 && <p className={`body ${styles.empty}`}>More {active.toLowerCase()} projects coming soon.</p>}
    </>
  );
}
