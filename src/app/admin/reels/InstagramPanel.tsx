import Link from "next/link";
import { instagramStatus, latestReels, renewIfDue, type IgMedia } from "@/lib/instagram";
import { reelCode, type Reel } from "@/lib/reels";
import { disconnectInstagram } from "../actions";
import { ConfirmButton } from "../ui";
import InstagramPicker from "./InstagramPicker";
import styles from "../admin.module.css";

const RESULT: Record<string, { ok: boolean; text: string }> = {
  connected: { ok: true, text: "Instagram is connected. Add reels from the list below." },
  disconnected: { ok: true, text: "Instagram is disconnected. Reels already on the website stay." },
  cancelled: { ok: false, text: "Instagram connection cancelled." },
  expired: { ok: false, text: "That connection attempt timed out or didn't start here. Please press “Connect Instagram” again." },
  failed: { ok: false, text: "Instagram didn't connect. See the reason below." },
  "not-configured": { ok: false, text: "The Instagram connection isn't set up on the server yet." },
};

const date = (ms: number) =>
  new Date(ms).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });

/** Top of the Reels page: Instagram connection status and the account's latest reels. */
export default async function InstagramPanel({ reels, result, full }: { reels: Reel[]; result?: string; full: boolean }) {
  await renewIfDue();
  const ig = await instagramStatus();
  const flash = result ? RESULT[result] : undefined;

  let latest: IgMedia[] = [];
  let listError: string | undefined;
  if (ig.connected) {
    try {
      latest = await latestReels(12);
    } catch (e) {
      listError = (e as Error).message;
    }
  }
  const onSite = new Set(reels.map((r) => reelCode(r.url)));
  const missing = reels.filter((r) => !r.poster || !r.video).length;

  return (
    <section className={styles.panel} style={{ marginBottom: 28 }} aria-labelledby="ig-title">
      <h2 id="ig-title" className={styles.panelTitle}>
        Instagram connection
      </h2>
      <div className={styles.form}>
        {flash && (
          <p className={`${styles.msg} ${flash.ok ? styles.msgOk : styles.msgError}`} role="status">
            {flash.text}
          </p>
        )}

        {!ig.configured ? (
          <p className={`${styles.msg} ${styles.msgInfo}`}>
            Not set up yet. To fetch thumbnails and videos from Instagram automatically, add INSTAGRAM_APP_ID and
            INSTAGRAM_APP_SECRET to the server’s .env (steps in INSTAGRAM_SETUP.md). Until then, add reels with a link
            and a thumbnail image below.
          </p>
        ) : ig.connected ? (
          <>
            <p className={styles.hint}>
              Connected to <strong>@{ig.username}</strong>. The connection renews itself every few days
              {ig.expiresAt ? ` (currently valid until ${date(ig.expiresAt)})` : ""}. If renewal ever fails, an email
              goes to the studio’s address.
            </p>
            {ig.problem && (
              <p className={`${styles.msg} ${styles.msgError}`} role="alert">
                {ig.problem}
              </p>
            )}
            <div className={styles.actions}>
              <Link href="/admin/instagram/connect" className={styles.small} prefetch={false}>
                Reconnect Instagram
              </Link>
              <form action={disconnectInstagram}>
                <ConfirmButton
                  className={`${styles.small} ${styles.danger}`}
                  message="Disconnect Instagram? Reels already on the website stay; you can reconnect any time."
                >
                  Disconnect
                </ConfirmButton>
              </form>
            </div>
            {listError ? (
              <p className={`${styles.msg} ${styles.msgError}`} role="alert">
                {listError}
              </p>
            ) : (
              <InstagramPicker
                items={latest.map((m) => ({
                  id: m.id,
                  thumb: m.thumbnail_url,
                  caption: m.caption?.split("\n")[0]?.slice(0, 90),
                  date: date(Date.parse(m.timestamp)),
                  onSite: onSite.has(reelCode(m.permalink)),
                  hasVideo: !!m.media_url,
                }))}
                full={full}
                missing={missing}
              />
            )}
          </>
        ) : (
          <>
            {ig.problem && (
              <p className={`${styles.msg} ${styles.msgError}`} role="alert">
                {ig.problem}
              </p>
            )}
            <p className={styles.hint}>
              Connect the studio’s Instagram account once, and reels can be added from a list with their thumbnail and
              video filled in automatically. Instagram will ask you to log in and approve access; the website never sees
              the password.
            </p>
            <div className={styles.actions}>
              <Link href="/admin/instagram/connect" className="btn btn-solid" prefetch={false}>
                {ig.username ? "Reconnect Instagram" : "Connect Instagram"}
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
