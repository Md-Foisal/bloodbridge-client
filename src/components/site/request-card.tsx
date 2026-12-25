import Link from "next/link";
import { region as siteRegion } from "@/components/home/map/current";
import type { Region } from "@/components/home/map/region";
import Reveal from "@/components/home/reveal";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatTime } from "@/lib/format";
import { URGENCY_LABEL } from "@/lib/constants";
import type { DonationRequest } from "@/lib/types";
import { cn } from "@/lib/utils";
import CardTime from "./card-time";
import MiniLand from "./mini-land";

interface Props {
  request: DonationRequest;
  index?: number;
  region?: Region;
  // h2 on a page where the cards come right after the page title, h3 inside a section
  headingLevel?: "h2" | "h3";
}

const shell = "relative flex h-full min-h-[19rem] flex-col overflow-hidden rounded-xl border bg-card p-6";

// a thin left edge says how urgent it is before anything is read. only the colour changes, so when a refresh brings a
// new urgency it fades across (instant with reduced motion). the word is always on the card too
const EDGE = { critical: "bg-primary", urgent: "bg-warn/70", normal: "bg-transparent" } as const;

// one pending request. the same card is used on the home page and on the requests page.
// the whole card is one link: the "View" link stretches over it
export default function RequestCard({ request: r, index = 0, region = siteRegion, headingLevel: Heading = "h2" }: Props) {
  const urgency = r.urgency ?? "normal";
  return (
    <Reveal delay={(index % 4) * 0.06} className="h-full min-w-0">
      <article
        data-urgency={urgency}
        className={cn(
          shell,
          "transition-[translate,box-shadow,border-color] duration-200 ease-out has-[a:hover]:-translate-y-0.5 has-[a:hover]:border-foreground/20 has-[a:hover]:shadow-[0_10px_24px_-14px_rgb(19_34_30/0.35)] has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring has-[a:focus-visible]:ring-offset-2 has-[a:focus-visible]:ring-offset-background motion-reduce:transition-none motion-reduce:has-[a:hover]:translate-y-0 dark:has-[a:hover]:shadow-[0_10px_24px_-14px_rgb(0_0_0/0.7)]",
        )}
      >
        <span
          aria-hidden
          data-urgency-edge={urgency}
          className={cn("absolute inset-y-0 left-0 w-[3px] transition-colors duration-500 ease-out motion-reduce:transition-none", EDGE[urgency] ?? EDGE.normal)}
        />
        <div className="flex items-start gap-4">
          <div
            aria-label={`Blood group ${r.bloodGroup}`}
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-bold tracking-tight text-primary-foreground"
          >
            {r.bloodGroup.replace("-", "−")}
          </div>
          <div className="min-w-0 flex-1">
            <p className="eyebrow">Recipient</p>
            <Heading className="heading-card mt-0.5 truncate">{r.recipientName}</Heading>
            {/* place and hospital wrap to two lines, so a donor can read the whole place */}
            <p className="mt-0.5 line-clamp-2 break-words text-muted-foreground" title={`${r.recipientUpazila}, ${r.recipientDistrict}`}>
              {r.recipientUpazila}, {r.recipientDistrict}
            </p>
          </div>
          <MiniLand region={region} hit={r.recipientDistrictId} />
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
        {(r.hospitalName || urgency !== "normal") && (
          <div className="mt-3 flex min-h-6 items-center gap-3">
            <p className="line-clamp-2 min-w-0 flex-1 text-sm break-words text-muted-foreground" title={r.hospitalName}>
              {r.hospitalName}
            </p>
            {urgency !== "normal" && (
              // a calm tag in ink: the word says how urgent, a red dot only for critical
              <span
                data-urgency-tag={urgency}
                className={cn(
                  "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium",
                  urgency === "critical" ? "border-foreground/35 text-foreground" : "border-border text-muted-foreground",
                )}
              >
                <span aria-hidden className={cn("size-1.5 rounded-full transition-colors duration-500 motion-reduce:transition-none", urgency === "critical" ? "bg-primary" : "bg-muted-foreground")} />
                {URGENCY_LABEL[urgency]}
              </span>
            )}
          </div>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <CardTime date={r.donationDate} time={r.donationTime} className="min-w-0" />
          <Link
            href={`/donation-requests/${r._id}`}
            aria-label={`View request for ${r.recipientName}`}
            className="inline-flex h-8 shrink-0 items-center rounded-full border border-foreground/30 px-3.5 text-sm font-medium text-foreground outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] hover:border-foreground"
          >
            View
          </Link>
        </div>
      </article>
    </Reveal>
  );
}

// the same card while the list loads, so nothing jumps when it arrives
export function RequestCardSkeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn(shell, className)}>
      <div className="flex items-start gap-4">
        <Skeleton className="size-14 rounded-full" />
        <div className="flex-1 space-y-2 pt-1">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-4 w-28" />
        </div>
        <Skeleton className="h-14 w-11 rounded-md" />
      </div>
      <Skeleton className="mt-5 h-[4.25rem] w-full" />
      <div className="mt-auto flex items-center justify-between pt-5">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-8 w-16 rounded-full" />
      </div>
    </div>
  );
}
