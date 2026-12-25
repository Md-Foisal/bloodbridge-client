"use client";

import Link from "next/link";
import { ArrowRight, Check, Loader2, MoreHorizontal, X } from "lucide-react";
import UrgencyBadge from "@/components/shared/urgency-badge";
import StatusBadge, { BloodBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import type { RequestStatus } from "@/lib/constants";
import { formatDate, formatTime } from "@/lib/format";
import type { DonationRequest, VolunteerOverview as Overview } from "@/lib/types";
import { cn } from "@/lib/utils";
import { NumberSkeleton } from "./skeletons";

export interface VolunteerOverviewProps {
  // GET /stats/volunteer, undefined while the first one loads
  data?: Overview;
  setStatus: (id: string, status: RequestStatus) => void;
  // the request being moved right now
  busyId?: string;
  // "Today, 18:30" for a request's date and time. without it the plain date shows
  when?: (r: DonationRequest) => string;
  error?: boolean;
  onRetry?: () => void;
}

const title = "text-[1.0625rem] leading-snug font-semibold tracking-tight";
const allHref = "/dashboard/all-blood-donation-request";
const big = "mt-4 text-[2.125rem] leading-none font-semibold tracking-tight tabular-nums";

function Facts({ rows }: { rows: [string, number][] }) {
  return (
    <dl className="mt-auto pt-5 text-[0.9375rem]">
      {rows.map(([name, n]) => (
        <div key={name} className="flex justify-between gap-3 border-t py-2 last:pb-0">
          <dt className="text-muted-foreground">{name}</dt>
          <dd className="font-semibold tabular-nums">{n}</dd>
        </div>
      ))}
    </dl>
  );
}

// the volunteer's own part of the overview: what needs someone today, what they have handled,
// and one queue to work through (today's first, then every other open request)
export default function VolunteerOverview({ data, setStatus, busyId, when, error, onRetry }: VolunteerOverviewProps) {
  const pressing = data?.needsToday.requests ?? [];
  const pressingIds = new Set(pressing.map((r) => r._id));
  // one list, no request twice
  const rows = data ? [...pressing, ...data.queue.requests.filter((r) => !pressingIds.has(r._id))] : undefined;
  const critical = pressing.filter((r) => r.urgency === "critical").length;
  const needs = data?.needsToday.total;
  const total = data ? Math.max(data.queue.total, data.needsToday.total) : undefined;

  return (
    // grid-cols-1 keeps one column to the screen width on phones: a one-line "Latest" row must not widen it
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:auto-rows-fr xl:grid-cols-1">
        <section aria-labelledby="needs-title" className={cn("flex flex-col rounded-xl border bg-card p-5 sm:p-6", needs ? "border-primary/45" : undefined)}>
          <h2 id="needs-title" className="eyebrow text-[0.75rem]">
            Needs a volunteer today
          </h2>
          <p className={big}>{needs ?? <NumberSkeleton className="block w-16" />}</p>
          <p className="mt-2.5 text-sm leading-snug text-muted-foreground">
            {needs === 0 ? "Nothing pressing right now." : "Critical requests and those due today or tomorrow."}
          </p>
          {data && needs !== 0 && (
            <Facts
              rows={[
                ["Critical", critical],
                ["Open in the queue", data.queue.total],
              ]}
            />
          )}
        </section>

        <section aria-labelledby="handled-title" className="flex flex-col rounded-xl border bg-card p-5 sm:p-6">
          <h2 id="handled-title" className="eyebrow text-[0.75rem]">
            Requests I&apos;ve handled
          </h2>
          <p className={big}>{data ? data.handled.total : <NumberSkeleton className="block w-16" />}</p>
          <p className="mt-2.5 text-sm leading-snug text-muted-foreground">
            {data && data.handled.total === 0 ? "Your first status update will count here." : "Requests you moved to in progress, done or canceled."}
          </p>
          {data && data.handled.total > 0 && (
            <Facts
              rows={[
                ["Done", data.handled.done],
                ["This month", data.handled.thisMonth],
              ]}
            />
          )}
          {data && data.handled.recent.length > 0 && (
            <p className="mt-3 truncate border-t pt-3 text-sm text-muted-foreground">
              Latest:{" "}
              {data.handled.recent.slice(0, 3).map((r, i) => (
                <span key={r._id}>
                  {i > 0 && ", "}
                  <Link href={`/donation-requests/${r._id}`} className="font-medium text-foreground underline-offset-4 hover:underline">
                    {r.recipientName}
                  </Link>
                </span>
              ))}
            </p>
          )}
        </section>
      </div>

      <section aria-labelledby="queue-title" className="flex flex-col overflow-hidden rounded-xl border bg-card xl:col-span-2">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 p-5 pb-4 sm:px-6">
          <div>
            <h2 id="queue-title" className={title}>
              Pending queue
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {total === 0 ? "No request is waiting" : <>{total ?? <NumberSkeleton />} open, today&apos;s first</>}
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href={allHref}>
              See all requests <ArrowRight />
            </Link>
          </Button>
        </div>

        {!rows ? (
          error ? (
            <p className="border-t p-5 text-muted-foreground sm:px-6">
              The queue couldn&apos;t be loaded.{" "}
              <button type="button" onClick={onRetry} className="font-medium text-foreground underline underline-offset-4">
                Try again
              </button>
            </p>
          ) : (
            <ul aria-busy="true" aria-label="Loading the queue">
              {Array.from({ length: 5 }).map((_, i) => (
                <li key={i} className="flex items-center gap-3 border-t px-5 py-3.5 sm:px-6">
                  <Skeleton className="h-7 w-11 shrink-0 rounded-full" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className={cn("h-4 max-w-full", i % 2 ? "w-32" : "w-44")} />
                    <Skeleton className="h-3 w-56 max-w-full" />
                  </div>
                  <Skeleton className="h-8 w-32 shrink-0 rounded-full max-sm:hidden" />
                </li>
              ))}
            </ul>
          )
        ) : rows.length === 0 ? (
          <p className="border-t p-5 text-muted-foreground sm:px-6">Every request has a donor or is closed. New ones show up here first.</p>
        ) : (
          <ul>
            {rows.map((r) => {
              const busy = busyId === r._id;
              // the next step: a pending request starts, one in progress finishes
              const next = r.status === "pending" ? ("inprogress" as const) : ("done" as const);
              return (
                <li key={r._id} className="flex flex-wrap items-center gap-x-3 gap-y-2.5 border-t px-5 py-3.5 sm:flex-nowrap sm:px-6">
                  <BloodBadge group={r.bloodGroup} variant="quiet" className="shrink-0" />
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="flex items-center gap-2">
                      <Link href={`/donation-requests/${r._id}`} className="truncate leading-snug font-semibold underline-offset-4 hover:underline">
                        {r.recipientName}
                      </Link>
                      <UrgencyBadge urgency={r.urgency} hideNormal className="h-5 px-2 text-[0.6875rem]" />
                      {r.status !== "pending" && <StatusBadge status={r.status} className="h-5 px-2 text-[0.6875rem]" />}
                    </p>
                    <p className="truncate text-sm text-muted-foreground tabular-nums" suppressHydrationWarning>
                      {when?.(r) ?? `${formatDate(r.donationDate)}, ${formatTime(r.donationTime)}`} · {[r.hospitalName, r.recipientDistrict].filter(Boolean).join(", ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 max-sm:ml-auto">
                    <Button variant="outline" size="sm" disabled={busy} onClick={() => setStatus(r._id, next)}>
                      {busy && <Loader2 className="animate-spin" />}
                      {next === "inprogress" ? "Mark in progress" : "Mark done"}
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm" disabled={busy} aria-label={`More for ${r.recipientName}`} className="text-muted-foreground hover:text-foreground">
                          <MoreHorizontal />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        {next !== "done" && (
                          <DropdownMenuItem className="py-2" onSelect={() => setStatus(r._id, "done")}>
                            <Check /> Mark done
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem className="py-2" onSelect={() => setStatus(r._id, "canceled")}>
                          <X /> Cancel request
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {data && rows && data.queue.total > rows.length && (
          <p className="mt-auto border-t px-5 py-3 text-sm text-muted-foreground tabular-nums sm:px-6">
            Showing {rows.length} of {data.queue.total}.{" "}
            <Link href={allHref} className="font-medium text-foreground underline underline-offset-4">
              Open the full list
            </Link>
          </p>
        )}
      </section>
    </div>
  );
}
