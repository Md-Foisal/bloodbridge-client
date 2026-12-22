"use client";

import { useQuery } from "@tanstack/react-query";
import { useNow } from "@/hooks/use-now";
import { activityText, shortAgo } from "@/lib/activity";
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
