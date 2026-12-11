import { adminSetup, listSessions, loginLog } from "@/lib/auth";
import { logoutEverywhere } from "./actions";
import { ConfirmButton } from "./ui";
import styles from "./admin.module.css";

const when = (t: number) =>
  new Date(t).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** "Chrome on Windows" from a user-agent string; good enough to recognise your own devices. */
function device(agent: string) {
  const browser = /Edg\//.test(agent)
    ? "Edge"
    : /OPR\//.test(agent)
      ? "Opera"
      : /Firefox\//.test(agent)
        ? "Firefox"
        : /Chrome\//.test(agent)
          ? "Chrome"
          : /Safari\//.test(agent)
            ? "Safari"
            : "Browser";
  const os = /iPhone|iPad/.test(agent)
    ? "iPhone/iPad"
    : /Android/.test(agent)
      ? "Android"
      : /Windows/.test(agent)
        ? "Windows"
        : /Mac OS X/.test(agent)
          ? "Mac"
          : /Linux/.test(agent)
            ? "Linux"
            : "unknown device";
  return `${browser} on ${os}`;
}

/** Dashboard section: what protects the login, who is signed in, and recent sign-in attempts. */
export default async function SecurityPanel() {
  const setup = adminSetup();
  const [sessions, { log, failed24h }] = await Promise.all([listSessions(), loginLog()]);

  const checks = [
    {
      ok: setup.hashed,
      label: "Password stored safely",
      fix: (
        <>
          The password is in <code>.env</code> as plain text. Run <code>npm run admin:password</code>, put the line it
          prints in <code>.env</code> and delete <code>ADMIN_PASSWORD</code>.
        </>
      ),
    },
    {
      ok: setup.twoStep,
      label: "2-step login (authenticator app)",
      fix: (
        <>
          Off. Run <code>npm run admin:2fa</code> to switch it on: logging in will also need a code from your phone.
        </>
      ),
    },
  ];

  return (
    <section className={styles.panel} style={{ marginTop: 28 }} aria-labelledby="security-title">
      <h2 id="security-title" className={styles.panelTitle}>
        Security
      </h2>

      <ul className={styles.list} style={{ gap: 8 }}>
        {checks.map((c) => (
          <li key={c.label} className={`${styles.msg} ${c.ok ? styles.msgOk : styles.msgInfo}`}>
            <strong>
              {c.ok ? "✓" : "!"} {c.label}
            </strong>
            {!c.ok && <p style={{ marginTop: 4 }}>{c.fix}</p>}
          </li>
        ))}
        {failed24h > 0 && (
          <li className={`${styles.msg} ${styles.msgError}`}>
            <strong>
              {failed24h} failed sign-in attempt{failed24h === 1 ? "" : "s"} in the last 24 hours
            </strong>
          </li>
        )}
      </ul>

      <h3 className={styles.label} style={{ margin: "24px 0 10px" }}>
        Signed-in devices
      </h3>
      <ul className={styles.list} style={{ gap: 8 }}>
        {sessions.map((s) => (
          <li key={s.created} className={`${styles.row} ${styles.rowNoImg}`}>
            <div>
              <p>
                {device(s.agent)}
                {s.current && <span className={styles.tag}>This device</span>}
              </p>
              <p className={styles.rowMeta}>
                IP {s.ip} · signed in {when(s.created)} · last active {when(s.seen)}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <form action={logoutEverywhere} style={{ marginTop: 12 }}>
        <ConfirmButton
          className={`${styles.small} ${styles.danger}`}
          message="Sign out of the admin panel on every device, including this one?"
        >
          Sign out all devices
        </ConfirmButton>
      </form>

      <h3 className={styles.label} style={{ margin: "24px 0 10px" }}>
        Recent sign-ins
      </h3>
      {log.length === 0 ? (
        <p className={styles.rowMeta}>None recorded yet.</p>
      ) : (
        <ul className={styles.list} style={{ gap: 6 }}>
          {log.slice(0, 10).map((e) => (
            <li key={`${e.at}-${e.ip}`} className={styles.rowMeta}>
              <strong style={{ color: e.ok ? "#1d5b2c" : "#8a1f11" }}>{e.ok ? "Signed in" : "Failed"}</strong> ·{" "}
              {when(e.at)} · {device(e.agent)} · IP {e.ip}
            </li>
          ))}
        </ul>
      )}
      <p className={styles.rowMeta} style={{ marginTop: 16 }}>
        Sessions end after 60 minutes without activity, and after 8 hours at most.
      </p>
    </section>
  );
}
