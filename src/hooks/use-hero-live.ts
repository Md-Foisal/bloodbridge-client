"use client";

import { useQuery } from "@tanstack/react-query";
import { useActivity, useBloodNeed } from "@/hooks/use-home-data";
import { endpoints } from "@/lib/api";
import { ownPhoto } from "@/lib/own-photo";

// the small facts in the hero, all from live data:
// "● 3 critical requests now · last donation 2h ago" and "43 donors registered" with five photos
export function useHeroLive() {
  const need = useBloodNeed();
  const activity = useActivity(8);
  const stats = useQuery({
    queryKey: ["stats", "public"],
    queryFn: async () => (await endpoints.publicStats()).data,
    staleTime: 60_000,
  });
  const faces = useQuery({
    queryKey: ["stats", "faces"],
    queryFn: async () => (await endpoints.donorFaces(5)).data,
    staleTime: 5 * 60_000,
    // the hero still reads fine without photos
    retry: false,
  });

  const lastDonation = activity.data?.find((e) => e.type === "donation_done");

  return {
    // open requests marked critical, over all groups
    criticalCount: need.data ? need.data.reduce((n, g) => n + g.criticalCount, 0) : null,
    // "2h ago", "" until the clock is known on the client, null when there is none yet
    lastDonationAgo: lastDonation ? lastDonation.ago : null,
    lastDonationAt: lastDonation?.at ?? null,
    donors: stats.data?.donors ?? null,
    faces: (faces.data ?? [])
      .filter((u) => /^https:\/\//.test(u))
      .map((u) => ownPhoto(u))
      .filter((u): u is string => Boolean(u))
      .slice(0, 5),
    loading: need.isPending || activity.isPending || stats.isPending,
  };
}
