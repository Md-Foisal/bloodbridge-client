"use client";

import { useQuery } from "@tanstack/react-query";
import { endpoints } from "@/lib/api";

// the home page reads two public endpoints. both are shared between sections
// so the page asks the api only once for each
export function usePendingRequests() {
  return useQuery({
    queryKey: ["home", "pending"],
    queryFn: () => endpoints.pendingRequests({ page: 1, limit: 12 }),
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
