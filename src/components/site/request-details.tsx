"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, ArrowUpRight, Building2, CalendarDays, Clock, HeartHandshake, Loader2, Mail, MapPin, Phone, TriangleAlert } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import EmptyState from "@/components/shared/empty-state";
import ErrorState from "@/components/shared/error-state";
import Countdown from "@/components/shared/countdown";
import StatusBadge from "@/components/shared/status-badge";
import UrgencyBadge from "@/components/shared/urgency-badge";
import { DonorList, ThankYouButton, UnitsLine, WithdrawButton } from "@/components/site/request-donors";
import { ReportRequest } from "./report-request";
import { RequestProgress } from "./request-progress";
import ShareRequest from "@/components/site/share-request";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, endpoints, errorMessage } from "@/lib/api";
import { formatDate, formatTime, initials } from "@/lib/format";
import { hasRoom, isDonorOf, mapsUrl, moreNeeded, statusHeading, withdrawLabel } from "@/lib/request-donors";
import { fieldLabel, readOnlyField } from "@/components/shared/field-look";
import { cn } from "@/lib/utils";
import type { DonationRequest } from "@/lib/types";

interface Viewer {
  id: string;
  name: string;
  email: string;
  status: string;
  role?: string;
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
      toast.success("Thank you. The requester can now see you're coming");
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
  const amDonor = isDonorOf(r, viewer.id);
  // pending, or in progress with bags still to fill; the first donor still makes it in progress
  const room = hasRoom(r);
  const canDonate = room && !isOwner && !amDonor && viewer.status === "active";
  const showDonate = r.status === "pending" || (room && !isOwner && !amDonor);
  const active = r.status === "pending" || r.status === "inprogress";
  // admins and volunteers see who has confirmed on a request that still needs donors
  const isStaff = viewer.role === "admin" || viewer.role === "volunteer";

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
      {r.deleted && (
        <p role="note" className="rounded-xl border bg-muted/50 px-5 py-3.5 text-[0.9375rem] leading-snug">
          This request was removed from the lists. You can still see it because you were one of its donors.
        </p>
      )}
      <RequestProgress r={r} />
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
              <a
                href={mapsUrl(r)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-0.5 flex w-fit items-center gap-1 text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Open in Maps <ArrowUpRight className="size-3.5" aria-hidden />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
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
            {!isOwner && !r.deleted && (
              <div className="border-t pt-5">
                <ReportRequest id={r._id} />
              </div>
            )}
          </div>
        </article>

        <aside className="space-y-5">
          <section aria-labelledby="donate-title" className="rounded-xl border bg-card p-5 sm:p-6">
            {amDonor && active ? (
              <>
                <h2 id="donate-title" className="text-[1.0625rem] leading-snug font-semibold tracking-tight">
                  You&apos;re giving blood
                </h2>
                <p className="mt-1.5 text-[0.9375rem] leading-normal text-muted-foreground">
                  {r.requesterName} can see your name and email. Please be at {r.hospitalName} on {formatDate(r.donationDate)} at{" "}
                  {formatTime(r.donationTime)}.
                </p>
                <UnitsLine r={r} className="mt-4" />
                <WithdrawButton r={r} />
              </>
            ) : showDonate ? (
              <>
                <h2 id="donate-title" className="text-[1.0625rem] leading-snug font-semibold tracking-tight">
                  {r.status === "inprogress" ? moreNeeded(r) : "Can you give?"}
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
                <UnitsLine r={r} className="mt-4" />
                {isStaff && <DonorList r={r} className="mt-3 text-[0.9375rem]" />}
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
                  {statusHeading(r)}
                </h2>
                <UnitsLine r={r} className="mt-3" />
                <DonorList r={r} className="mt-3 text-[0.9375rem]" />
                {r.status === "done" && r.confirmedByRequester && (
                  <div className="mt-4 border-t pt-4">
                    <p className="eyebrow text-[0.75rem]">Confirmed by the requester</p>
                    {r.thankYouNote && <blockquote className="mt-2 border-l-2 pl-3 text-[0.9375rem] leading-relaxed">{r.thankYouNote}</blockquote>}
                  </div>
                )}
                {isOwner && r.status === "done" && !(r.confirmedByRequester && r.thankYouNote) && <ThankYouButton r={r} />}
                {isOwner && active && Boolean(r.withdrawals?.length) && (
                  <div className="mt-4 border-t pt-4">
                    <p className="eyebrow text-[0.75rem]">Stepped back</p>
                    <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                      {r.withdrawals!.map((w) => (
                        <li key={w.donorId + w.at}>
                          {w.name} · {withdrawLabel(w.reason)}
                        </li>
                      ))}
                    </ul>
                  </div>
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
                <Avatar className="size-9 shrink-0">
                  <AvatarImage src={r.requesterImage ?? undefined} alt="" className="object-cover" />
                  <AvatarFallback className="text-xs">{initials(r.requesterName)}</AvatarFallback>
                </Avatar>
                <dt className="sr-only">Name</dt>
                <dd className="min-w-0 font-semibold break-words">{r.requesterName}</dd>
              </div>
              <div className={cn("flex items-center gap-3 py-3", r.requesterPhone && "border-b")}>
                <Mail className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <dt className="sr-only">Email</dt>
                <dd className="min-w-0 break-all text-muted-foreground">{r.requesterEmail}</dd>
              </div>
              {/* only the request's own donors get the phone */}
              {r.requesterPhone && (
                <div className="flex items-center gap-3 py-3">
                  <Phone className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                  <dt className="sr-only">Phone</dt>
                  <dd className="min-w-0">
                    <a href={`tel:${r.requesterPhone.replace(/\s/g, "")}`} className="font-semibold underline-offset-4 hover:underline">
                      {r.requesterPhone}
                    </a>
                  </dd>
                </div>
              )}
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
            {Boolean(r.warnings?.length) && (
              <div role="note" className="flex gap-3 rounded-lg border border-warn/35 bg-warn/8 p-3.5 text-[0.9375rem] leading-snug">
                <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
                <div className="space-y-1.5">
                  {r.warnings!.map((w) => (
                    <p key={w.code}>{w.message}</p>
                  ))}
                  <p className="text-sm text-muted-foreground">You can still confirm. The blood bank checks every donor before giving.</p>
                </div>
              </div>
            )}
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
