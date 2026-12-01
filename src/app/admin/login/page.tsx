import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { adminConfigured, isAdmin } from "@/lib/auth";
import LoginForm from "./LoginForm";
import styles from "../admin.module.css";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <div className={styles.loginWrap}>
      <div className={styles.loginBox}>
        <p className={styles.loginBrand}>Studio.B Architects</p>
        <h1 className={styles.loginTitle}>Admin panel</h1>
        {adminConfigured() ? (
          <LoginForm />
        ) : (
          <p className={`${styles.msg} ${styles.msgInfo}`}>
            The admin login isn’t set up yet. Add <code>ADMIN_USERNAME</code> and <code>ADMIN_PASSWORD</code> (at least
            8 characters) to the <code>.env</code> file, then restart the website.
          </p>
        )}
      </div>
    </div>
  );
}
