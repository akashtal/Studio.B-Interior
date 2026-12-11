"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ProjectImage } from "@/lib/projects";
import styles from "@/app/projects/[slug]/project.module.css";

const raw = (src: string) => src.startsWith("/media/");

/**
 * A project's photos: a two-column grid; tapping a photo opens it full screen, with
 * previous / next (buttons, arrow keys) and Esc or the close button to return.
 */
export default function ProjectGallery({
  photos,
  title,
  startAt = 1,
}: {
  photos: ProjectImage[];
  title: string;
  /** Number of the first photo here, when earlier photos (the cover) are shown elsewhere. */
  startAt?: number;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const total = photos.length + startAt - 1;

  const show = (i: number) => {
    setOpen(i);
    if (!dialog.current?.open) dialog.current?.showModal();
  };
  const step = (by: number) => setOpen((i) => (i === null ? i : (i + by + photos.length) % photos.length));

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    const onClose = () => setOpen(null);
    d.addEventListener("keydown", onKey);
    d.addEventListener("close", onClose);
    return () => {
      d.removeEventListener("keydown", onKey);
      d.removeEventListener("close", onClose);
    };
    // step only uses the state setter, so the listeners never need replacing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const current = open === null ? null : photos[open];

  return (
    <>
      <ul className={styles.grid}>
        {photos.map((ph, i) => (
          <li key={ph.src} className={styles.gridItem}>
            <button
              type="button"
              className={styles.thumb}
              onClick={() => show(i)}
              aria-label={`Open photo ${i + startAt} of ${total}`}
            >
              <Image
                src={ph.src}
                alt={ph.alt ?? `${title}, photo ${i + startAt}`}
                width={ph.width}
                height={ph.height}
                sizes="(max-width: 599px) calc(100vw - 48px), (max-width: 1439px) 50vw, 650px"
                unoptimized={raw(ph.src)}
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        className={styles.viewer}
        aria-label={`${title} photos`}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        {current && (
          <>
            <figure className={styles.viewerFigure}>
              <Image
                key={current.src}
                src={current.src}
                alt={current.alt ?? `${title}, photo ${open! + startAt}`}
                width={current.width}
                height={current.height}
                sizes="100vw"
                loading="eager"
                className={styles.viewerImg}
                unoptimized={raw(current.src)}
              />
              <figcaption className={`label ${styles.viewerCount}`}>
                {open! + startAt} / {total}
              </figcaption>
            </figure>
            <button type="button" className={`${styles.viewerBtn} ${styles.viewerClose}`} onClick={() => dialog.current?.close()} aria-label="Close">
              ✕
            </button>
            {photos.length > 1 && (
              <>
                <button type="button" className={`${styles.viewerBtn} ${styles.viewerPrev}`} onClick={() => step(-1)} aria-label="Previous photo">
                  ←
                </button>
                <button type="button" className={`${styles.viewerBtn} ${styles.viewerNext}`} onClick={() => step(1)} aria-label="Next photo">
                  →
                </button>
              </>
            )}
          </>
        )}
      </dialog>
    </>
  );
}
