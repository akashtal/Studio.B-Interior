"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { nav, site } from "@/lib/site";
import LogoMark from "./Logo";
import styles from "./Header.module.css";

/**
 * Reference-style header: wordmark left, monospace caps links right, (MENU) on phones.
 * `cta` adds the design PDF's "Start your project" button (used on inner pages).
 */
export default function Header({ cta = false }: { cta?: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className={styles.header}>
      <Link href="/" className={styles.brand} aria-label={`${site.name} home`}>
        <LogoMark size={34} className={styles.mark} preload alt="" />
        <span className={styles.wordmark}>{site.wordmark}</span>
      </Link>

      <nav aria-label="Primary" className={styles.nav}>
        <ul>
          {nav.map((item) => (
            <li key={item.label}>
              <Link href={item.href} className={`label ${styles.link}`}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        {cta && (
          <Link href="/contact" className={`btn btn-solid ${styles.cta}`}>
            Start your project
          </Link>
        )}
      </nav>

      <button
        type="button"
        className={`label ${styles.menuBtn}`}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "(CLOSE)" : "(MENU)"}
      </button>

      <div id="mobile-menu" className={styles.panel} data-open={open} hidden={!open}>
        <ul>
          {[...nav, { label: "Contact", href: "/contact" }].map((item) => (
            <li key={item.label}>
              <Link href={item.href} onClick={() => setOpen(false)} className={styles.panelLink}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/contact" onClick={() => setOpen(false)} className="btn btn-solid">
          Start your project
        </Link>
      </div>
    </header>
  );
}
