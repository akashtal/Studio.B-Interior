import Link from "next/link";
import { nav, site } from "@/lib/site";
import LogoMark from "./Logo";
import styles from "./Header.module.css";

/**
 * Reference-style header: wordmark left, monospace caps links right.
 * On phones the links sit in one line directly under the wordmark (no menu button).
 * `cta` adds the design PDF's "Start your project" button (inner pages, tablet/desktop).
 */
export default function Header({ cta = false }: { cta?: boolean }) {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.brand} aria-label={`${site.name} home`}>
        <LogoMark size={34} className={styles.mark} eager alt="" />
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
    </header>
  );
}
