"use client";

import Link from "next/link";
import { ArrowRight, Check, ChevronDown, PhoneCall, X } from "lucide-react";
import UrgencyBadge from "@/components/shared/urgency-badge";
import { BloodBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatTime } from "@/lib/format";
import type { DonationRequest } from "@/lib/types";
import { cn } from "@/lib/utils";
import { NumberSkeleton } from "./skeletons";

type NextStatus = "inprogress" | "done" | "canceled";

export interface VolunteerOverviewProps {
  // pending requests that are critical, urgent or due soon. undefined while it loads
  needsToday?: number;
  // requests this volunteer moved on. the card is not drawn when the number is missing
  handled?: number | null;
  // pending requests, the most pressing first. undefined while it loads
  queue?: DonationRequest[];
  setStatus: (id: string, status: NextStatus) => void;
  // rows shown before "See all"
  limit?: number;
  error?: boolean;
  onRetry?: () => void;
}

const title = "text-[1.0625rem] leading-snug font-semibold tracking-tight";
const allHref = "/dashboard/all-blood-donation-request";

function Tile({ label, value, hint, className, children }: { label: string; value: React.ReactNode; hint: string; className?: string; children?: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col rounded-xl border bg-card p-5 sm:p-6", className)}>
      <h2 className="eyebrow text-[0.75rem]">{label}</h2>
      <p className="mt-4 text-[2.125rem] leading-none font-semibold tracking-tight tabular-nums">{value}</p>
      <p className="mt-2.5 text-sm leading-snug text-muted-foreground">{hint}</p>
      {children}
    </div>
  );
}

// the volunteer's own part of the overview: what needs someone now, what they did, and the queue to work through
export default function VolunteerOverview({ needsToday, handled, queue, setStatus, limit = 5, error, onRetry }: VolunteerOverviewProps) {
  const rows = queue?.slice(0, limit);
  const critical = queue?.filter((r) => r.urgency === "critical").length ?? 0;
  const urgent = queue?.filter((r) => r.urgency === "urgent").length ?? 0;
  const showHandled = typeof handled === "number";

  return (
    <div className="grid gap-5 xl:grid-cols-3">
      <div className={cn("grid gap-5 xl:auto-rows-fr xl:grid-cols-1", showHandled && "sm:grid-cols-2")}>
        <Tile
          label="Needs a volunteer today"
          value={needsToday ?? <NumberSkeleton className="block w-16" />}
          hint={
            needsToday === undefined
              ? "Pending requests that are critical, urgent or due by tomorrow"
              : needsToday === 0
                ? "Nothing pressing right now"
                : critical > 0
                  ? `${critical} critical. Call the requester and find a donor`
                  : "Pending and urgent or due by tomorrow"
          }
          className={needsToday ? "border-primary/45" : undefined}
        >
          {/* alone in its column the card is as tall as the queue, so it also says what the queue is made of */}
          {!showHandled && queue && queue.length > 0 && (
            <dl className="mt-auto hidden border-t pt-1 text-[0.9375rem] xl:block">
              {[
                ["Critical", critical],
                ["Urgent", urgent],
                ["All pending", queue.length],
              ].map(([name, n]) => (
                <div key={name} className="flex justify-between gap-3 border-b py-2 last:border-b-0 last:pb-0">
                  <dt className="text-muted-foreground">{name}</dt>
                  <dd className="font-semibold tabular-nums">{n}</dd>
                </div>
              ))}
            </dl>
          )}
        </Tile>
        {showHandled && (
          <Tile label="Requests I've handled" value={handled} hint={handled === 0 ? "Your first status update will count here" : "Requests whose status you updated"} />
        )}
      </div>

      <section aria-labelledby="queue-title" className="flex flex-col overflow-hidden rounded-xl border bg-card xl:col-span-2">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 p-5 pb-4 sm:px-6">
          <div>
            <h2 id="queue-title" className={title}>
              Pending queue
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {queue ? (
                queue.length === 0 ? "No request is waiting" : `${queue.length} waiting for a donor, the most pressing first`
              ) : (
                <>
                  <NumberSkeleton /> waiting for a donor, the most pressing first
                </>
              )}
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href={allHref}>
              See all requests <ArrowRight />
            </Link>
          </Button>
        </div>

        {error && !queue ? (
          <p className="border-t p-5 text-muted-foreground sm:px-6">
            The queue could not be loaded.{" "}
            <button type="button" onClick={onRetry} className="font-medium text-foreground underline underline-offset-4">
              Try again
            </button>
          </p>
        ) : !rows ? (
          <ul aria-busy="true" aria-label="Loading the queue">
            {Array.from({ length: 4 }).map((_, i) => (
              <li key={i} className="flex items-center gap-3 border-t px-5 py-3.5 sm:px-6">
                <Skeleton className="h-7 w-11 shrink-0 rounded-full" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className={cn("h-4 max-w-full", i % 2 ? "w-32" : "w-44")} />
                  <Skeleton className="h-3 w-56 max-w-full" />
                </div>
                <Skeleton className="h-8 w-24 shrink-0 rounded-full" />
              </li>
            ))}
          </ul>
        ) : rows.length === 0 ? (
          <p className="border-t p-5 text-muted-foreground sm:px-6">Every request has a donor or is closed. New ones show up here first.</p>
        ) : (
          <ul>
            {rows.map((r) => (
              <li key={r._id} className="flex flex-wrap items-center gap-x-3 gap-y-2.5 border-t px-5 py-3.5 sm:flex-nowrap sm:px-6">
                <BloodBadge group={r.bloodGroup} variant="quiet" className="shrink-0" />
                <div className="min-w-0 flex-1 basis-40">
                  <p className="flex items-center gap-2">
                    <Link href={`/donation-requests/${r._id}`} className="truncate leading-snug font-semibold underline-offset-4 hover:underline">
                      {r.recipientName}
                    </Link>
                    <UrgencyBadge urgency={r.urgency} hideNormal className="h-5 px-2 text-[0.6875rem]" />
                  </p>
                  <p className="truncate text-sm text-muted-foreground tabular-nums">
                    {formatDate(r.donationDate)}, {formatTime(r.donationTime)} · {r.recipientDistrict}
                  </p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" aria-label={`Update status for ${r.recipientName}`} className="max-sm:ml-auto">
                      Update <ChevronDown />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52">
                    <DropdownMenuLabel>Pending now. Set to</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="py-2" onSelect={() => setStatus(r._id, "inprogress")}>
                      <PhoneCall /> In progress
                    </DropdownMenuItem>
                    <DropdownMenuItem className="py-2" onSelect={() => setStatus(r._id, "done")}>
                      <Check /> Done
                    </DropdownMenuItem>
                    <DropdownMenuItem className="py-2" onSelect={() => setStatus(r._id, "canceled")}>
                      <X /> Canceled
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            ))}
          </ul>
        )}
        {queue && queue.length > limit && (
          <p className="mt-auto border-t px-5 py-3 text-sm text-muted-foreground tabular-nums sm:px-6">
            Showing {limit} of {queue.length}.{" "}
            <Link href={allHref} className="font-medium text-foreground underline underline-offset-4">
              Open the full list
            </Link>
          </p>
        )}
      </section>
    </div>
  );
}
