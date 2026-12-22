"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNow } from "@/hooks/use-now";
import { activityText, shortAgo } from "@/lib/activity";
import * as band from "@/lib/band";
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
  const items: ActivityItem[] | undefined = query.data?.map((e, i) => ({
    ...e,
    id: `${e.at}-${e.type}-${i}`,
    text: activityText(e),
    ago: now === null ? "" : shortAgo(e.at, now),
  }));
  return { ...query, data: items };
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

  const view = s && {
    donors: {
      value: s.donors.total,
      ...step("donors", s.donors),
      byGroup: band.donorsByGroup(s.donors.byGroup),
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
  };
  return { ...query, view, range, setRange, ranges: band.BAND_RANGES };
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
