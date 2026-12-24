import { SITE_URL } from "./site";

// stock portraits (randomuser.me) aren't cleared for use, so they show as initials like no photo at all
const STOCK_HOSTS = ["randomuser.me"];
// licensed demo portraits that ship with the site itself
const DEMO_PATH = "/demo-avatars/";
const SITE_HOSTS = new Set([new URL(SITE_URL).hostname, "joinbloodbridge.vercel.app"]);

export function ownPhoto(url?: string | null): string | undefined {
  if (!url) return undefined;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return undefined;
  }
  if (STOCK_HOSTS.some((h) => u.hostname === h || u.hostname.endsWith(`.${h}`))) return undefined;
  // our own demo portraits load from this site, so they are cached and need no remote image host
  if (SITE_HOSTS.has(u.hostname) && u.pathname.startsWith(DEMO_PATH)) return u.pathname;
  return url;
}
