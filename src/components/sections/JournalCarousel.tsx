"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { IconArrowRight } from "@/components/icons";
import styles from "./Journal.module.css";

/** Time each card stays before the row moves on. */
const AUTO_MS = 4500;

/**
 * A row of cards that scrolls sideways: swipe on phones, arrows or trackpad on computers.
 * The arrows only appear when there are more cards than fit, and fade out at either end.
 * It also moves on by itself, one card at a time (see the auto-scroll effect below).
 */
export default function JournalCarousel({ label, children }: { label: string; children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const update = useCallback(() => {
    const t = track.current;
    if (!t) return;
    setEdges({ start: t.scrollLeft < 8, end: t.scrollLeft + t.clientWidth > t.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    const t = track.current;
    if (!t) return;
    update();
    t.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(t);
    return () => {
      t.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [update]);

  const step = useCallback((dir: 1 | -1) => {
    const t = track.current;
    const card = t?.firstElementChild as HTMLElement | null;
    if (!t || !card) return;
    const gap = parseFloat(getComputedStyle(t).columnGap) || 0;
    t.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: "smooth" });
  }, []);

  // Auto-scroll: one card every few seconds, back to the start after the last one.
  // Pauses while the visitor hovers, touches or tabs into the row, while it is off screen or the tab
  // is hidden, and never runs for visitors who ask for reduced motion.
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    const t = track.current;
    if (!el || !t || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let hovered = false;
    let focused = false;
    let visible = false;
    let resumeAt = 0;
    const onEnter = () => (hovered = true);
    const onLeave = () => (hovered = false);
    const onFocusIn = () => (focused = true);
    const onFocusOut = () => (focused = el.contains(document.activeElement));
    const onTouch = () => (resumeAt = Date.now() + 8000);
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("focusin", onFocusIn);
    el.addEventListener("focusout", onFocusOut);
    t.addEventListener("touchstart", onTouch, { passive: true });
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    const id = window.setInterval(() => {
      if (hovered || focused || !visible || document.hidden || Date.now() < resumeAt) return;
      if (t.scrollWidth - t.clientWidth < 8) return; // everything already fits
      if (t.scrollLeft + t.clientWidth > t.scrollWidth - 8) t.scrollTo({ left: 0, behavior: "smooth" });
      else step(1);
    }, AUTO_MS);
    return () => {
      window.clearInterval(id);
      io.disconnect();
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("focusin", onFocusIn);
      el.removeEventListener("focusout", onFocusOut);
      t.removeEventListener("touchstart", onTouch);
    };
  }, [step]);

  const overflow = !(edges.start && edges.end);
  return (
    <div ref={root} className={styles.carousel} role="region" aria-roledescription="carousel" aria-label={label}>
      <ul ref={track} className={styles.track}>
        {Children.map(children, (child) => (
          <li className={styles.slide}>{child}</li>
        ))}
      </ul>
      {overflow && (
        <div className={styles.controls}>
          <button type="button" className={styles.arrow} onClick={() => step(-1)} disabled={edges.start} aria-label="Previous posts">
            <IconArrowRight width={18} height={11} style={{ transform: "scaleX(-1)" }} />
          </button>
          <button type="button" className={styles.arrow} onClick={() => step(1)} disabled={edges.end} aria-label="Next posts">
            <IconArrowRight width={18} height={11} />
          </button>
        </div>
      )}
    </div>
  );
}
