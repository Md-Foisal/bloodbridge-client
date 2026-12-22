import { LIVES_PER_DONATION } from "./badges";
import { BLOOD_GROUPS } from "./constants";

// the home stats band: plain sentences from the /stats/band numbers. no react, so it is easy to test


export interface MonthCount {
  month: string; // "2026-12"
  count: number;
}

export interface Series {
  total: number;
  thisMonth: number;
  thisWeek: number;
  monthly: MonthCount[];
}

export interface StatsBand {
  donors: Series & { byGroup: { bloodGroup: string; count: number }[] };
  requests: Series & { open: number; byStatus: { pending: number; inprogress: number; done: number; canceled: number } };
  donations: Series;
  districts: { covered: string[]; total: number };
  updatedAt: string;
}

const fmt = new Intl.NumberFormat("en");
const n = (v: number) => fmt.format(v);
const plural = (v: number, one: string, many = `${one}s`) => `${n(v)} ${v === 1 ? one : many}`;

// "up to 51 people helped"; nothing to say before the first donation
export function peopleHelped(donations: number) {
  if (donations <= 0) return null;
  const people = donations * LIVES_PER_DONATION;
  return `up to ${plural(people, "person", "people")} helped`;
}

// "30 open right now", "None open right now"
export function openNow(open: number) {
  return open > 0 ? `${n(open)} open right now` : "None open right now";
}

// "+12 this month", else "+3 this week", else nothing, so a quiet month never shows "+0"
export function recentGrowth(s: Pick<Series, "thisMonth" | "thisWeek">) {
  if (s.thisMonth > 0) return `+${n(s.thisMonth)} this month`;
  if (s.thisWeek > 0) return `+${n(s.thisWeek)} this week`;
  return null;
}

// the sparkline's points, oldest first; empty when every month is zero, so no flat line is drawn
export function sparkline(monthly: MonthCount[]) {
  const values = monthly.map((m) => m.count);
  return values.some((v) => v > 0) ? values : [];
}

// "63/64 districts", with the names of the ones still without donors
export function coverage(covered: string[], all: { id: string; name: string }[], unit = "districts") {
  const have = new Set(covered);
  const missing = all.filter((d) => !have.has(d.id));
  const count = all.length - missing.length;
  return {
    label: `${n(count)}/${n(all.length)} ${unit}`,
    missing,
    // "Missing: Bandarban", "Missing: Bandarban, Rangamati and 3 more", null when all are covered
    missingLabel: missing.length ? `Missing: ${listNames(missing.map((d) => d.name), 2)}` : null,
  };
}

// "Bandarban", "Bandarban and Rangamati", "Bandarban, Rangamati and 3 more"
export function listNames(names: string[], show = 2) {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length <= show) return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
  return `${names.slice(0, show).join(", ")} and ${names.length - show} more`;
}

// the popovers
export function requestBreakdown(s: StatsBand["requests"]["byStatus"]) {
  return [
    { key: "pending", label: "Open", count: s.pending, text: `${n(s.pending)} open` },
    { key: "inprogress", label: "In progress", count: s.inprogress, text: `${n(s.inprogress)} in progress` },
    { key: "done", label: "Done", count: s.done, text: `${n(s.done)} done` },
    { key: "canceled", label: "Canceled", count: s.canceled, text: `${n(s.canceled)} canceled` },
  ];
}

// all 8 groups in the usual order, with each one's share of the biggest for the mini bars
export function donorsByGroup(rows: StatsBand["donors"]["byGroup"]) {
  const counts = BLOOD_GROUPS.map((g) => ({ bloodGroup: g, count: rows.find((r) => r.bloodGroup === g)?.count ?? 0 }));
  const max = Math.max(0, ...counts.map((c) => c.count));
  return counts.map((c) => ({ ...c, share: max ? c.count / max : 0, text: `${c.bloodGroup} ${n(c.count)}` }));
}

// "4 this month · 17 all time"
export function donationBreakdown(s: Pick<Series, "thisMonth" | "total">) {
  return `${n(s.thisMonth)} this month · ${n(s.total)} all time`;
}

// "Updated just now", "Updated 3 min ago"; "" until the browser clock is known
export function updatedLabel(updatedAt: string | null | undefined, now: number | null) {
  if (!updatedAt || now === null) return "";
  const mins = Math.floor((now - new Date(updatedAt).getTime()) / 60_000);
  if (!Number.isFinite(mins) || mins < 1) return "Updated just now";
  if (mins < 60) return `Updated ${mins} min ago`;
  return `Updated ${Math.floor(mins / 60)}h ago`;
}
