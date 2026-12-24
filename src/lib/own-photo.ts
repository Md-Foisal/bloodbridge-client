import { SITE_URL } from "./site";

// stock portraits (randomuser.me) aren't cleared for use, so they show as initials like no photo at all
const STOCK_HOSTS = ["randomuser.me"];
// licensed demo portraits that ship with the site itself
const DEMO_PATH = "/demo-avatars/";
const SITE_HOSTS = new Set([new URL(SITE_URL).hostname, "joinbloodbridge.vercel.app"]);

// photos from a social sign-in. keep in step with images.remotePatterns in next.config.ts
const OPTIMIZED_HOSTS = ["i.ibb.co", "platform-lookaside.fbsbx.com", "fbcdn.net", "googleusercontent.com"];
const onHost = (host: string, h: string) => host === h || host.endsWith(`.${h}`);

// facebook photo links stop working at a time written in the link: ext (seconds) or oe (hex seconds)
function expired(u: URL, now: number) {
  if (!onHost(u.hostname, "fbsbx.com") && !onHost(u.hostname, "fbcdn.net")) return false;
  const ext = u.searchParams.get("ext");
  const oe = u.searchParams.get("oe");
  const at = ext && /^\d+$/.test(ext) ? Number(ext) : oe && /^[0-9a-f]+$/i.test(oe) ? parseInt(oe, 16) : NaN;
  return Number.isFinite(at) && at * 1000 <= now;
}

// whether next/image may resize it; any other host is loaded as it is
export function canOptimize(src: string) {
  if (src.startsWith("/")) return true;
  try {
    const host = new URL(src).hostname;
    return OPTIMIZED_HOSTS.some((h) => onHost(host, h));
  } catch {
    return false;
  }
}

export function ownPhoto(url?: string | null, now = Date.now()): string | undefined {
  if (!url) return undefined;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return undefined;
  }
  if (STOCK_HOSTS.some((h) => onHost(u.hostname, h))) return undefined;
  // a dead facebook link shows initials instead of a broken image
  if (expired(u, now)) return undefined;
  // our own demo portraits load from this site, so they are cached and need no remote image host
  if (SITE_HOSTS.has(u.hostname) && u.pathname.startsWith(DEMO_PATH)) return u.pathname;
  return url;
}
