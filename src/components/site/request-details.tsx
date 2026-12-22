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
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, endpoints, errorMessage } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

interface Viewer {
  id: string;
  name: string;
  email: string;
  status: string;
}

function Row({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3.5">
      <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full border text-muted-foreground">{icon}</div>
      <div className="min-w-0">
        <dt className="eyebrow">{label}</dt>
        <dd className="mt-0.5 font-medium break-words">{children}</dd>
      </div>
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
          <span className={cn("eyebrow", i === at && "text-foreground")}>{step.label}</span>
        </li>
      ))}
    </ol>
  );
}

export default function RequestDetails({ id, viewer }: { id: string; viewer: Viewer }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const query = useQuery({ queryKey: ["requests", "one", id], queryFn: async () => (await endpoints.request(id)).data });

  const donate = useMutation({
    mutationFn: () => endpoints.donate(id),
    onSuccess: (res) => {
      qc.setQueryData(["requests", "one", id], res.data);
      qc.invalidateQueries({ queryKey: ["requests"] });
      toast.success("Thank you. The requester can now see you are coming.");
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
  const canDonate = r.status === "pending" && !isOwner && viewer.status === "active";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link href="/donation-requests">
            <ArrowLeft /> All requests
          </Link>
        </Button>
        <ShareRequest request={r} />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={r.status} />
                <UrgencyBadge urgency={r.urgency} />
              </div>
              <h1 className="heading-section">Blood needed for {r.recipientName}</h1>
            </div>
            <div
              aria-label={`Blood group ${r.bloodGroup}`}
              className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary text-2xl font-bold tracking-tight text-primary-foreground"
            >
              {r.bloodGroup.replace("-", "−")}
            </div>
          </CardHeader>
          <CardContent className="space-y-8">
            <dl className="grid gap-6 sm:grid-cols-2">
              <Row icon={<Building2 className="size-4" aria-hidden />} label="Hospital">
                {r.hospitalName}
              </Row>
              <Row icon={<MapPin className="size-4" aria-hidden />} label="Address">
                {r.fullAddress}
                <p className="text-sm font-normal text-muted-foreground">
                  {r.recipientUpazila}, {r.recipientDistrict}
                </p>
              </Row>
              <Row icon={<CalendarDays className="size-4" aria-hidden />} label="Donation date">
                {formatDate(r.donationDate)}
              </Row>
              <Row icon={<Clock className="size-4" aria-hidden />} label="Donation time">
                {formatTime(r.donationTime)}
                {(r.status === "pending" || r.status === "inprogress") && (
                  <Countdown date={r.donationDate} time={r.donationTime} className="mt-0.5 flex font-normal text-muted-foreground" />
                )}
              </Row>
            </dl>
            <div className="border-l-2 border-primary pl-5">
              <h2 className="eyebrow">Message from the requester</h2>
              <p className="mt-2 leading-relaxed whitespace-pre-line">{r.requestMessage}</p>
            </div>
            <StatusLine status={r.status} />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="heading-card">Requested by</h2>
            </CardHeader>
            <CardContent>
              <dl className="space-y-5">
                <Row icon={<UserRound className="size-4" aria-hidden />} label="Name">
                  {r.requesterName}
                </Row>
                <Row icon={<Mail className="size-4" aria-hidden />} label="Email">
                  {r.requesterEmail}
                </Row>
              </dl>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="space-y-4">
              {r.status === "pending" ? (
                <>
                  <p className="text-muted-foreground">
                    {isOwner
                      ? "This is your own request. It stays here until a donor confirms."
                      : viewer.status !== "active"
                        ? "Your account is blocked, so you can't confirm a donation right now."
                        : "Can you reach the hospital on time? Confirm and the requester will see your name and email."}
                  </p>
                  <Button className="w-full" size="lg" disabled={!canDonate} onClick={() => setOpen(true)}>
                    <HeartHandshake /> Donate
                  </Button>
                </>
              ) : (
                <div className="space-y-2">
                  <p className="heading-card text-lg">A donor has already responded</p>
                  {r.donor && (
                    <p className="text-muted-foreground">
                      {r.donor.name} ({r.donor.email})
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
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
            <div className="grid gap-2">
              <Label htmlFor="donorName">Donor name</Label>
              <Input id="donorName" value={viewer.name} readOnly className="bg-muted" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="donorEmail">Donor email</Label>
              <Input id="donorEmail" value={viewer.email} readOnly className="bg-muted" />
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
