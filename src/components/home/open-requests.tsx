"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import RequestCard, { RequestCardSkeleton } from "@/components/site/request-card";
import { donationMoment } from "@/lib/countdown";
import type { DonationRequest } from "@/lib/types";
import { usePendingRequests } from "./live-data";
import type { Region } from "./map/region";
import { Section, SectionHeading } from "./section";

const RANK = { critical: 0, urgent: 1, normal: 2 } as const;
const when = (r: DonationRequest) => donationMoment(r.donationDate, r.donationTime)?.getTime() ?? Infinity;

// the three most pressing: most urgent first, and within the same urgency the soonest first
function mostPressing(rows: DonationRequest[]) {
  return [...rows].sort((a, b) => RANK[a.urgency ?? "normal"] - RANK[b.urgency ?? "normal"] || when(a) - when(b)).slice(0, 3);
}

// the newest pending requests. while loading it shows three grey cards,
// and if the api can't be reached it shows a short note instead
export default function OpenRequests({ region }: { region: Region }) {
  const pending = usePendingRequests();
  const rows = mostPressing(pending.data?.data ?? []);
  const reduce = useReducedMotion();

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
            <RequestCardSkeleton key={i} className={i === 2 ? "md:hidden lg:flex" : undefined} />
          ))}
        </div>
      ) : rows.length ? (
        // on each refresh a request that was taken or canceled fades out, the others slide into place and a new one
        // rises in (the card's own reveal). the grid keeps its height, so nothing under it jumps
        <ul className="relative mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence initial={false} mode="popLayout">
            {rows.map((r, i) => (
              <motion.li
                key={r._id}
                layout={reduce ? false : "position"}
                exit={{ opacity: 0, scale: reduce ? 1 : 0.97 }}
                transition={{ duration: reduce ? 0 : 0.35, ease: [0.22, 0.61, 0.36, 1] }}
                className={i === 2 ? "min-w-0 md:hidden lg:block" : "min-w-0"}
              >
                <RequestCard request={r} region={region} index={i} headingLevel="h3" />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <div className="mt-10 rounded-xl border border-dashed bg-card px-6 py-12 text-center">
          <p className="heading-card">{pending.isError ? "The request list is not loading right now" : "No one is waiting right now"}</p>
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
