"use client";

import { useQuery } from "@tanstack/react-query";
import { endpoints } from "@/lib/api";

// the home page reads two public endpoints. both are shared between sections
// so the page asks the api only once for each
export function usePendingRequests() {
  return useQuery({
    queryKey: ["home", "pending"],
    queryFn: () => endpoints.pendingRequests({ page: 1, limit: 12 }),
    // live like the map: every minute while the tab is open, and again when the visitor comes back to it.
    // the open requests and the nearest map share this one answer, so they never disagree
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });
}

// the stats band asks for it only when its own endpoint cannot be read
export function usePublicStats(enabled = true) {
  return useQuery({
    queryKey: ["home", "stats"],
    enabled,
    queryFn: async () => (await endpoints.publicStats()).data,
  });
}
