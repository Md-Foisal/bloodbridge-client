"use client";

import { useQuery } from "@tanstack/react-query";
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
// refreshed every minute while the tab is visible
export function useStatsBand() {
  const now = useNow(60_000);
  const query = useQuery({
    queryKey: ["stats", "band"],
    queryFn: async () => (await endpoints.statsBand()).data,
    staleTime: 30_000,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
  });
  const s = query.data;
  const view = s && {
    donors: {
      value: s.donors.total,
      growth: band.recentGrowth(s.donors),
      spark: band.sparkline(s.donors.monthly),
      byGroup: band.donorsByGroup(s.donors.byGroup),
    },
    requests: {
      value: s.requests.total,
      note: band.openNow(s.requests.open),
      growth: band.recentGrowth(s.requests),
      spark: band.sparkline(s.requests.monthly),
      breakdown: band.requestBreakdown(s.requests.byStatus),
    },
    donations: {
      value: s.donations.total,
      note: band.peopleHelped(s.donations.total),
      growth: band.recentGrowth(s.donations),
      spark: band.sparkline(s.donations.monthly),
      breakdown: band.donationBreakdown(s.donations),
    },
    reach: {
      covered: s.districts.covered,
      ...band.coverage(s.districts.covered, districts),
    },
    updated: band.updatedLabel(s.updatedAt, now),
  };
  return { ...query, view };
}
