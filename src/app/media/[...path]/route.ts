import type { NextRequest } from "next/server";
import { readImage } from "@/lib/storage";

// Serves images uploaded in the admin panel from the storage folder (see src/lib/storage.ts).
// Upload names are unique and never reused, so they can be cached for a long time.
export async function GET(_req: NextRequest, ctx: RouteContext<"/media/[...path]">) {
  const { path } = await ctx.params;
  const file = await readImage(path);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.data), {
    headers: {
      "content-type": file.type,
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
    },
  });
}
