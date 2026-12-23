"use client";

import { useQuery } from "@tanstack/react-query";
import { endpoints } from "@/lib/api";
import { REQUEST_STATUSES, type RequestStatus } from "@/lib/constants";

// totals for the dashboard headers, from meta.counts on one list call with limit 1.
// the keys sit under "requests" / "users", so every change that refreshes a list refreshes these too

function useRequestStatusCounts(scope: "mine" | "all") {
  const list = scope === "mine" ? endpoints.myRequests : endpoints.allRequests;
  return useQuery({
    queryKey: ["requests", scope, "counts"],
    queryFn: async () => (await list({ page: 1, limit: 1 })).meta.counts ?? null,
    staleTime: 30_000,
  });
}

export function useRequestCounts(scope: "mine" | "all") {
  const c = useRequestStatusCounts(scope).data;
  return c
    ? {
        total: REQUEST_STATUSES.reduce((n, s) => n + (c[s] ?? 0), 0),
        byStatus: Object.fromEntries(REQUEST_STATUSES.map((s) => [s, c[s] ?? 0])) as Record<RequestStatus, number>,
      }
    : undefined;
}

export function useUserCounts() {
  const { data: c } = useQuery({
    queryKey: ["users", "counts"],
    queryFn: async () => (await endpoints.users({ page: 1, limit: 1 })).meta.counts ?? null,
    staleTime: 30_000,
  });
  return c ? { total: c.active + c.blocked, blocked: c.blocked, volunteers: c.volunteer } : undefined;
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

// my requests a donor is on and I still have to close (done or cancel). shares the header's call
export function useAwaitingMe() {
  const q = useRequestStatusCounts("mine");
  return { isError: q.isError, data: q.data === undefined ? undefined : (q.data?.inprogress ?? 0) };
}
