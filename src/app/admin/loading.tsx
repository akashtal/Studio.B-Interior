import styles from "./admin.module.css";

// Shown instantly while an admin page checks the login and reads its files.
// Each admin folder re-exports this so every page gets its own loading boundary.
export default function AdminLoading() {
  return (
    <>
      <div className={styles.bar} aria-hidden="true">
        <span className={styles.brand}>Studio.B · Admin</span>
      </div>
      <main className={styles.main}>
        <p className={styles.sub} role="status">
          Loading…
        </p>
      </main>
    </>
  );
}
