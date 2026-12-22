"use client";

import { useQuery } from "@tanstack/react-query";
import { Droplets, HandCoins, Users } from "lucide-react";
import ErrorState from "@/components/shared/error-state";
import { endpoints, errorMessage } from "@/lib/api";
import { formatTaka } from "@/lib/format";
import type { DashboardStats } from "@/lib/types";
import { useVolunteerOverview } from "./r12-adapters";
import RegionCoverage from "./region-coverage";
import RequestCharts from "./request-charts";
import StatCard from "./stat-card";
import { useDashboardUser } from "./user-context";
import VolunteerOverview from "./volunteer-overview";
import Welcome from "./welcome";

// the three totals, the charts and the map. stats is undefined while it loads:
// every card, title and label is drawn at once and only the numbers and charts wait
export function StaffNumbers({ stats, openByGroup }: { stats?: DashboardStats; openByGroup?: Record<string, number> }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard title="Total donors" value={stats?.totalDonors.toLocaleString()} icon={<Users className="size-5" />} hint="People who can be asked to give" />
        <StatCard title="Total funding" value={stats && formatTaka(stats.totalFunding)} icon={<HandCoins className="size-5" />} hint="Given by users to keep this running" />
        <StatCard title="Blood donation requests" value={stats?.totalRequests.toLocaleString()} icon={<Droplets className="size-5" />} hint="Every request posted so far" />
      </div>
      <RequestCharts stats={stats} />
      <RegionCoverage bloodGroups={stats?.bloodGroups} openByGroup={openByGroup} />
    </div>
  );
}

function VolunteerPart() {
  const v = useVolunteerOverview();
  return (
    <div className="mb-5">
      <VolunteerOverview needsToday={v.needsToday} handled={v.handled} queue={v.queue} setStatus={v.setStatus} error={v.isError} onRetry={() => v.refetch()} />
    </div>
  );
}

// admin and volunteer see the same numbers (doc 4.2 / 4.3), the volunteer gets the queue above them
export default function StaffHome() {
  const user = useDashboardUser();
  const volunteer = user.role === "volunteer";
  const stats = useQuery({
    queryKey: ["stats", "dashboard"],
    queryFn: async () => {
      const res = await endpoints.dashboardStats();
      return ("data" in res ? res.data : res) as DashboardStats;
    },
  });

  return (
    <>
      <Welcome
        note={
          volunteer
            ? "The requests still waiting for a donor come first, then the numbers across the platform."
            : "A quick look at donors, funding and blood requests across the platform."
        }
      />
      {volunteer && <VolunteerPart />}
      {stats.isError ? <ErrorState message={errorMessage(stats.error)} onRetry={() => stats.refetch()} /> : <StaffNumbers stats={stats.data} />}
    </>
  );
}
