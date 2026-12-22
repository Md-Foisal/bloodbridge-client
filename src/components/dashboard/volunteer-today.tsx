"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";
import { BloodBadge } from "@/components/shared/status-badge";
import UrgencyBadge from "@/components/shared/urgency-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useVolunteerOverview } from "@/hooks/use-dashboard";
import { useNow } from "@/hooks/use-now";
import type { DonationRequest } from "@/lib/types";

// the volunteer's own part of the overview: what needs someone today, the open queue, and what they have handled
export default function VolunteerToday() {
  const v = useVolunteerOverview();
  const now = useNow(60_000);
  const d = v.data;

  if (!d) {
    if (v.isError) return null;
    return (
      <div className="grid gap-5 lg:grid-cols-3" aria-busy="true" aria-label="Loading your requests">
        <Skeleton className="h-64 rounded-xl lg:col-span-2" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  const row = (r: DonationRequest, action: boolean) => (
    <li key={r._id} className="flex items-center gap-3 border-b py-3 last:border-b-0">
      <BloodBadge group={r.bloodGroup} variant="quiet" />
      <div className="min-w-0 flex-1">
        <Link href={`/donation-requests/${r._id}`} className="block truncate font-medium hover:underline">
          {r.recipientName} <span className="font-normal text-muted-foreground">· {r.recipientDistrict}</span>
        </Link>
        <p className="truncate text-sm text-muted-foreground" suppressHydrationWarning>
          {now === null ? r.donationDate : v.when(r.donationDate, r.donationTime, now)} · {r.hospitalName}
        </p>
      </div>
      {r.urgency && r.urgency !== "normal" && <UrgencyBadge urgency={r.urgency} />}
      {action && (
        <Button size="sm" variant="outline" disabled={v.busyId === r._id} onClick={() => v.setStatus(r._id, "inprogress")}>
          {v.busyId === r._id && <Loader2 className="animate-spin" />} Mark in progress
        </Button>
      )}
    </li>
  );

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <section aria-labelledby="needs-title" className="rounded-xl border bg-card p-5 sm:p-6 lg:col-span-2">
        <h2 id="needs-title" className="text-[1.0625rem] leading-snug font-semibold tracking-tight">
          Needs a volunteer today <span className="font-normal text-muted-foreground">· {d.needsToday.total}</span>
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Critical requests and those due today or tomorrow, the most pressing first.</p>
        {d.needsToday.requests.length ? (
          <ul className="mt-3">{d.needsToday.requests.map((r) => row(r, true))}</ul>
        ) : (
          <p className="mt-4 text-muted-foreground">Nothing pressing right now.</p>
        )}
      </section>

      <section aria-labelledby="handled-title" className="rounded-xl border bg-card p-5 sm:p-6">
        <h2 id="handled-title" className="text-[1.0625rem] leading-snug font-semibold tracking-tight">
          Requests you&apos;ve handled
        </h2>
        <dl className="mt-4 grid grid-cols-3 border-y text-center">
          {[
            ["In all", d.handled.total],
            ["Done", d.handled.done],
            ["This month", d.handled.thisMonth],
          ].map(([label, n], i) => (
            <div key={label} className={i ? "border-l py-3" : "py-3"}>
              <dt className="eyebrow text-[0.7rem]">{label}</dt>
              <dd className="mt-1 text-2xl leading-none font-semibold tabular-nums">{n}</dd>
            </div>
          ))}
        </dl>
        {d.handled.recent.length > 0 && <ul className="mt-2">{d.handled.recent.slice(0, 3).map((r) => row(r, false))}</ul>}
      </section>

      <section aria-labelledby="queue-title" className="rounded-xl border bg-card p-5 sm:p-6 lg:col-span-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="queue-title" className="text-[1.0625rem] leading-snug font-semibold tracking-tight">
            Open queue <span className="font-normal text-muted-foreground">· {d.queue.total}</span>
          </h2>
          <Link href="/dashboard/all-blood-donation-request" className="text-sm font-medium underline underline-offset-4">
            See all requests
          </Link>
        </div>
        {d.queue.requests.length ? (
          <ul className="mt-3">{d.queue.requests.map((r) => row(r, true))}</ul>
        ) : (
          <p className="mt-4 text-muted-foreground">The queue is empty.</p>
        )}
      </section>
    </div>
  );
}
