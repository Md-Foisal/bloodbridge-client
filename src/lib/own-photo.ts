// stock portraits (randomuser.me) aren't cleared for use, so they show as initials like no photo at all
const STOCK_HOSTS = ["randomuser.me"];

export function ownPhoto(url?: string | null): string | undefined {
  if (!url) return undefined;
  try {
    const host = new URL(url).hostname;
    if (STOCK_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) return undefined;
  } catch {
    return undefined;
  }
  return url;
}
