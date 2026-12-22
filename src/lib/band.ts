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
  // round 10, from ?range=: the previous full month, the chosen range's points and their sum
  lastMonth?: number;
  series?: { key: string; count: number }[];
  rangeCount?: number;
}

export interface StatsBand {
  // availableByGroup: donors who could give today (round 11)
  donors: Series & { byGroup: { bloodGroup: string; count: number }[]; availableByGroup?: { bloodGroup: string; count: number }[] };
  // openByGroup: current open requests per group (round 11)
  requests: Series & {
    open: number;
    byStatus: { pending: number; inprogress: number; done: number; canceled: number };
    openByGroup?: { bloodGroup: string; count: number }[];
  };
  donations: Series;
  districts: { covered: string[]; total: number };
  updatedAt: string;
  range?: "7d" | "6m" | "all";
  unit?: "day" | "month";
  // "2026-11", the month the lastMonth counts belong to
  lastMonth?: string;
}

const fmt = new Intl.NumberFormat("en");
// one number format for the whole band: "1,234"
export const formatCount = (v: number) => fmt.format(v);
const n = formatCount;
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

// ---------- round 10: range switch, month comparison, live change, click-through ----------

export type BandRange = "7d" | "6m" | "all";
export const BAND_RANGES: { value: BandRange; label: string }[] = [
  { value: "7d", label: "7 days" },
  { value: "6m", label: "6 months" },
  { value: "all", label: "All time" },
];
export const DEFAULT_RANGE: BandRange = "6m";

export interface SeriesPoint {
  key: string; // "2026-12-23" for days, "2026-12" for months
  count: number;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// "2026-11" -> "November", "2026-12-23" -> "23 Dec"
export function pointLabel(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  if (!y || !m) return key;
  if (d) return `${d} ${MONTHS[m - 1].slice(0, 3)}`;
  return MONTHS[m - 1];
}

// the calendar day in Dhaka for a moment, as numbers
export function dhakaParts(now: number) {
  const d = new Date(now + 6 * 3600_000);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

function daysIn(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export interface Comparison {
  direction: "up" | "down" | "flat" | "none";
  // "↑ 83% vs November", "↓ 20% vs November", "Same pace as November", "Nothing in November to compare"
  text: string;
  // green for up, grey for everything else: a dip is not an alarm
  tone: "positive" | "neutral";
}

// this month against last month. while the month is still running it compares the pace per day,
// so the 5th of a month never reads as a 90% drop against a whole month
export function compareMonths(thisMonth: number, lastMonth: number | null | undefined, now: number): Comparison {
  const { year, month, day } = dhakaParts(now);
  const prev = month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 };
  const name = MONTHS[prev.month - 1];
  if (lastMonth == null || lastMonth <= 0) {
    return { direction: "none", text: `Nothing in ${name} to compare`, tone: "neutral" };
  }
  const pace = thisMonth / day;
  const before = lastMonth / daysIn(prev.year, prev.month);
  const pct = Math.round(((pace - before) / before) * 100);
  if (pct === 0) return { direction: "flat", text: `Same pace as ${name}`, tone: "neutral" };
  return pct > 0
    ? { direction: "up", text: `↑ ${n(pct)}% vs ${name}`, tone: "positive" }
    : { direction: "down", text: `↓ ${n(Math.abs(pct))}% vs ${name}`, tone: "neutral" };
}

// the "+N" line for the chosen range. the current month is never over, so it always says "so far"
export function rangeGrowth(range: BandRange, s: { thisMonth: number; thisWeek: number; rangeCount?: number }, series: SeriesPoint[]) {
  if (range === "7d") {
    // the 7 daily points add up to the week; older servers without them fall back to thisWeek
    const added = s.rangeCount ?? (series.length ? series.reduce((sum, p) => sum + p.count, 0) : s.thisWeek);
    return added > 0 ? `+${n(added)} in the last 7 days` : null;
  }
  if (range === "all") {
    const first = series.find((p) => p.count > 0);
    return first ? `since ${pointLabel(first.key)} ${first.key.slice(0, 4)}` : null;
  }
  if (s.thisMonth > 0) return `+${n(s.thisMonth)} this month so far`;
  if (s.thisWeek > 0) return `+${n(s.thisWeek)} this week`;
  return null;
}

// the sparkline's points with labels for its tooltip: "November: 15"; empty when all are zero
export function sparkPoints(series: SeriesPoint[]) {
  if (!series.some((p) => p.count > 0)) return [];
  return series.map((p) => ({ key: p.key, label: pointLabel(p.key), value: p.count, text: `${pointLabel(p.key)}: ${n(p.count)}` }));
}

export type StepKey = "donors" | "requests" | "donations" | "reach";
export type StepValues = Record<StepKey, number>;

export interface StepChange {
  from: number;
  to: number;
  delta: number;
  // "+3", "−1"
  text: string;
}

// what changed between two refreshes, per step, for the rolling number and the floating "+N".
// nothing on the first load, and nothing for steps that stayed the same
export function bandChanges(before: StepValues | null | undefined, after: StepValues): Partial<Record<StepKey, StepChange>> {
  if (!before) return {};
  const out: Partial<Record<StepKey, StepChange>> = {};
  for (const key of Object.keys(after) as StepKey[]) {
    const from = before[key];
    const to = after[key];
    if (typeof from !== "number" || from === to) continue;
    const delta = to - from;
    out[key] = { from, to, delta, text: delta > 0 ? `+${n(delta)}` : `−${n(-delta)}` };
  }
  return out;
}

// where each step leads. the last two are sections of the home page; focusId is what gets focus there
export const STEP_TARGETS: Record<StepKey, { href: string; focusId: string | null; label: string }> = {
  donors: { href: "/search", focusId: null, label: "Search donors" },
  requests: { href: "/donation-requests", focusId: null, label: "See donation requests" },
  donations: { href: "/#how-it-works", focusId: "how-it-works", label: "How a request moves" },
  reach: { href: "/#map", focusId: "map", label: "Go to the map" },
};
