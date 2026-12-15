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
  // The page you are on, so the menu can mark it (the header only passes `current` on the home page).
  // Read from the address bar when the menu opens: usePathname() would stop these pages being
  // prerendered (Cache Components), and the menu is only visible once opened anyway.
  const [pathname, setPathname] = useState("");
  const active = (href: string) =>
    current ? current === href : href === "/" ? pathname === "/" : !href.includes("#") && pathname.startsWith(href);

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
        onClick={() => {
          setPathname(window.location.pathname);
          setOpen((v) => !v);
        }}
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
                  aria-current={active(item.href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  <span className={styles.drawerNum}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={styles.drawerLabel}>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/contact" className={`btn ${styles.drawerCta}`} onClick={() => setOpen(false)}>
            Contact us
            <svg viewBox="0 0 16 10" width="16" height="10" aria-hidden="true" className={styles.drawerArrow}>
              <path d="M0 5h14M10 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.1" />
            </svg>
          </Link>
        </nav>
      </div>
    </>
  );
}
