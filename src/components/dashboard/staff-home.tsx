"use client";

import { useQuery } from "@tanstack/react-query";
import { Droplets, HandCoins, Users } from "lucide-react";
import ErrorState from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { endpoints, errorMessage } from "@/lib/api";
import { formatTaka } from "@/lib/format";
import type { DashboardStats } from "@/lib/types";
import RequestCharts from "./request-charts";
import StatCard from "./stat-card";
import Welcome from "./welcome";

// same page for admin and volunteer (doc 4.2 / 4.3)
export default function StaffHome() {
  const stats = useQuery({
    queryKey: ["stats", "dashboard"],
    queryFn: async () => {
      const res = await endpoints.dashboardStats();
      return ("data" in res ? res.data : res) as DashboardStats;
    },
  });

  return (
    <>
      <Welcome note="A quick look at donors, funding and blood requests across the platform." />
      {stats.isPending ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <Skeleton className="h-96" />
        </div>
      ) : stats.isError ? (
        <ErrorState message={errorMessage(stats.error)} onRetry={() => stats.refetch()} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard index={0} title="Total donors" value={stats.data.totalDonors.toLocaleString()} icon={<Users className="size-5" />} />
            <StatCard index={1} title="Total funding" value={formatTaka(stats.data.totalFunding)} icon={<HandCoins className="size-5" />} />
            <StatCard
              index={2}
              title="Blood donation requests"
              value={stats.data.totalRequests.toLocaleString()}
              icon={<Droplets className="size-5" />}
            />
          </div>
          <RequestCharts stats={stats.data} />
        </div>
      )}
    </>
  );
}
