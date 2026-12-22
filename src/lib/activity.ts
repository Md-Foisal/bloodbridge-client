import { formatDistanceStrict } from "date-fns";
import type { ActivityEvent } from "./types";

// one anonymous line per event, no names anywhere
export function activityText(e: ActivityEvent) {
  switch (e.type) {
    case "request_created":
      return `New ${e.bloodGroup} request in ${e.district}`;
    case "donation_offer":
      return `A ${e.bloodGroup} donor is on the way in ${e.district}`;
    case "donation_done":
      return `${e.bloodGroup} donor helped in ${e.district}`;
    default:
      return `${e.bloodGroup} activity in ${e.district}`;
  }
}

// "just now", "20m ago", "2h ago", "3d ago", "2mo ago"
const SHORT: Record<string, string> = { second: "s", minute: "m", hour: "h", day: "d", month: "mo", year: "y" };

export function shortAgo(at: string, now = Date.now()) {
  const t = new Date(at).getTime();
  if (!Number.isFinite(t)) return "";
  if (now - t < 60_000) return "just now";
  const [n, unit] = formatDistanceStrict(t, now, { roundingMethod: "floor" }).split(" ");
  return `${n}${SHORT[unit.replace(/s$/, "")] ?? ` ${unit}`} ago`;
}
