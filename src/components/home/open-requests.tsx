"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import RequestCard from "@/components/site/request-card";
import { usePendingRequests } from "./live-data";
import type { Region } from "./map/region";
import { Section, SectionHeading } from "./section";

const card = "flex h-full min-h-[19rem] flex-col rounded-xl border bg-card p-6";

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
            <li key={r._id} className={i === 2 ? "min-w-0 md:hidden lg:block" : "min-w-0"}>
              <RequestCard request={r} region={region} index={i} headingLevel="h3" />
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
