"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useNow } from "@/hooks/use-now";
import { activityText, shortAgo } from "@/lib/activity";
import * as band from "@/lib/band";
import * as insights from "@/lib/band-insights";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { districts } from "@/lib/geo";
import { endpoints } from "@/lib/api";
import { BLOOD_GROUPS } from "@/lib/constants";
import type { ActivityEvent, GroupNeedRow } from "@/lib/types";

export interface GroupNeed extends GroupNeedRow {
  // the requests page filtered to this group
  href: string;
}

export interface ActivityItem extends ActivityEvent {
  id: string;
  text: string;
  ago: string;
  // arrived on a refresh after the first load, so it can slide in once
  isNew: boolean;
}

// "Blood needed now": all 8 groups, always in the same order, even if the server skips one
export function useBloodNeed() {
  return useQuery({
    queryKey: ["stats", "need"],
    queryFn: async () => (await endpoints.bloodNeed()).data,
    staleTime: 30_000,
    // the need tiles and the hero's critical count follow requests being taken or passing, without a reload
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
    select: (rows): GroupNeed[] =>
      BLOOD_GROUPS.map((g) => {
        const row = rows.find((r) => r.bloodGroup === g);
        return {
          bloodGroup: g,
          readyCount: row?.readyCount,
          openAgo: row?.openAgo,
          openCount: row?.openCount ?? 0,
          criticalCount: row?.criticalCount ?? 0,
          urgentCount: row?.urgentCount ?? 0,
          score: row?.score ?? 0,
          level: row?.level ?? "normal",
          href: `/donation-requests?bloodGroup=${encodeURIComponent(g)}`,
        };
      }),
  });
}

// "Just now": the latest anonymous events, refreshed every minute
export function useActivity(limit = 6) {
  const now = useNow(60_000);
  const query = useQuery({
    queryKey: ["stats", "activity", limit],
    queryFn: async () => (await endpoints.activity(limit)).data,
    refetchInterval: 60_000,
    staleTime: 30_000,
  });
  // an id that stays the same when the list shifts down, so only real arrivals count as new
  const idOf = (e: ActivityEvent) => `${e.at}-${e.type}-${activityText(e)}`;
  const ids = query.data?.map(idOf).join("|");
  // the ids from the load before this one; the first load marks nothing as new
  const [seen, setSeen] = useState<{ ids: string | undefined; before: Set<string> | null }>({ ids: undefined, before: null });
  if (ids !== undefined && ids !== seen.ids) {
    setSeen({ ids, before: seen.ids === undefined ? null : new Set(seen.ids.split("|")) });
  }
  const items: ActivityItem[] | undefined = query.data?.map((e) => {
    const id = idOf(e);
    return {
      ...e,
      id,
      text: activityText(e),
      ago: now === null ? "" : shortAgo(e.at, now),
      isNew: Boolean(seen.before && seen.ids === ids && !seen.before.has(id)),
    };
  });
  return { ...query, data: items, seeAllHref: "/donation-requests" };
}

// the stats band under the hero: the four numbers plus every sentence around them, ready to print.
// refreshed every minute while the tab is visible. the range switch only changes the sparklines and the
// "+N" line; the big numbers are always all time
export function useStatsBand() {
  const now = useNow(60_000);
  const [range, setRange] = useState<band.BandRange>(band.DEFAULT_RANGE);
  const query = useQuery({
    queryKey: ["stats", "band", range],
    queryFn: async () => (await endpoints.statsBand(range)).data,
    staleTime: 30_000,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
    // keep the old lines on screen while another range loads
    placeholderData: keepPreviousData,
  });
  const s = query.data;

  // live change: compare each new answer with the one before, once per answer
  const values: band.StepValues | null = s
    ? { donors: s.donors.total, requests: s.requests.total, donations: s.donations.total, reach: s.districts.covered.length }
    : null;
  const [seen, setSeen] = useState<{ at: number; values: band.StepValues; changes: ReturnType<typeof band.bandChanges> } | null>(null);
  if (values && !query.isPlaceholderData && query.dataUpdatedAt !== seen?.at) {
    setSeen({ at: query.dataUpdatedAt, values, changes: band.bandChanges(seen?.values, values) });
  }
  const changes = seen && seen.at === query.dataUpdatedAt ? seen.changes : {};

  const points = (x: band.Series) => x.series ?? x.monthly.map((m) => ({ key: m.month, count: m.count }));
  const step = (key: band.StepKey, x: band.Series) => ({
    growth: band.rangeGrowth(range, x, points(x)),
    // "↑ 83% vs November"; null until the server sends last month's number
    compare: now === null || x.lastMonth === undefined ? null : band.compareMonths(x.thisMonth, x.lastMonth, now),
    spark: band.sparkline(points(x).map((p) => ({ month: p.key, count: p.count }))),
    points: band.sparkPoints(points(x)),
    change: changes[key] ?? null,
    target: band.STEP_TARGETS[key],
  });

  // which groups are short; null until the server sends both per-group lists
  const shortage =
    s?.donors.availableByGroup && s.requests.openByGroup ? insights.shortages(s.donors.availableByGroup, s.requests.openByGroup) : null;

  const view = s && {
    donors: {
      value: s.donors.total,
      ...step("donors", s.donors),
      byGroup: band.donorsByGroup(s.donors.byGroup),
      // per group: { label "O−", available, open, short, badge "Short", text "2 open · 3 donors ready" }
      shortage,
      // "O− is short right now" / "All groups covered"
      shortageHint: shortage ? insights.shortageHint(shortage) : null,
      milestone: insights.nextMilestone(s.donors.total, DONORS),
    },
    requests: {
      value: s.requests.total,
      note: band.openNow(s.requests.open),
      ...step("requests", s.requests),
      breakdown: band.requestBreakdown(s.requests.byStatus),
    },
    donations: {
      value: s.donations.total,
      note: band.peopleHelped(s.donations.total),
      ...step("donations", s.donations),
      breakdown: band.donationBreakdown(s.donations),
      milestone: insights.nextMilestone(s.donations.total, DONATIONS),
    },
    reach: {
      value: s.districts.covered.length,
      covered: s.districts.covered,
      ...band.coverage(s.districts.covered, districts),
      change: changes.reach ?? null,
      target: band.STEP_TARGETS.reach,
    },
    updated: band.updatedLabel(s.updatedAt, now),
    // changes from this refresh share one key, so each "+N" floats once
    changeKey: seen?.at ?? 0,
    // the "Share impact" card: always the six-month donations line, whatever the range switch shows
    share: insights.shareCard({
      siteName: SITE_NAME,
      siteUrl: SITE_URL,
      donors: s.donors.total,
      requests: s.requests.total,
      donations: s.donations.total,
      covered: s.districts.covered.length,
      regionSize: districts.length,
      line: s.donations.monthly.map((m) => ({ label: band.pointLabel(m.month), value: m.count })),
      lineLabel: "Donations, last 6 months",
      now: now ?? Date.parse(s.updatedAt),
    }),
  };
  const celebrate = useMilestoneCelebration(s ? { donors: s.donors.total, donations: s.donations.total } : null);
  return { ...query, view, range, setRange, ranges: band.BAND_RANGES, celebrate };
}

const DONORS = { one: "donor", many: "donors" };
const DONATIONS = { one: "donation", many: "donations" };

// a milestone passed since this browser's last visit: { key: "donors", text: "Milestone reached: 100 donors" }, once.
// the first visit only remembers where things stand. dismiss() clears it after the pulse
function useMilestoneCelebration(values: { donors: number; donations: number } | null) {
  const [shown, setShown] = useState<{ key: "donors" | "donations"; reached: number; text: string } | null>(null);
  const donors = values?.donors;
  const donations = values?.donations;
  useEffect(() => {
    if (donors === undefined || donations === undefined) return;
    let seen: insights.SeenMilestones | null = null;
    try {
      seen = insights.parseSeen(window.localStorage.getItem(insights.MILESTONE_STORAGE_KEY));
    } catch {
      return; // storage blocked: no celebration, nothing breaks
    }
    const d = insights.milestoneSinceLastVisit("donors", donors, seen, DONORS);
    const g = insights.milestoneSinceLastVisit("donations", donations, d.seen, DONATIONS);
    try {
      window.localStorage.setItem(insights.MILESTONE_STORAGE_KEY, JSON.stringify(g.seen));
    } catch {
      // private mode: fine, it just may show again next time
    }
    const hit = d.reached ? { key: "donors" as const, reached: d.reached, text: d.text! } : g.reached ? { key: "donations" as const, reached: g.reached, text: g.text! } : null;
    if (!hit) return;
    // after this effect, not inside it
    const id = window.setTimeout(() => setShown(hit), 0);
    return () => window.clearTimeout(id);
  }, [donors, donations]);
  return { milestone: shown, dismiss: () => setShown(null) };
}

// a step's click on the home page: scroll to its section and put focus there.
// elsewhere, or for the page links, the normal link does the work
export function goToStep(key: band.StepKey, e?: { preventDefault(): void }) {
  const { focusId } = band.STEP_TARGETS[key];
  if (!focusId || typeof window === "undefined" || window.location.pathname !== "/") return;
  const el = document.getElementById(focusId);
  if (!el) return;
  e?.preventDefault();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
  window.history.replaceState(null, "", `#${focusId}`);
}
