"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, Building2, CalendarDays, Clock, HeartHandshake, Loader2, Mail, MapPin, UserRound } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/shared/empty-state";
import ErrorState from "@/components/shared/error-state";
import Countdown from "@/components/shared/countdown";
import StatusBadge from "@/components/shared/status-badge";
import UrgencyBadge from "@/components/shared/urgency-badge";
import ShareRequest from "@/components/site/share-request";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, endpoints, errorMessage } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/format";
import { fieldLabel, readOnlyField } from "@/components/shared/field-look";
import { cn } from "@/lib/utils";
import type { DonationRequest } from "@/lib/types";

interface Viewer {
  id: string;
  name: string;
  email: string;
  status: string;
}

// a dl group may hold only dt and dd, so the icon sits inside the dt and is placed in the padding
function Row({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="relative min-w-0 bg-card p-5 pl-[4.375rem]">
      <dt className="eyebrow text-[0.75rem]">
        <span aria-hidden className="absolute top-5 left-5 mt-0.5 flex size-9 items-center justify-center rounded-lg border text-muted-foreground">
          {icon}
        </span>
        {label}
      </dt>
      <dd className="mt-1 leading-snug font-semibold break-words">{children}</dd>
    </div>
  );
}

const STEPS = [
  { status: "pending", label: "Pending" },
  { status: "inprogress", label: "In progress" },
  { status: "done", label: "Done" },
] as const;

// where the request is on the pending, in progress, done line
function StatusLine({ status }: { status: string }) {
  if (status === "canceled") return null;
  const at = STEPS.findIndex((s) => s.status === status);
  return (
    <ol aria-label="Request progress" className="grid grid-cols-[1fr_1.3fr_auto] border-t sm:grid-cols-3">
      {STEPS.map((step, i) => (
        <li key={step.status} aria-current={i === at ? "step" : undefined} className="relative pt-4">
          <span
            aria-hidden
            className={cn(
              "absolute -top-[7px] left-0 size-3.5 rounded-full border-2 bg-card",
              i <= at ? "border-primary" : "border-border",
              i === at && "bg-primary",
            )}
          />
          <span className={cn("eyebrow text-[0.75rem]", i === at && "text-foreground")}>{step.label}</span>
        </li>
      ))}
    </ol>
  );
}

export default function RequestDetails({ id, initial, viewer }: { id: string; initial?: DonationRequest; viewer: Viewer }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  // initial is the server's read of the same request; it is checked again in the browser right away
  const query = useQuery({ queryKey: ["requests", "one", id], queryFn: async () => (await endpoints.request(id)).data, initialData: initial });

  const donate = useMutation({
    mutationFn: () => endpoints.donate(id),
    onSuccess: (res) => {
      qc.setQueryData(["requests", "one", id], res.data);
      qc.invalidateQueries({ queryKey: ["requests"] });
      toast.success("Thank you. The requester can now see you are coming");
      setOpen(false);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  if (query.isPending) {
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-96 rounded-xl lg:col-span-2" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }
  if (query.isError) {
    if (query.error instanceof ApiError && (query.error.status === 404 || query.error.status === 400)) {
      return (
        <EmptyState
          title="This request doesn't exist"
          description="It may have been removed by the requester."
          action={
            <Button asChild variant="outline" size="sm">
              <Link href="/donation-requests">See other requests</Link>
            </Button>
          }
        />
      );
    }
    return <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />;
  }

  const r = query.data;
  const isOwner = r.requesterId === viewer.id;
  const canDonate = r.status === "pending" && !r.datePassed && !isOwner && viewer.status === "active";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link href="/donation-requests">
            <ArrowLeft /> All requests
          </Link>
        </Button>
        <ShareRequest request={r} />
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-3">
        <article className="overflow-hidden rounded-xl border bg-card lg:col-span-2">
          <header className="flex items-start justify-between gap-5 p-5 sm:p-7">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={r.status} />
                <UrgencyBadge urgency={r.urgency} />
              </div>
              <h1 className="heading-section mt-4">Blood needed for {r.recipientName}</h1>
            </div>
            <div
              aria-label={`Blood group ${r.bloodGroup}`}
              className="flex size-[4.5rem] shrink-0 items-center justify-center rounded-full bg-primary text-[1.625rem] font-bold tracking-tight text-primary-foreground"
            >
              {r.bloodGroup.replace("-", "−")}
            </div>
          </header>
          <dl className="grid gap-px border-y bg-border sm:grid-cols-2">
            <Row icon={<Building2 className="size-4" />} label="Hospital">
              {r.hospitalName}
            </Row>
            <Row icon={<MapPin className="size-4" />} label="Address">
              {r.fullAddress}
              <p className="mt-0.5 text-sm font-normal text-muted-foreground">
                {r.recipientUpazila}, {r.recipientDistrict}
              </p>
            </Row>
            <Row icon={<CalendarDays className="size-4" />} label="Donation date">
              <span className="tabular-nums">{formatDate(r.donationDate)}</span>
            </Row>
            <Row icon={<Clock className="size-4" />} label="Donation time">
              <span className="tabular-nums">{formatTime(r.donationTime)}</span>
              {(r.status === "pending" || r.status === "inprogress") && (
                <Countdown date={r.donationDate} time={r.donationTime} className="mt-0.5 flex font-normal text-muted-foreground" />
              )}
            </Row>
          </dl>
          <div className="space-y-8 p-5 sm:p-7">
            <div className="border-l-2 border-primary pl-5">
              <h2 className="eyebrow text-[0.75rem]">Message from the requester</h2>
              <p className="mt-2 max-w-prose leading-relaxed whitespace-pre-line">{r.requestMessage}</p>
            </div>
            <StatusLine status={r.status} />
          </div>
        </article>

        <aside className="space-y-5">
          <section aria-labelledby="donate-title" className="rounded-xl border bg-card p-5 sm:p-6">
            {r.status === "pending" ? (
              <>
                <h2 id="donate-title" className="text-[1.0625rem] leading-snug font-semibold tracking-tight">
                  Can you give?
                </h2>
                <p className="mt-1.5 text-[0.9375rem] leading-normal text-muted-foreground">
                  {r.datePassed
                    ? isOwner
                      ? "The donation date has passed, so this request is off the public list. Update the date to show it again."
                      : "The donation date for this request has passed."
                    : isOwner
                    ? "This is your own request. It stays here until a donor confirms."
                    : viewer.status !== "active"
                      ? "Your account is blocked, so you can't confirm a donation right now."
                      : "Can you reach the hospital on time? Confirm and the requester will see your name and email."}
                </p>
                {isOwner && r.datePassed ? (
                  <Button asChild variant="outline" className="mt-5 w-full" size="lg">
                    <Link href={`/dashboard/donation-requests/${r._id}/edit#donationDate`}>Update date</Link>
                  </Button>
                ) : (
                  <Button className="mt-5 w-full" size="lg" disabled={!canDonate} onClick={() => setOpen(true)}>
                    <HeartHandshake /> Donate
                  </Button>
                )}
              </>
            ) : (
              <>
                <h2 id="donate-title" className="text-[1.0625rem] leading-snug font-semibold tracking-tight">
                  A donor has already responded
                </h2>
                {r.donor && (
                  <p className="mt-1.5 text-[0.9375rem] leading-normal break-words text-muted-foreground">
                    {r.donor.name} ({r.donor.email})
                  </p>
                )}
              </>
            )}
          </section>
          <section aria-labelledby="requester-title" className="rounded-xl border bg-card">
            <h2 id="requester-title" className="px-5 pt-5 text-[1.0625rem] leading-snug font-semibold tracking-tight sm:px-6 sm:pt-6">
              Requested by
            </h2>
            <dl className="mt-2 px-5 pb-3 sm:px-6">
              <div className="flex items-center gap-3 border-b py-3">
                <UserRound className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <dt className="sr-only">Name</dt>
                <dd className="min-w-0 font-semibold break-words">{r.requesterName}</dd>
              </div>
              <div className="flex items-center gap-3 py-3">
                <Mail className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <dt className="sr-only">Email</dt>
                <dd className="min-w-0 break-all text-muted-foreground">{r.requesterEmail}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm your donation</DialogTitle>
            <DialogDescription>
              You are offering to give {r.bloodGroup} blood to {r.recipientName} at {r.hospitalName} on {formatDate(r.donationDate)}.
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              donate.mutate();
            }}
          >
            <div className="grid gap-0.5 border-b pb-2">
              <Label htmlFor="donorName" className={fieldLabel}>
                Donor name
              </Label>
              <Input id="donorName" value={viewer.name} readOnly className={cn(readOnlyField, "h-8")} />
            </div>
            <div className="grid gap-0.5">
              <Label htmlFor="donorEmail" className={fieldLabel}>
                Donor email
              </Label>
              <Input id="donorEmail" value={viewer.email} readOnly className={cn(readOnlyField, "h-8 truncate")} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={donate.isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={donate.isPending}>
                {donate.isPending && <Loader2 className="animate-spin" />} Confirm donation
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
