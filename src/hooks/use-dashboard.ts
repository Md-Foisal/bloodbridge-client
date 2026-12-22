"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useDashboardUser } from "@/components/dashboard/user-context";
import { endpoints, errorMessage } from "@/lib/api";
import type { RequestStatus } from "@/lib/constants";
import * as insights from "@/lib/dashboard-insights";
import { saveSnapshot, snapshotKey, useSnapshot } from "@/lib/snapshot";
import type { DashboardStats, DonationRequest, VolunteerOverview } from "@/lib/types";

// the admin and volunteer overview numbers. the last ones seen in this browser show at once
// (isPlaceholderData is true then) while fresh ones load behind them
export function useDashboardStats() {
  const user = useDashboardUser();
  const key = snapshotKey(user.id, "stats");
  const cached = useSnapshot<DashboardStats>(key);
  const query = useQuery({
    queryKey: ["stats", "dashboard"],
    queryFn: async () => {
      const res = await endpoints.dashboardStats();
      const data = ("data" in res ? res.data : res) as DashboardStats;
      saveSnapshot(key, data);
      return data;
    },
    placeholderData: cached,
  });
  const s = query.data;
  return {
    ...query,
    // "Peak day: 18 Dec, 4 requests · 2.3 a day on average"
    peak: s ? insights.peakStrip(s) : null,
    // { label "A−", count, warn, text "Lowest group: A−, 1 donor" }
    lowest: s ? insights.lowestGroup(s.bloodGroups) : null,
  };
}

const VOLUNTEER_KEY = ["stats", "volunteer"] as const;

// a volunteer's own overview: what needs a volunteer today, what they have handled, and the open queue.
// setStatus(id, status) moves a request and takes it out of the open lists at once
export function useVolunteerOverview() {
  const user = useDashboardUser();
  const qc = useQueryClient();
  const key = snapshotKey(user.id, "volunteer");
  const cached = useSnapshot<VolunteerOverview>(key);
  const query = useQuery({
    queryKey: VOLUNTEER_KEY,
    queryFn: async () => {
      const data = (await endpoints.volunteerStats()).data;
      saveSnapshot(key, data);
      return data;
    },
    placeholderData: cached,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
  });

  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: RequestStatus }) => endpoints.setRequestStatus(id, status),
    onMutate: async ({ id }) => {
      await qc.cancelQueries({ queryKey: VOLUNTEER_KEY });
      const before = qc.getQueryData<VolunteerOverview>(VOLUNTEER_KEY);
      if (before) {
        const drop = (list: { total: number; requests: DonationRequest[] }) => {
          const has = list.requests.some((r) => r._id === id);
          return { total: has ? Math.max(0, list.total - 1) : list.total, requests: list.requests.filter((r) => r._id !== id) };
        };
        qc.setQueryData<VolunteerOverview>(VOLUNTEER_KEY, { ...before, needsToday: drop(before.needsToday), queue: drop(before.queue) });
      }
      return { before };
    },
    onError: (err, _v, ctx) => {
      if (ctx?.before) qc.setQueryData(VOLUNTEER_KEY, ctx.before);
      toast.error(errorMessage(err));
    },
    onSuccess: (_d, { status }) => toast.success(status === "inprogress" ? "Marked in progress" : status === "done" ? "Marked done" : "Request canceled"),
    onSettled: () => {
      qc.invalidateQueries({ queryKey: VOLUNTEER_KEY });
      qc.invalidateQueries({ queryKey: ["requests"] });
      qc.invalidateQueries({ queryKey: ["stats", "dashboard"] });
    },
  });

  return {
    ...query,
    setStatus: (id: string, status: RequestStatus) => setStatus.mutate({ id, status }),
    // the request being moved right now, to disable its buttons
    busyId: setStatus.isPending ? setStatus.variables?.id : undefined,
    when: insights.whenLabel,
  };
}
