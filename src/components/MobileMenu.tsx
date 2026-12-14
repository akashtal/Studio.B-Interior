"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import styles from "./Header.module.css";

type Item = { label: string; href: string };

/** Phones only: three-line button that opens a full-screen menu with the site links. */
export default function MobileMenu({ items, current }: { items: Item[]; current?: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onResize = () => window.innerWidth >= 810 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      html.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <>
      <button
        ref={button}
        type="button"
        className={styles.burger}
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={styles.burgerLines} aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>

      <div id={id} className={styles.drawer} data-open={open ? "" : undefined} hidden={!open}>
        <nav aria-label="Mobile">
          <ul className={styles.drawerList}>
            {items.map((item, i) => (
              <li key={item.label} style={{ ["--i" as string]: i }}>
                <Link
                  href={item.href}
                  className={styles.drawerLink}
                  aria-current={current === item.href ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  <span className={styles.drawerNum}>{String(i + 1).padStart(2, "0")}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/contact" className={`btn btn-solid ${styles.drawerCta}`} onClick={() => setOpen(false)}>
            Contact us
          </Link>
        </nav>
      </div>
    </>
  );
}
