import { formatDistanceStrict } from "date-fns";
import type { ActivityEvent } from "./types";

// one anonymous line per event, no names anywhere: "New O- request in Dhaka", "A+ donor helped in Sylhet"
export function activityText(e: ActivityEvent) {
  const where = e.district ? ` in ${e.district}` : "";
  switch (e.type) {
    case "request_posted":
      return `New ${e.bloodGroup ? `${e.bloodGroup} ` : ""}request${where}`;
    case "donation_done":
      return `${e.bloodGroup ? `${e.bloodGroup} donor` : "A donor"} helped${where}`;
    case "donor_joined":
      return `${e.bloodGroup ? `New ${e.bloodGroup} donor` : "A new donor"} joined${where}`;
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
