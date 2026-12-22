"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatTime } from "@/lib/format";
import type { DonationRequest } from "@/lib/types";
import { usePendingRequests } from "./live-data";
import MiniMap from "./map/mini-map";
import type { Region } from "./map/region";
import Reveal from "./reveal";
import { Section, SectionHeading } from "./section";

const card = "flex h-full min-h-[19rem] flex-col rounded-xl border bg-card p-6";

function RequestCard({ request: r, region }: { request: DonationRequest; region: Region }) {
  return (
    <article className={card}>
      <div className="flex items-start gap-4">
        <div
          aria-label={`Blood group ${r.bloodGroup}`}
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-bold tracking-tight text-primary-foreground"
        >
          {r.bloodGroup.replace("-", "−")}
        </div>
        <div className="min-w-0 flex-1">
          <p className="eyebrow">Recipient</p>
          <h3 className="heading-card mt-0.5 truncate">{r.recipientName}</h3>
          <p className="mt-0.5 truncate text-muted-foreground">
            {r.recipientUpazila}, {r.recipientDistrict}
          </p>
        </div>
        <MiniMap region={region} hit={r.recipientDistrictId} className="w-11" />
      </div>
      <dl className="mt-5 grid grid-cols-2 border-y">
        <div className="py-3 pr-3">
          <dt className="eyebrow">Date</dt>
          <dd className="mt-0.5 font-medium">{formatDate(r.donationDate)}</dd>
        </div>
        <div className="border-l py-3 pl-4">
          <dt className="eyebrow">Time</dt>
          <dd className="mt-0.5 font-medium">{formatTime(r.donationTime)}</dd>
        </div>
      </dl>
      {r.hospitalName && (
        <p className="mt-3 truncate text-sm text-muted-foreground">{r.hospitalName}</p>
      )}
      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
        <span className="flex items-center gap-2 text-sm font-medium">
          <span aria-hidden className="size-2 rounded-full bg-primary" /> Pending
        </span>
        <Button asChild size="sm">
          <Link href={`/donation-requests/${r._id}`} aria-label={`View request for ${r.recipientName}`}>
            View
          </Link>
        </Button>
      </div>
    </article>
  );
}

// the newest pending requests. while loading it shows three grey cards,
// and if the api can't be reached it shows a short note instead
export default function OpenRequests({ region }: { region: Region }) {
  const pending = usePendingRequests();
  const rows = (pending.data?.data ?? []).slice(0, 3);

  return (
    <Section labelledBy="open-title">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <SectionHeading id="open-title" title="Open requests">
          People waiting for a donor right now. Open one to see the hospital and the full details.
        </SectionHeading>
        <Button asChild variant="outline">
          <Link href="/donation-requests">See all requests</Link>
        </Button>
      </div>

      {pending.isPending ? (
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading requests">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`${card} ${i === 2 ? "md:hidden lg:flex" : ""}`}>
              <div className="flex items-center gap-4">
                <Skeleton className="size-14 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-5 w-40" />
                </div>
              </div>
              <Skeleton className="mt-6 h-14 w-full" />
              <Skeleton className="mt-auto h-8 w-24 self-end rounded-full" />
            </div>
          ))}
        </div>
      ) : rows.length ? (
        <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {rows.map((r, i) => (
            <li key={r._id} className={i === 2 ? "md:hidden lg:block" : undefined}>
              <Reveal delay={i * 0.06} className="h-full">
                <RequestCard request={r} region={region} />
              </Reveal>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-10 rounded-xl border border-dashed bg-card px-6 py-12 text-center">
          <p className="heading-card">{pending.isError ? "The request list is not loading right now" : "No open requests at the moment"}</p>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">
            {pending.isError
              ? "Please try again in a little while. You can still search for donors by group and area."
              : "New requests show up here as soon as they are posted."}
          </p>
        </div>
      )}
    </Section>
  );
}
