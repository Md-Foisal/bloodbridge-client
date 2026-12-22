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

export function usePublicStats() {
  return useQuery({
    queryKey: ["home", "stats"],
    queryFn: async () => (await endpoints.publicStats()).data,
  });
}
