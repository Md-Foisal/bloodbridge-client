"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Award, Loader2 } from "lucide-react";
import { toast } from "sonner";
import Panel from "@/components/shared/panel";
import StatusBadge from "@/components/shared/status-badge";
import UrgencyBadge from "@/components/shared/urgency-badge";
import { Button } from "@/components/ui/button";
import { certificateData, drawCertificate, saveBlob } from "@/lib/certificate";
import { formatDate, formatTime } from "@/lib/format";
import type { MyDonation } from "@/lib/types";
import { cn } from "@/lib/utils";

const FIRST = 4;

// every donation the user gave or is about to give, newest first
export default function DonationTimeline({ donations, donorName = "", className }: { donations: MyDonation[]; donorName?: string; className?: string }) {
  const [all, setAll] = useState(false);
  const [drawing, setDrawing] = useState<string | null>(null);

  // a thank-you certificate for a finished donation, drawn in the browser
  async function certificate(d: MyDonation) {
    setDrawing(d.requestId);
    try {
      const data = certificateData(d, donorName);
      saveBlob(await drawCertificate(data), data.fileName);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't make the certificate");
    } finally {
      setDrawing(null);
    }
  }
  const shown = all ? donations : donations.slice(0, FIRST);
  return (
    <Panel
      title="Donation history"
      titleId="timeline-title"
      description="Requests you took as the donor. Only the recipient's first name is kept here."
      className={className}
    >
      {donations.length === 0 ? (
        <div className="rounded-lg border border-dashed px-5 py-8 text-center">
          <p className="font-semibold">No donations yet</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            When you take a request and the requester marks it done, it shows up here.
          </p>
          <Button asChild variant="outline" size="sm" className="mt-4">
            <Link href="/donation-requests">See who needs blood</Link>
          </Button>
        </div>
      ) : (
        <>
          <ol className="relative">
            {shown.map((d, i) => (
              <li key={d.requestId} className="relative grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3 pb-6 last:pb-0">
                {/* the rail between two entries */}
                {i < shown.length - 1 && <span aria-hidden className="absolute top-4 bottom-0 left-[0.5625rem] w-px bg-border" />}
                <span
                  aria-hidden
                  className={cn(
                    "relative mt-[0.3125rem] size-[0.6875rem] justify-self-center rounded-full border-2",
                    d.status === "done" ? "border-foreground bg-foreground" : "border-info bg-card",
                  )}
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="eyebrow text-[0.75rem] tabular-nums">
                      {formatDate(d.donationDate)}
                      <span className="font-normal"> · {formatTime(d.donationTime)}</span>
                    </p>
                    <StatusBadge status={d.status} className="h-5 px-2 text-[0.6875rem]" />
                    <UrgencyBadge urgency={d.urgency} hideNormal className="h-5 px-2 text-[0.6875rem]" />
                  </div>
                  <Link
                    href={`/donation-requests/${d.requestId}`}
                    className="group mt-1.5 inline-flex max-w-full items-center gap-1 font-semibold underline-offset-4 hover:underline"
                  >
                    <span className="truncate">{d.hospitalName}</span>
                    <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" aria-hidden />
                  </Link>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {d.bloodGroup.replace("-", "−")} for {d.recipientFirstName} · {[d.recipientUpazila, d.recipientDistrict].filter(Boolean).join(", ")}
                  </p>
                  {d.thankYouNote && (
                    <figure className="mt-2.5 max-w-prose rounded-lg bg-muted/60 px-3.5 py-2.5">
                      <blockquote className="text-[0.9375rem] leading-relaxed">{d.thankYouNote}</blockquote>
                      <figcaption className="mt-1 text-sm text-muted-foreground">From the requester</figcaption>
                    </figure>
                  )}
                  {d.archived && <p className="mt-1 text-sm text-muted-foreground">The request was later removed from the lists. Your donation still counts.</p>}
                  {d.status === "done" && d.confirmedByRequester && !d.thankYouNote && (
                    <p className="mt-1 text-sm text-muted-foreground">Confirmed by the requester</p>
                  )}
                  {d.status === "done" && (
                    <Button variant="ghost" size="sm" className="mt-1.5 -ml-2.5" disabled={drawing !== null} onClick={() => certificate(d)}>
                      {drawing === d.requestId ? <Loader2 className="animate-spin" /> : <Award />} Download certificate
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ol>
          {donations.length > FIRST && (
            <Button variant="ghost" size="sm" className="mt-5 -ml-2" aria-expanded={all} onClick={() => setAll((v) => !v)}>
              {all ? "Show fewer" : `Show all ${donations.length}`}
            </Button>
          )}
        </>
      )}
    </Panel>
  );
}
