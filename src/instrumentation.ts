// Runs once when the server starts (Next.js instrumentation hook).
//
// Keeps the Instagram connection alive even when nobody opens the admin panel for weeks: twice a
// day it renews the 60-day login key if it is a few days old, and emails the studio if that fails
// (see renewIfDue in src/lib/instagram.ts). On Firebase App Hosting the server sleeps when nobody
// visits, so there this only runs while it is awake; opening the admin "Instagram Reels" page
// also renews the key (InstagramPanel), which is what keeps it alive there.

const EVERY = 12 * 60 * 60 * 1000;

export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const tick = async () => {
    try {
      const { renewIfDue } = await import("./lib/instagram");
      await renewIfDue();
    } catch (e) {
      console.error("Instagram renewal check failed", e);
    }
  };
  setTimeout(tick, 60_000).unref();
  setInterval(tick, EVERY).unref();
}
