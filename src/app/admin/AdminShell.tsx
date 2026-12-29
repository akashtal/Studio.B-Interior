import Link from "next/link";
import type { ReactNode } from "react";
import { requireAdminPage } from "@/lib/auth";
import { logout } from "./actions";
import styles from "./admin.module.css";

const links = [
  { href: "/admin", label: "Dashboard", key: "home" },
  { href: "/admin/blog", label: "Blog", key: "blog" },
  { href: "/admin/reels", label: "Instagram Reels", key: "reels" },
  { href: "/admin/publications", label: "Publications", key: "publications" },
  { href: "/admin/projects", label: "Projects", key: "projects" },
] as const;

/** Top bar + page frame for every logged-in admin page. Redirects to the login form if not logged in. */
export default async function AdminShell({
  active,
  title,
  sub,
  aside,
  children,
}: {
  active: (typeof links)[number]["key"];
  title: string;
  sub?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
}) {
  await requireAdminPage();
  return (
    <>
      <header className={styles.bar}>
        <span className={styles.brand}>Studio.B · Admin</span>
        <nav className={styles.nav} aria-label="Admin">
          {links.map((l) => (
            <Link key={l.key} href={l.href} className={styles.navLink} aria-current={active === l.key ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className={styles.barRight}>
          <a href="/" target="_blank" rel="noopener">
            View site ↗
          </a>
          <form action={logout}>
            <button type="submit" className={styles.linkBtn}>
              Log out
            </button>
          </form>
        </div>
      </header>
      <main className={styles.main} id="main">
        <div className={styles.head}>
          <div>
            <h1 className={styles.title}>{title}</h1>
            {sub && <p className={styles.sub}>{sub}</p>}
          </div>
          {aside}
        </div>
        {children}
      </main>
    </>
  );
}
