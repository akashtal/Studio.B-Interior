"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import styles from "./Preloader.module.css";

export type PreloaderImage = { src: string; alt: string };

// Plays once per page load, like the reference. Client-side navigation back to "/" skips it.
let played = false;
// Keeps the hero's entrance waiting for the intro (see Hero.module.css) until it has finished.
let introTimer: ReturnType<typeof setTimeout> | undefined;

const EXIT_AT_MS = 4100; // overlay starts fading, page scroll is released
const DONE_AT_MS = 4900; // overlay removed

/**
 * Replica of the reference intro: a dark overlay with a square line grid, two wordmarks and
 * three stacked images that fade/scale in, swap for a second set of three at 2.2s, then the
 * overlay fades at 4.1s. Give six images (first set, then second set); with only three, the
 * second set is the same three reshuffled.
 * All motion is CSS so it starts at first paint (server-rendered), not after hydration.
 */
export default function Preloader({
  images,
  wordmark,
  wordmark2 = wordmark,
}: {
  images:
    | [PreloaderImage, PreloaderImage, PreloaderImage]
    | [PreloaderImage, PreloaderImage, PreloaderImage, PreloaderImage, PreloaderImage, PreloaderImage];
  wordmark: string;
  /** Second word, bottom right (defaults to the first). */
  wordmark2?: string;
}) {
  const [show, setShow] = useState(() => !played);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!show) return;
    played = true;
    const html = document.documentElement;
    html.dataset.intro = "";
    clearTimeout(introTimer);
    introTimer = setTimeout(() => delete html.dataset.intro, 7000);

    // The intro always opens on the first screen: undo the browser's reload scroll restoration
    // (which can also make a lower, lazy image the LCP element). Deep links like /#services are kept.
    let onLoad: (() => void) | undefined;
    if (!window.location.hash) {
      const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      toTop();
      if (document.readyState !== "complete") {
        onLoad = () => requestAnimationFrame(toTop);
        window.addEventListener("load", onLoad, { once: true });
      }
    }

    const el = ref.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!el || reduce) {
      setShow(false);
      return;
    }

    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const release = () => {
      root.style.overflow = prevOverflow;
    };

    // Driven by the overlay's own CSS exit animation (delay 4.1s, 0.7s long), so scroll release
    // and removal can never drift from what is on screen, even if the tab was throttled.
    const isExit = (e: AnimationEvent) => e.target === el && e.animationName.includes("pl-exit");
    const onStart = (e: AnimationEvent) => isExit(e) && release();
    const onEnd = (e: AnimationEvent) => {
      if (!isExit(e)) return;
      release();
      setShow(false);
    };
    el.addEventListener("animationstart", onStart);
    el.addEventListener("animationend", onEnd);

    // If the exit animation already began before hydration, release scroll now.
    const exit = el.getAnimations().find((a) => (a as CSSAnimation).animationName?.includes("pl-exit"));
    const t = exit?.currentTime;
    if (typeof t === "number" && t >= EXIT_AT_MS) release();
    if (typeof t === "number" && t >= DONE_AT_MS) setShow(false);

    return () => {
      el.removeEventListener("animationstart", onStart);
      el.removeEventListener("animationend", onEnd);
      if (onLoad) window.removeEventListener("load", onLoad);
      release();
    };
  }, [show]);

  if (!show) return null;

  // First set (images 1–3) from the start; at 2.2s the second set: images 4–6, or with only three
  // images the same ones in the order [3rd, 1st, 2nd].
  const phase1 = images.slice(0, 3);
  const phase2 = images.length >= 6 ? images.slice(3, 6) : [images[2], images[0], images[1]];

  return (
    <div
      ref={ref}
      className={styles.overlay}
      data-preloader=""
      aria-hidden="true"
      style={{ ["--len" as string]: Math.max(wordmark.length, wordmark2.length) }}
    >
      <div className={`${styles.track} ${styles.h} ${styles.h1}`}>
        <div className={styles.fill} />
      </div>
      <div className={`${styles.track} ${styles.h} ${styles.h2}`}>
        <div className={styles.fill} />
      </div>
      <div className={`${styles.track} ${styles.v} ${styles.v1}`}>
        <div className={styles.fill} />
      </div>
      <div className={`${styles.track} ${styles.v} ${styles.v2}`}>
        <div className={styles.fill} />
      </div>

      <div className={`${styles.word} ${styles.word1}`}>{wordmark}</div>
      <div className={`${styles.word} ${styles.word2}`}>{wordmark2}</div>

      {phase1.map((img, i) => (
        <div key={`a${i}`} className={`${styles.img} ${styles.phaseA} ${styles[`p${i}`]}`}>
          <Image
            src={img.src}
            alt=""
            fill
            sizes="(max-width: 1199px) 30vw, 360px"
            loading="eager"
            fetchPriority="high"
            className={styles.pic}
          />
        </div>
      ))}
      {phase2.map((img, i) => (
        <div key={`b${i}`} className={`${styles.img} ${styles.phaseB} ${styles[`p${i}`]}`}>
          <Image
            src={img.src}
            alt=""
            fill
            sizes="(max-width: 1199px) 30vw, 360px"
            loading="eager"
            className={styles.pic}
          />
        </div>
      ))}
    </div>
  );
}
