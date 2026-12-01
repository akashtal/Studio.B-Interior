import type { Metadata } from "next";
import { Suspense } from "react";
import styles from "./admin.module.css";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

// Admin pages read the login cookie, so they render per request inside this Suspense boundary.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div data-admin className={styles.root}>
      <Suspense fallback={<div className={styles.main} />}>{children}</Suspense>
    </div>
  );
}
