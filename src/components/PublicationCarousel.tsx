"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Publication } from "@/lib/publications";
import { IconArrowUpRight } from "@/components/icons";
import styles from "./sections/Publications.module.css";

function PublicationCard({ p }: { p: Publication }) {
  const meta = [p.publisher, p.date].filter(Boolean).join(" · ");
  const body = (
    <>
      <span className={styles.frame}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.media} src={p.cover} alt="" loading="lazy" />
        <span className={styles.badge} aria-hidden="true">
          {p.publisher}
        </span>
        {p.url && (
          <span className={styles.go} aria-hidden="true">
            <IconArrowUpRight width={14} height={14} />
          </span>
        )}
      </span>
      <span className={`body-sm ${styles.caption}`}>
        <span className={styles.pubTitle}>{p.title}</span>
        {meta && <span className={styles.pubMeta}>{meta}</span>}
      </span>
    </>
  );
  return (
    <li className={styles.slide}>
      {p.url ? (
        <a href={p.url} target="_blank" rel="noopener noreferrer" className={styles.cardLink} aria-label={`Read: ${p.title} (${p.publisher})`}>
          {body}
        </a>
      ) : (
        <div className={styles.cardLink}>{body}</div>
      )}
    </li>
  );
}

export default function PublicationCarousel({ publications }: { publications: Publication[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = useCallback(() => {
    const t = track.current;
    if (!t) return;
    setAtStart(t.scrollLeft <= 4);
    setAtEnd(t.scrollLeft + t.clientWidth >= t.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    const t = track.current;
    if (!t) return;
    t.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      t.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const step = (dir: 1 | -1) => {
    const t = track.current;
    if (!t) return;
    const slide = t.querySelector("li");
    const gap = parseFloat(getComputedStyle(t).columnGap) || 0;
    const w = slide ? slide.getBoundingClientRect().width + gap : t.clientWidth;
    t.scrollBy({ left: dir * w, behavior: "smooth" });
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Publications featuring Studio.B">
      <ul ref={track} className={styles.track} tabIndex={0}>
        {publications.map((p) => (
          <PublicationCard key={p.id} p={p} />
        ))}
      </ul>
      {publications.length > 1 && (
        <div className={styles.controls}>
          <button type="button" className={styles.arrow} onClick={() => step(-1)} disabled={atStart} aria-label="Previous publications">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
          <button type="button" className={styles.arrow} onClick={() => step(1)} disabled={atEnd} aria-label="Next publications">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
