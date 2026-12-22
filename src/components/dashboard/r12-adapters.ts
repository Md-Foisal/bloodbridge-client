// Stand-ins for the helpers the logic branch brings. Same names and return shapes, so each
// import of this file can be pointed at the real module:
//   requestRowCard, userRowCard  -> "@/lib/row-cards"
//   peakStrip, lowestGroup       -> "@/lib/dashboard-insights"
//   useVolunteerOverview         -> "@/hooks/use-volunteer-overview"
// When all three have landed this file can go.
"use client";

import { useQuery } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { useRequestActions } from "@/hooks/use-request-actions";
import { endpoints } from "@/lib/api";
import { BLOOD_GROUPS, REQUEST_STATUSES, STATUS_LABEL, type RequestStatus } from "@/lib/constants";
import type { DashboardStats, DonationRequest, Me } from "@/lib/types";
import type { RowCard } from "./row-cards";

function shortDate(value?: string | null) {
  if (!value) return "";
  try {
    return format(parseISO(value), "d MMM");
  } catch {
    return value;
  }
}

// action keys: done, cancel, status:<status>, view, edit, delete
export function requestRowCard(row: DonationRequest, mode: "owner" | "admin" | "volunteer" = "owner"): RowCard {
  const actions: RowCard["actions"] = [];
  if (mode === "owner" && row.status === "inprogress") {
    actions.push({ key: "done", label: "Mark as done" }, { key: "cancel", label: "Cancel request" });
  }
  if (mode !== "owner") {
    for (const s of REQUEST_STATUSES) if (s !== row.status) actions.push({ key: `status:${s}`, label: `Set to ${STATUS_LABEL[s].toLowerCase()}` });
  }
  actions.push({ key: "view", label: "View details", href: `/donation-requests/${row._id}` });
  if (mode !== "volunteer") {
    actions.push({ key: "edit", label: "Edit", href: `/dashboard/donation-requests/${row._id}/edit` }, { key: "delete", label: "Delete", destructive: true });
  }
  return {
    title: row.recipientName,
    status: { label: STATUS_LABEL[row.status] ?? row.status, tone: row.status },
    bloodGroup: row.bloodGroup,
    meta: [shortDate(row.donationDate), row.recipientDistrict].filter(Boolean).join(" · "),
    actions,
  };
}

// action keys: block, unblock, make-volunteer, make-admin. nobody manages their own account
export function userRowCard(user: Me, self = false): RowCard {
  const actions: RowCard["actions"] = [];
  if (!self) {
    if (user.role === "donor") actions.push({ key: "make-volunteer", label: "Make volunteer" });
    if (user.role !== "admin") actions.push({ key: "make-admin", label: "Make admin" });
    actions.push(user.status === "active" ? { key: "block", label: "Block", destructive: true } : { key: "unblock", label: "Unblock" });
  }
  const joined = user.memberSince ?? user.createdAt;
  return {
    title: user.name,
    status: { label: user.status === "active" ? "Active" : "Blocked", tone: user.status },
    bloodGroup: user.bloodGroup,
    meta: [joined ? `Joined ${shortDate(joined)}` : "", user.district ?? ""].filter(Boolean).join(" · "),
    actions,
  };
}

// "Peak day: 18 Dec, 6 requests · 2.1 a day on average". empty when the last days had no request
export function peakStrip(stats: Pick<DashboardStats, "daily">): string {
  const days = stats.daily ?? [];
  const total = days.reduce((sum, d) => sum + d.count, 0);
  if (!total) return "";
  const peak = days.reduce((best, d) => (d.count > best.count ? d : best), days[0]);
  const avg = (total / days.length).toFixed(1);
  return `Peak day: ${shortDate(peak.date)}, ${peak.count} ${peak.count === 1 ? "request" : "requests"} · ${avg} a day on average`;
}

export function lowestGroup(bloodGroups: DashboardStats["bloodGroups"] | undefined): { group: string; count: number; text: string } | null {
  if (!bloodGroups) return null;
  const rows = BLOOD_GROUPS.map((g) => ({ group: g as string, count: bloodGroups.find((b) => b.bloodGroup === g)?.count ?? 0 }));
  const low = rows.reduce((best, r) => (r.count < best.count ? r : best), rows[0]);
  const name = low.group.replace("-", "−");
  return { ...low, text: low.count === 0 ? `No ${name} donors yet` : `${name} has the fewest donors, ${low.count}` };
}

const rank = { critical: 0, urgent: 1, normal: 2 } as const;

// until GET /stats/volunteer is wired: the pending list every volunteer can already read.
// "handled" needs the server, so it stays undefined here and its card is not drawn
export function useVolunteerOverview() {
  const { setStatus } = useRequestActions();
  const pending = useQuery({
    queryKey: ["requests", "all", "pending", "volunteer-queue"],
    queryFn: () => endpoints.allRequests({ status: "pending", page: 1, limit: 50 }),
    select: (res) => {
      const queue = res.data
        .slice()
        .sort((a, b) => rank[a.urgency ?? "normal"] - rank[b.urgency ?? "normal"] || `${a.donationDate}T${a.donationTime}`.localeCompare(`${b.donationDate}T${b.donationTime}`));
      // critical, urgent, or due by the end of tomorrow
      const limit = format(new Date(Date.now() + 86_400_000), "yyyy-MM-dd");
      return { queue, needsToday: queue.filter((r) => (r.urgency ?? "normal") !== "normal" || r.donationDate.slice(0, 10) <= limit).length };
    },
  });
  const { queue, needsToday } = pending.data ?? {};
  return {
    needsToday,
    handled: undefined as number | undefined,
    queue,
    setStatus: (id: string, status: Exclude<RequestStatus, "pending">) => setStatus.mutate({ id, status }),
    isError: pending.isError,
    refetch: pending.refetch,
  };
}
