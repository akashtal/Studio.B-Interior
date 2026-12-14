"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { playerVideoUrl, previewVideoUrl, reelEmbedUrl, type Reel } from "@/lib/reels";
import { IconInstagram } from "@/components/icons";
import styles from "./sections/Reels.module.css";

/** Self-hosted clip used as a silent preview in the card: plays only while on screen. */
function PreviewVideo({ reel }: { reel: Reel }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()),
      { threshold: 0.6 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      className={styles.media}
      src={previewVideoUrl(reel.video!)}
      poster={reel.poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
    />
  );
}

function ReelCard({ reel, label, onOpen }: { reel: Reel; label: string; onOpen: () => void }) {
  const [broken, setBroken] = useState(false);
  return (
    <li className={styles.slide}>
      <button type="button" className={styles.frame} onClick={onOpen} aria-label={`Play: ${label}`}>
        {reel.video ? (
          <PreviewVideo reel={reel} />
        ) : reel.poster && !broken ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className={styles.media} src={reel.poster} alt="" loading="lazy" onError={() => setBroken(true)} />
        ) : (
          <span className={styles.blank} aria-hidden="true">
            <IconInstagram width={36} height={36} />
            {reel.title && <span className={styles.blankTitle}>{reel.title}</span>}
          </span>
        )}
        <span className={styles.play} aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22">
            <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
          </svg>
        </span>
        <span className={styles.badge} aria-hidden="true">Reel</span>
      </button>
      {reel.title && <p className={`body-sm ${styles.caption}`}>{reel.title}</p>}
    </li>
  );
}

/** On-site player: the studio's own file if there is one, otherwise Instagram's embedded player. */
function Player({ reel, label }: { reel: Reel; label: string }) {
  if (reel.video) {
    return (
      <video
        className={styles.playerVideo}
        src={playerVideoUrl(reel.video)}
        poster={reel.poster}
        controls
        autoPlay
        playsInline
      />
    );
  }
  const embed = reelEmbedUrl(reel.url);
  if (!embed) return <p className={`body ${styles.playerError}`}>This reel link isn’t a valid Instagram reel URL.</p>;
  return (
    <iframe
      key={embed}
      className={styles.playerEmbed}
      src={embed}
      title={label}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
    />
  );
}

export default function ReelCarousel({ reels }: { reels: Reel[] }) {
  const track = useRef<HTMLUListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [open, setOpen] = useState<number | null>(null);

  const labelOf = (i: number) => reels[i].title ?? `Instagram reel ${i + 1}`;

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

  // Open / close the native <dialog> (gives focus trapping and Esc-to-close for free).
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open !== null && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (open === null && d.open) {
      d.close();
    }
  }, [open]);

  const onClosed = () => {
    document.documentElement.style.overflow = "";
    setOpen(null);
  };

  const go = (dir: 1 | -1) => setOpen((i) => (i === null ? i : (i + dir + reels.length) % reels.length));

  const step = (dir: 1 | -1) => {
    const t = track.current;
    if (!t) return;
    const slide = t.querySelector("li");
    const gap = parseFloat(getComputedStyle(t).columnGap) || 0;
    const w = slide ? slide.getBoundingClientRect().width + gap : t.clientWidth;
    t.scrollBy({ left: dir * w, behavior: "smooth" });
  };

  return (
    <div className={styles.carousel} role="region" aria-roledescription="carousel" aria-label="Instagram reels">
      <ul ref={track} className={styles.track} tabIndex={0}>
        {reels.map((r, i) => (
          <ReelCard key={r.id} reel={r} label={labelOf(i)} onOpen={() => setOpen(i)} />
        ))}
      </ul>
      <div className={styles.controls}>
        <button type="button" className={styles.arrow} onClick={() => step(-1)} disabled={atStart} aria-label="Previous reels">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
        <button type="button" className={styles.arrow} onClick={() => step(1)} disabled={atEnd} aria-label="Next reels">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
      </div>

      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label={open !== null ? labelOf(open) : "Reel player"}
        onClose={onClosed}
        onClick={(e) => e.target === e.currentTarget && setOpen(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
      >
        {open !== null && (
          <div className={styles.player}>
            <Player reel={reels[open]} label={labelOf(open)} />
            <div className={styles.playerBar}>
              {reels.length > 1 && (
                <button type="button" className={styles.playerBtn} onClick={() => go(-1)} aria-label="Previous reel">
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                    <path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  </svg>
                </button>
              )}
              <p className={styles.playerTitle}>
                {reels[open].title ?? ""}
                <span>
                  {open + 1} / {reels.length}
                </span>
              </p>
              {reels.length > 1 && (
                <button type="button" className={styles.playerBtn} onClick={() => go(1)} aria-label="Next reel">
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                    <path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        )}
        <button type="button" className={styles.close} onClick={() => setOpen(null)} aria-label="Close player" autoFocus>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
      </dialog>
    </div>
  );
}
