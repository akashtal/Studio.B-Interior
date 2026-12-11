import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { adminSetup, isAdmin } from "@/lib/auth";
import LoginForm from "./LoginForm";
import styles from "../admin.module.css";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  const setup = adminSetup();
  return (
    <div className={styles.loginWrap}>
      <div className={styles.loginBox}>
        <p className={styles.loginBrand}>Studio.B Architects</p>
        <h1 className={styles.loginTitle}>Admin panel</h1>
        {setup.ready ? (
          <LoginForm twoStep={setup.twoStep} />
        ) : (
          <div className={`${styles.msg} ${styles.msgInfo}`}>
            <p>The admin login isn’t fully set up. Add these to the <code>.env</code> file, then restart the website:</p>
            <ul style={{ margin: "8px 0 0 18px" }}>
              {setup.missing.map((m) => (
                <li key={m}>
                  <code>{m}</code>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
