import { BLOOD_GROUPS } from "./constants";

// round 11 of the stats band: which groups are short, the next milestone, and the share card.
// plain functions, no react and no browser, so they are easy to test

const fmt = new Intl.NumberFormat("en");
const n = (v: number) => fmt.format(v);

// "O-" -> "O−", the way groups are printed in the band
export const groupLabel = (g: string) => g.replace("-", "−");

// ---------- group shortage ----------

export interface GroupShortage {
  bloodGroup: string;
  label: string; // "O−"
  available: number;
  open: number;
  // a group is short when it has open requests and fewer than two donors ready for each of them
  short: boolean;
  // "Short" for short groups, else ""
  badge: string;
  // "3 open · 2 donors ready"
  text: string;
}

type ByGroup = { bloodGroup: string; count: number }[] | undefined;

export function shortages(available: ByGroup, open: ByGroup): GroupShortage[] {
  const count = (rows: ByGroup, g: string) => rows?.find((r) => r.bloodGroup === g)?.count ?? 0;
  return BLOOD_GROUPS.map((g) => {
    const a = count(available, g);
    const o = count(open, g);
    const short = o > 0 && a < 2 * o;
    return {
      bloodGroup: g,
      label: groupLabel(g),
      available: a,
      open: o,
      short,
      badge: short ? "Short" : "",
      text: `${n(o)} open · ${n(a)} ${a === 1 ? "donor" : "donors"} ready`,
    };
  });
}

// the one line under Donors: the shortest groups first (fewest donors per open request)
export function shortageHint(rows: GroupShortage[]) {
  const short = rows.filter((r) => r.short).sort((x, y) => x.available / x.open - y.available / y.open || y.open - x.open);
  if (!short.length) return { short: false, text: "All groups covered" };
  if (short.length === 1) return { short: true, text: `${short[0].label} is short right now` };
  if (short.length === 2) return { short: true, text: `${short[0].label} and ${short[1].label} are short right now` };
  return { short: true, text: `${short.length} groups are short right now` };
}

// ---------- milestones ----------

export const MILESTONES = [50, 100, 250, 500, 1000];

// the milestone after 1000 is the next whole thousand
function milestoneAfter(value: number) {
  return MILESTONES.find((m) => m > value) ?? (Math.floor(value / 1000) + 1) * 1000;
}

// the highest milestone at or below value, 0 when none is reached yet
export function lastMilestone(value: number) {
  const below = MILESTONES.filter((m) => m <= value);
  if (value >= 1000) return Math.floor(value / 1000) * 1000;
  return below.at(-1) ?? 0;
}

// "Next: 100 donors · 19 to go", with how far along the way from the last milestone, 0..1
export function nextMilestone(value: number, unit: { one: string; many: string }) {
  const target = milestoneAfter(value);
  const from = lastMilestone(value);
  const toGo = target - value;
  const pct = Math.min(1, Math.max(0, (value - from) / (target - from)));
  return { target, from, toGo, pct, label: `Next: ${n(target)} ${unit.many} · ${n(toGo)} to go` };
}

// what this browser saw last time, per number: { donors: 100 } means the 100 donors milestone was already shown
export type SeenMilestones = Partial<Record<string, number>>;

// a milestone reached since this browser's last visit, once. the first visit only remembers where things stand,
// so a newcomer is not congratulated on numbers reached long ago
export function milestoneSinceLastVisit(key: string, value: number, seen: SeenMilestones | null, unit: { one: string; many: string }) {
  const reached = lastMilestone(value);
  const before = seen?.[key];
  const next: SeenMilestones = { ...seen, [key]: Math.max(reached, before ?? 0) };
  if (before === undefined || reached <= before) return { reached: null, text: null, seen: next };
  return { reached, text: `Milestone reached: ${n(reached)} ${unit.many}`, seen: next };
}

// reads the stored value safely; anything broken counts as a first visit
export function parseSeen(raw: string | null): SeenMilestones | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw);
    if (!v || typeof v !== "object" || Array.isArray(v)) return null;
    const out: SeenMilestones = {};
    for (const [k, x] of Object.entries(v)) if (typeof x === "number" && Number.isFinite(x)) out[k] = x;
    return out;
  } catch {
    return null;
  }
}

export const MILESTONE_STORAGE_KEY = "band:milestones";

// ---------- share card ----------

export interface ShareCardInput {
  siteName: string;
  siteUrl: string;
  donors: number;
  requests: number;
  donations: number;
  covered: number;
  regionSize: number;
  // the six-month line on the card, oldest first
  line: { label: string; value: number }[];
  lineLabel: string;
  now: number;
}

// everything the 1200x630 card shows, plus its file name and the text for the share sheet
export function shareCard(x: ShareCardInput) {
  const d = new Date(x.now + 6 * 3600_000);
  const iso = d.toISOString().slice(0, 10);
  const date = `${d.getUTCDate()} ${d.toLocaleString("en", { month: "short", timeZone: "UTC" })} ${d.getUTCFullYear()}`;
  const slug = x.siteName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const host = x.siteUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const numbers = [
    { key: "donors", label: "Donors", value: x.donors, text: n(x.donors) },
    { key: "requests", label: "Requests", value: x.requests, text: n(x.requests) },
    { key: "donations", label: "Donations", value: x.donations, text: n(x.donations) },
    { key: "reach", label: "Districts", value: x.covered, text: `${n(x.covered)}/${n(x.regionSize)}` },
  ];
  return {
    title: `${x.siteName} so far`,
    numbers,
    line: x.line.some((p) => p.value > 0) ? x.line : [],
    lineLabel: x.lineLabel,
    // "As of 23 Dec 2026"
    asOf: `As of ${date}`,
    host,
    url: x.siteUrl,
    fileName: `${slug}-impact-${iso}.png`,
    shareText: `${x.siteName} so far: ${n(x.donors)} donors, ${n(x.requests)} requests, ${n(x.donations)} donations, ${n(x.covered)} of ${n(x.regionSize)} districts reached.`,
    width: 1200,
    height: 630,
  };
}
