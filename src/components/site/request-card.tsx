import Link from "next/link";
import MiniMap from "@/components/home/map/mini-map";
import { region as siteRegion } from "@/components/home/map/current";
import type { Region } from "@/components/home/map/region";
import Reveal from "@/components/home/reveal";
import Countdown from "@/components/shared/countdown";
import UrgencyBadge from "@/components/shared/urgency-badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatTime } from "@/lib/format";
import type { Urgency } from "@/lib/constants";
import type { DonationRequest } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Props {
  request: DonationRequest;
  index?: number;
  region?: Region;
  // h2 on a page where the cards come right after the page title, h3 inside a section
  headingLevel?: "h2" | "h3";
}

// the left edge says how urgent it is before anything is read: critical is a wide red edge, urgent a thinner amber one,
// normal has none. the word is always on the card too, so the colour is never the only sign
const EDGE: Partial<Record<Urgency, string>> = {
  critical: "before:w-1.5 before:bg-primary",
  urgent: "before:w-1 before:bg-warn",
};

// one pending request. the same card is used on the home page and on the requests page
export default function RequestCard({ request: r, index = 0, region = siteRegion, headingLevel: Heading = "h2" }: Props) {
  const edge = r.urgency ? EDGE[r.urgency] : undefined;
  return (
    <Reveal delay={(index % 4) * 0.06} className="h-full min-w-0">
      <article
        data-urgency={r.urgency ?? "normal"}
        className={cn(
          "relative flex h-full min-h-[19rem] flex-col overflow-hidden rounded-xl border bg-card p-6",
          edge && "before:absolute before:inset-y-0 before:left-0 before:content-['']",
          edge,
        )}
      >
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
        {(r.hospitalName || (r.urgency && r.urgency !== "normal")) && (
          <div className="mt-3 flex min-h-6 items-center gap-3">
            <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{r.hospitalName}</p>
            <UrgencyBadge urgency={r.urgency} hideNormal />
          </div>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <Countdown date={r.donationDate} time={r.donationTime} className="min-w-0" />
          <Button asChild size="sm">
            <Link href={`/donation-requests/${r._id}`} aria-label={`View request for ${r.recipientName}`}>
              View
            </Link>
          </Button>
        </div>
      </article>
    </Reveal>
  );
}
