"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";

// One IntersectionObserver shared by every Reveal on the page.
const callbacks = new WeakMap<Element, () => void>();
let observer: IntersectionObserver | null = null;
function getObserver() {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          callbacks.get(e.target)?.();
          callbacks.delete(e.target);
          observer?.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.01 }
    );
  }
  return observer;
}

/**
 * Fades + lifts its element in the first time it scrolls into view.
 * The visible state is React state (rendered as `data-in`), so it survives re-renders,
 * works for elements mounted later (e.g. filtered project cards) and never causes
 * a hydration mismatch. Hidden-until-revealed only applies when JS runs (`html.js`).
 */
export default function Reveal({
  as = "div",
  delay,
  style,
  children,
  ...rest
}: {
  as?: ElementType;
  delay?: number;
  style?: CSSProperties;
  children?: ReactNode;
  className?: string;
  id?: string;
  role?: string;
  "aria-label"?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      const id = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(id);
    }
    const io = getObserver();
    callbacks.set(el, () => setShown(true));
    io.observe(el);
    return () => {
      callbacks.delete(el);
      io.unobserve(el);
    };
  }, []);

  const Tag = as;
  return (
    <Tag
      {...rest}
      ref={ref}
      data-reveal=""
      data-in={shown ? "" : undefined}
      style={delay ? { ...style, ["--d" as string]: `${delay}s` } : style}
    >
      {children}
    </Tag>
  );
}
