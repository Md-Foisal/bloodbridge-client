"use client";

import { useQueries, useQuery } from "@tanstack/react-query";
import { endpoints } from "@/lib/api";
import { REQUEST_STATUSES, type RequestStatus } from "@/lib/constants";

// totals for the dashboard headers, from the list endpoints with limit 1 (meta.total only).
// the keys sit under "requests" / "users", so every change that refreshes a list refreshes these too

export function useRequestCounts(scope: "mine" | "all") {
  const list = scope === "mine" ? endpoints.myRequests : endpoints.allRequests;
  const keys = ["", ...REQUEST_STATUSES] as const;
  return useQueries({
    queries: keys.map((status) => ({
      queryKey: ["requests", scope, "count", status],
      queryFn: async () => (await list({ status, page: 1, limit: 1 })).meta.total,
      staleTime: 30_000,
    })),
    combine: (rs) =>
      rs.every((r) => typeof r.data === "number")
        ? {
            total: rs[0].data as number,
            byStatus: Object.fromEntries(REQUEST_STATUSES.map((s, i) => [s, rs[i + 1].data as number])) as Record<RequestStatus, number>,
          }
        : undefined,
  });
}

export function useUserCounts() {
  return useQueries({
    queries: [{}, { status: "blocked" }, { role: "volunteer" }].map((q) => ({
      queryKey: ["users", "count", q],
      queryFn: async () => (await endpoints.users({ ...q, page: 1, limit: 1 })).meta.total,
      staleTime: 30_000,
    })),
    combine: ([all, blocked, volunteers]) =>
      typeof all.data === "number" && typeof blocked.data === "number" && typeof volunteers.data === "number"
        ? { total: all.data, blocked: blocked.data, volunteers: volunteers.data }
        : undefined,
  });
}

export function useMessageCounts() {
  return useQuery({
    queryKey: ["messages", "header"],
    queryFn: async () => {
      const r = await endpoints.messages({ page: 1, limit: 1 });
      return { new: r.meta.newCount ?? 0, total: r.meta.total };
    },
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
  });
}

// my requests a donor is on and I still have to close (done or cancel)
export function useAwaitingMe() {
  return useQuery({
    queryKey: ["requests", "mine", "count", "inprogress"],
    queryFn: async () => (await endpoints.myRequests({ status: "inprogress", page: 1, limit: 1 })).meta.total,
    staleTime: 30_000,
  });
}
