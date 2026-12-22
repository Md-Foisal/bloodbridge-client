"use client";

import { HeartPulse } from "lucide-react";
import EligibilityRing from "@/components/shared/eligibility-ring";
import { Skeleton } from "@/components/ui/skeleton";
import { useMe } from "@/hooks/use-current-user";
import { DONATION_GAP_DAYS } from "@/lib/constants";
import { eligibility } from "@/lib/eligibility";
import { formatDate } from "@/lib/format";
import type { Me } from "@/lib/types";
import { cn } from "@/lib/utils";

function headline(me: Me) {
  const e = eligibility(me.lastDonatedAt, me.nextEligibleAt);
  if (e.eligible) return { e, title: "You can donate now", text: me.lastDonatedAt ? `Your ${DONATION_GAP_DAYS} day rest is over.` : "No donation on record yet." };
  return {
    e,
    title: `You can donate again in ${e.daysLeft} ${e.daysLeft === 1 ? "day" : "days"}`,
    text: `From ${formatDate(me.nextEligibleAt)}. Whole blood needs ${DONATION_GAP_DAYS} days between donations.`,
  };
}

// profile: the ring plus one line. children sit under the text (the reminder buttons)
export function EligibilityCard({ me, className, children }: { me: Me; className?: string; children?: React.ReactNode }) {
  const { e, title, text } = headline(me);
  return (
    <section aria-labelledby="eligibility-title" className={cn("flex items-start gap-4", className)}>
      <EligibilityRing progress={e.progress} label={title} className="size-[4.25rem]">
        {e.eligible ? (
          <HeartPulse className="size-5 text-success" aria-hidden />
        ) : (
          <span className="flex flex-col items-center leading-none">
            <span className="text-lg font-semibold">{e.daysLeft}</span>
            <span className="mt-0.5 text-[0.625rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">{e.daysLeft === 1 ? "day" : "days"}</span>
          </span>
        )}
      </EligibilityRing>
      <div className="min-w-0 flex-1">
        <p className="eyebrow text-[0.75rem]">Next donation</p>
        <h2 id="eligibility-title" className="mt-1 text-[1.0625rem] leading-snug font-semibold tracking-tight">
          {title}
        </h2>
        <p className="mt-0.5 text-sm leading-normal text-muted-foreground">{text}</p>
        {children}
      </div>
    </section>
  );
}

function Cell({ label, value, hint, children }: { label: string; value?: string; hint?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col bg-card p-5 sm:px-6">
      <dt className="eyebrow text-[0.75rem]">{label}</dt>
      {children ?? <dd className="mt-3 text-[1.75rem] leading-none font-semibold tracking-tight tabular-nums">{value}</dd>}
      {hint && <dd className="mt-2 text-sm leading-snug text-muted-foreground">{hint}</dd>}
    </div>
  );
}

// donor home: donations done, last one, next date, in one frame split by hairlines
export function ImpactRow() {
  const me = useMe();
  if (me.isPending) return <Skeleton className="h-[7.5rem] rounded-xl" />;
  if (!me.data) return null;
  const d = me.data;
  const { e } = headline(d);
  const count = d.donationsCount ?? 0;
  return (
    <section aria-label="Your donations" className="overflow-hidden rounded-xl border bg-border">
      <dl className="grid gap-px sm:grid-cols-3">
        <Cell label="Donations done" value={String(count)} hint={count ? "Requests marked done with you as the donor" : "Your first one will show here"} />
        <Cell
          label="Last donation"
          value={d.lastDonatedAt ? formatDate(d.lastDonatedAt) : "None yet"}
          hint={d.lastDonatedAt ? `${DONATION_GAP_DAYS} days of rest follow each donation` : "Add the date on your profile"}
        />
        <Cell label="Next eligible">
          <dd className="mt-3 flex items-center gap-3.5">
            <EligibilityRing progress={e.progress} label={e.eligible ? "You can donate now" : `${e.daysLeft} days until you can donate`} className="size-12 text-xs">
              {e.eligible ? <HeartPulse className="size-4 text-success" aria-hidden /> : e.daysLeft}
            </EligibilityRing>
            <span className="min-w-0">
              <span className="block text-[1.0625rem] leading-snug font-semibold tracking-tight tabular-nums">{e.eligible ? "Available now" : formatDate(d.nextEligibleAt)}</span>
              <span className="block text-sm text-muted-foreground">{e.eligible ? "You can take a request today" : `${e.daysLeft} ${e.daysLeft === 1 ? "day" : "days"} to go`}</span>
            </span>
          </dd>
        </Cell>
      </dl>
    </section>
  );
}
