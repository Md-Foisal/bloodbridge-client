"use client";

import { Droplets, HandCoins, Users } from "lucide-react";
import ErrorState from "@/components/shared/error-state";
import { useDashboardStats, useVolunteerOverview } from "@/hooks/use-dashboard";
import { useNow } from "@/hooks/use-now";
import { errorMessage } from "@/lib/api";
import { formatTaka } from "@/lib/format";
import type { DashboardStats } from "@/lib/types";
import RegionCoverage from "./region-coverage";
import RequestCharts from "./request-charts";
import ShareStory from "./share-story";
import StatCard from "./stat-card";
import { useDashboardUser } from "./user-context";
import VolunteerOverview from "./volunteer-overview";
import Welcome from "./welcome";

// the three totals, the charts and the map. stats is undefined while it loads:
// every card, title and label is drawn at once and only the numbers and charts wait
type Hook = ReturnType<typeof useDashboardStats>;

export function StaffNumbers({ stats, peak, lowest, openByGroup }: { stats?: DashboardStats; peak?: Hook["peak"]; lowest?: Hook["lowest"]; openByGroup?: Record<string, number> }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard title="Total donors" value={stats?.totalDonors.toLocaleString()} icon={<Users className="size-5" />} hint="People who can be asked to give" />
        <StatCard title="Total funding" value={stats && formatTaka(stats.totalFunding)} icon={<HandCoins className="size-5" />} hint="Given by users to keep this running" />
        <StatCard title="Blood donation requests" value={stats?.totalRequests.toLocaleString()} icon={<Droplets className="size-5" />} hint="Every request posted so far" />
      </div>
      <RequestCharts stats={stats} peak={peak} />
      <RegionCoverage bloodGroups={stats?.bloodGroups} lowest={lowest} openByGroup={openByGroup} />
    </div>
  );
}

function VolunteerPart() {
  // the last overview seen in this browser shows at once, the queue drops a row the moment its status is set
  const v = useVolunteerOverview();
  const now = useNow(60_000);
  return (
    <div className="mb-5">
      <VolunteerOverview
        data={v.data}
        setStatus={v.setStatus}
        busyId={v.busyId}
        when={now === null ? undefined : (r) => v.when(r.donationDate, r.donationTime, now)}
        error={v.isError}
        onRetry={() => v.refetch()}
      />
    </div>
  );
}

// admin and volunteer see the same numbers (doc 4.2 / 4.3), the volunteer gets the queue above them
export default function StaffHome() {
  const user = useDashboardUser();
  const volunteer = user.role === "volunteer";
  // the last numbers seen in this browser show at once, fresh ones replace them
  const stats = useDashboardStats();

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
      {stats.isError && !stats.data ? (
        <ErrorState message={errorMessage(stats.error)} onRetry={() => stats.refetch()} />
      ) : (
        <StaffNumbers stats={stats.data} peak={stats.peak} lowest={stats.lowest} />
      )}
      <ShareStory />
    </>
  );
}
