"use client";

import Image from "next/image";
import { useState } from "react";
import { categories, type Category, type Project } from "@/lib/projects";
import styles from "./WorkGrid.module.css";
import Reveal from "@/components/Reveal";

/** "Explore Our Work" cards with category filter tabs (design PDF pages 3–4). */
export default function WorkGrid({ projects }: { projects: Project[] }) {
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
                  width={p.width}
                  height={p.height}
                  sizes="(max-width: 809px) 60vw, (max-width: 1199px) 30vw, 260px"
                  className={styles.pic}
                />
              </div>
              <div className={styles.meta}>
                <h3 className={`label ${styles.cat}`}>
                  {p.category}
                  <span className="sr-only"> — {p.title}</span>
                </h3>
                <p className={styles.loc}>{p.location}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </ul>
      {shown.length === 0 && <p className={`body ${styles.empty}`}>More {active.toLowerCase()} projects coming soon.</p>}
    </>
  );
}
