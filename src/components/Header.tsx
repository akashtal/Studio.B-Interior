import Link from "next/link";
import { nav, site } from "@/lib/site";
import LogoMark from "./Logo";
import HeaderScroll from "./HeaderScroll";
import MobileMenu from "./MobileMenu";
import styles from "./Header.module.css";

/**
 * Reference-style header: wordmark left, monospace caps links right.
 * On phones the links move into a three-line menu button (MobileMenu).
 * `cta` adds the design PDF's "Start your project" button (inner pages, tablet/desktop).
 * `variant="hero"` is the home hero's header: Garamond wordmark, sans caps links with the current
 * page underlined in gold, and an outlined "Contact us" button.
 * The bar is fixed to the top of the screen, so the menu stays in view while scrolling; the
 * wrapping slot keeps its space in the page flow.
 */
export default function Header({
  cta = false,
  variant = "default",
  current,
}: {
  cta?: boolean;
  variant?: "default" | "hero";
  current?: string;
}) {
  const hero = variant === "hero";
  return (
    <div className={`${styles.slot} ${hero ? styles.heroSlot : ""}`}>
    <HeaderScroll />
    <header className={`${styles.header} ${hero ? styles.hero : ""}`}>
      <Link href="/" className={styles.brand} aria-label={`${site.name} home`}>
        <LogoMark size={34} className={styles.mark} eager alt="" />
        <span className={styles.wordmark}>{site.wordmark}</span>
      </Link>

      <nav aria-label="Primary" className={styles.nav}>
        <ul>
          {nav.map((item) => (
            <li key={item.label}>
              <Link
                href={item.href}
                className={`label ${styles.link}`}
                aria-current={current === item.href ? "page" : undefined}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        {cta && (
          <Link href="/contact" className={hero ? `btn ${styles.ctaOutline}` : `btn btn-solid ${styles.cta}`}>
            {hero ? "Contact us" : "Start your project"}
          </Link>
        )}
      </nav>
      <MobileMenu items={nav} current={current} />
    </header>
    </div>
  );
}
