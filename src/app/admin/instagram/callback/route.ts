import { timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { completeConnect, consumeState, recordProblem } from "@/lib/instagram";
import { STATE_COOKIE } from "../state";

// Instagram sends the browser back here after the studio approves (or cancels) the connection.
//
// The admin login cookie is SameSite=Strict, so the browser leaves it out on this redirect from
// instagram.com. Instead, the request is trusted only if it carries the one-time state that the
// "Connect Instagram" button (admin only) issued: it must match both the cookie and the copy kept
// on the server. The page then sends the browser on to the admin panel with an ordinary same-site
// navigation, so the admin login cookie applies again there.
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const jar = await cookies();
  const cookieState = jar.get(STATE_COOKIE)?.value ?? "";
  jar.delete(STATE_COOKIE);

  const state = q.get("state") ?? "";
  const sameAsCookie =
    !!state && state.length === cookieState.length && timingSafeEqual(Buffer.from(state), Buffer.from(cookieState));
  const issued = sameAsCookie && (await consumeState(state));

  // Only a short code goes in the URL; any detail is kept on the server and shown by the panel.
  let result: "connected" | "cancelled" | "expired" | "failed";
  if (!issued) {
    result = "expired";
  } else if (q.get("error")) {
    result = q.get("error_reason") === "user_denied" ? "cancelled" : "failed";
    if (result === "failed")
      await recordProblem(`Instagram didn't connect: ${q.get("error_description") ?? q.get("error")}`);
  } else {
    try {
      await completeConnect(q.get("code") ?? "");
      result = "connected";
    } catch (e) {
      result = "failed";
      await recordProblem((e as Error).message);
    }
  }
  return continueTo(`/admin/reels?ig=${result}`);
}

/** A tiny page that moves on by itself (a same-site navigation, unlike a redirect from Instagram). */
function continueTo(path: string) {
  const href = path.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  return new Response(
    `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${href}"><title>Instagram</title><p style="font-family:system-ui;padding:24px">Returning to the admin panel… <a href="${href}">Continue</a></p>`,
    { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "no-referrer" } }
  );
}
