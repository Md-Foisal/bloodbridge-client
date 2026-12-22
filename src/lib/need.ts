import { canGiveTo, canReceiveFrom } from "./compatibility";
import { BLOOD_GROUPS, type BloodGroup } from "./constants";

// one rule for "how much is this group needed", read by the stats band and by "Blood needed now",
// so the two can never disagree. it compares open requests with donors ready to give today

export type NeedLevel = "short" | "tight" | "covered";

export const NEED_LABEL: Record<NeedLevel, string> = { short: "Short", tight: "Tight", covered: "Covered" };

// short: more open requests than ready donors. tight: open requests reach half the ready donors.
// covered: everything else, and always when nothing is open
export function needLevel(open: number, ready: number): NeedLevel {
  if (open <= 0) return "covered";
  if (open > ready) return "short";
  if (open * 2 >= ready) return "tight";
  return "covered";
}

const fmt = new Intl.NumberFormat("en");
const n = (v: number) => fmt.format(v);
export const groupLabel = (g: string) => g.replace("-", "−");

// "B− and O− are short right now" / "3 groups are short right now" / "All groups covered".
// rows come in most-pressing-first order
export function shortLine(shortLabels: string[]) {
  if (!shortLabels.length) return { short: false, text: "All groups covered" };
  if (shortLabels.length === 1) return { short: true, text: `${shortLabels[0]} is short right now` };
  if (shortLabels.length === 2) return { short: true, text: `${shortLabels[0]} and ${shortLabels[1]} are short right now` };
  return { short: true, text: `${shortLabels.length} groups are short right now` };
}

// most pressing first: fewest ready donors per open request; urgency only breaks ties, then the bigger queue
export function byPressure<T extends { open: number; ready: number; critical?: number; urgent?: number }>(a: T, b: T) {
  const ra = a.open ? a.ready / a.open : Infinity;
  const rb = b.open ? b.ready / b.open : Infinity;
  return ra - rb || (b.critical ?? 0) - (a.critical ?? 0) || (b.urgent ?? 0) - (a.urgent ?? 0) || b.open - a.open;
}

export interface NeedInput {
  bloodGroup: string;
  open: number;
  ready: number;
  // open requests 24 hours ago, for the small trend arrow
  openAgo?: number | null;
  critical?: number;
  urgent?: number;
}

export type Trend = { direction: "up" | "down" | "flat"; text: string; alert: boolean } | null;

// open now vs 24 hours ago. grey, red only when a short group got busier
export function needTrend(open: number, openAgo: number | null | undefined, level: NeedLevel): Trend {
  if (openAgo === null || openAgo === undefined) return null;
  const d = open - openAgo;
  if (d === 0) return { direction: "flat", text: "Same as yesterday", alert: false };
  return {
    direction: d > 0 ? "up" : "down",
    text: `${d > 0 ? "+" : "−"}${n(Math.abs(d))} since yesterday`,
    alert: d > 0 && level === "short",
  };
}

// links for the card's action: donors go to the matching requests, visitors register with the group filled in
export function helpHref(bloodGroup: string, loggedIn: boolean) {
  const g = encodeURIComponent(bloodGroup);
  return loggedIn ? `/donation-requests?bloodGroup=${g}` : `/register?bloodGroup=${g}`;
}

// everything one "Blood needed now" card shows, for each of the 8 groups, plus the line under the grid
export function bloodNeed(rows: NeedInput[], loggedIn: boolean) {
  const get = (g: string) => rows.find((r) => r.bloodGroup === g);
  const readyOf = (g: string) => get(g)?.ready ?? 0;

  const cards = BLOOD_GROUPS.map((g) => {
    const r = get(g);
    const open = r?.open ?? 0;
    const ready = r?.ready ?? 0;
    const level = needLevel(open, ready);
    const label = groupLabel(g);
    const from = canReceiveFrom(g as BloodGroup);
    const readyFrom = from.reduce((s, x) => s + readyOf(x), 0);
    const needed = level !== "covered";
    return {
      bloodGroup: g,
      label,
      open,
      ready,
      critical: r?.critical ?? 0,
      urgent: r?.urgent ?? 0,
      level,
      levelLabel: NEED_LABEL[level],
      // "8 open · 17 ready" / "No open requests · 4 ready"
      text: open ? `${n(open)} open · ${n(ready)} ready` : `No open requests · ${n(ready)} ready`,
      trend: needTrend(open, r?.openAgo, level),
      // the "who can give" panel
      receiveFrom: from.map(groupLabel),
      readyFrom,
      // "B− patients can receive from B−, O− · 2 ready"
      receiveText: `${label} patients can receive from ${from.map(groupLabel).join(", ")} · ${n(readyFrom)} ready`,
      // the donor side, only where it says something: "O− can give to everyone"
      givesText: canGiveTo(g as BloodGroup).length === BLOOD_GROUPS.length ? `${label} can give to everyone` : null,
      action: needed
        ? { kind: "help" as const, label: `I'm ${label}, I can help`, href: helpHref(g, loggedIn) }
        : { kind: "see" as const, label: "See requests", href: `/donation-requests?bloodGroup=${encodeURIComponent(g)}` },
    };
  });

  const pressing = cards.filter((c) => c.level === "short").sort(byPressure);
  return { cards, summary: shortLine(pressing.map((c) => c.label)) };
}
