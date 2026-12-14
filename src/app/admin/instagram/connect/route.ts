import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { beginConnect } from "@/lib/instagram";
import { STATE_COOKIE, stateCookieOptions } from "../state";

// "Connect Instagram" button → Instagram's own login and permission screen.
export async function GET() {
  if (!(await isAdmin())) redirect("/admin/login");
  let target: string;
  try {
    const { url, state } = await beginConnect();
    (await cookies()).set(STATE_COOKIE, state, stateCookieOptions);
    target = url;
  } catch {
    target = "/admin/reels?ig=not-configured";
  }
  redirect(target);
}
