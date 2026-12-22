import type { DashboardStats } from "./types";

// small sentences for the admin and volunteer overview. no react, easy to test

const day = (iso: string) => {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return `${d.getUTCDate()} ${d.toLocaleString("en", { month: "short", timeZone: "UTC" })}`;
};

// "Peak day: 18 Dec, 4 requests · 2.3 a day on average"
export function peakStrip(stats: Pick<DashboardStats, "peakDay" | "averagePerDay">) {
  const p = stats.peakDay;
  if (!p || !p.count) return null;
  const avg = stats.averagePerDay ?? 0;
  return {
    date: p.date,
    count: p.count,
    average: avg,
    text: `Peak day: ${day(p.date)}, ${p.count} ${p.count === 1 ? "request" : "requests"} · ${avg.toFixed(1)} a day on average`,
  };
}

// the group with the fewest donors, worth a warning when it is far below the rest
export function lowestGroup(groups: DashboardStats["bloodGroups"] | undefined) {
  if (!groups?.length) return null;
  const sorted = [...groups].sort((a, b) => a.count - b.count);
  const low = sorted[0];
  const total = groups.reduce((s, g) => s + g.count, 0);
  const average = total / groups.length;
  const label = low.bloodGroup.replace("-", "−");
  return {
    bloodGroup: low.bloodGroup,
    label,
    count: low.count,
    // a warning only when it has less than half the average group
    warn: low.count < average / 2,
    text: `Lowest group: ${label}, ${low.count} ${low.count === 1 ? "donor" : "donors"}`,
  };
}

// "Today, 18:30" / "Tomorrow, 10:00" / "26 Dec, 18:30", for a request's donation time in Dhaka
export function whenLabel(date: string, time: string, now: number) {
  const today = new Date(now + 6 * 3600_000).toISOString().slice(0, 10);
  const tomorrow = new Date(now + 30 * 3600_000).toISOString().slice(0, 10);
  const d = date.slice(0, 10);
  const prefix = d === today ? "Today" : d === tomorrow ? "Tomorrow" : day(d);
  return time ? `${prefix}, ${time}` : prefix;
}
