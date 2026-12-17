import "server-only";
import fs from "node:fs";
import path from "node:path";

const cache = new Map<string, boolean>();

/** True if the image exists under /public. Lets the UI show an honest placeholder until real photos are supplied. */
export function photoAvailable(src: string): boolean {
  if (!src.startsWith("/")) return true; // remote
  const hit = cache.get(src);
  if (hit !== undefined && process.env.NODE_ENV === "production") return hit;
  const ok = fs.existsSync(path.join(process.cwd(), "public", src));
  cache.set(src, ok);
  return ok;
}
