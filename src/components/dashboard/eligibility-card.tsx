"use client";

import { CalendarCheck2, Droplets, HeartPulse } from "lucide-react";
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

// profile: ring plus one line
export function EligibilityCard({ me, className }: { me: Me; className?: string }) {
  const { e, title, text } = headline(me);
  return (
    <section aria-labelledby="eligibility-title" className={cn("flex items-center gap-5 rounded-xl border bg-card p-6", className)}>
      <EligibilityRing progress={e.progress} label={title}>
        {e.eligible ? <HeartPulse className="size-5 text-success" aria-hidden /> : e.daysLeft}
      </EligibilityRing>
      <div className="min-w-0">
        <p className="eyebrow">Next donation</p>
        <h2 id="eligibility-title" className="heading-card mt-0.5">
          {title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{text}</p>
      </div>
    </section>
  );
}

function Tile({ label, value, icon, hint }: { label: string; value: string; icon: React.ReactNode; hint?: string }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border bg-card p-5">
      <div className="min-w-0">
        <p className="eyebrow">{label}</p>
        <p className="mt-2 text-2xl leading-none font-semibold tracking-tight tabular-nums">{value}</p>
        {hint && <p className="mt-1.5 text-sm text-muted-foreground">{hint}</p>}
      </div>
      <div aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full border text-muted-foreground">
        {icon}
      </div>
    </div>
  );
}

// donor home: donations done, last one, next date
export function ImpactRow() {
  const me = useMe();
  if (me.isPending) return <Skeleton className="h-28 rounded-xl" />;
  if (!me.data) return null;
  const d = me.data;
  const { e } = headline(d);
  const count = d.donationsCount ?? 0;
  return (
    <section aria-label="Your donations" className="grid gap-5 sm:grid-cols-3">
      <Tile
        label="Donations done"
        value={String(count)}
        hint={count ? "Requests marked done with you as the donor" : "Your first one will show here"}
        icon={<Droplets className="size-4" />}
      />
      <Tile label="Last donation" value={d.lastDonatedAt ? formatDate(d.lastDonatedAt) : "None yet"} icon={<CalendarCheck2 className="size-4" />} />
      <div className="flex items-center gap-4 rounded-xl border bg-card p-5">
        <EligibilityRing progress={e.progress} label={e.eligible ? "You can donate now" : `${e.daysLeft} days until you can donate`} className="size-14">
          {e.eligible ? <HeartPulse className="size-4 text-success" aria-hidden /> : e.daysLeft}
        </EligibilityRing>
        <div className="min-w-0">
          <p className="eyebrow">Next eligible</p>
          <p className="mt-1 font-semibold">{e.eligible ? "Available now" : formatDate(d.nextEligibleAt)}</p>
        </div>
      </div>
    </section>
  );
}
