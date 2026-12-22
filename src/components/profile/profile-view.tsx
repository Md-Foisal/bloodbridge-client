"use client";

import { format } from "date-fns";
import { Download, Loader2, RotateCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { EligibilityCard } from "@/components/dashboard/eligibility-card";
import AvailabilitySwitch from "@/components/dashboard/profile/availability-switch";
import ReminderActions from "@/components/dashboard/profile/reminder-actions";
import ProfileForm from "@/components/dashboard/profile-form";
import ErrorState from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMe } from "@/hooks/use-current-user";
import { useMyDonations } from "@/hooks/use-profile-data";
import { errorMessage } from "@/lib/api";
import { computeBadges, LIVES_PER_DONATION } from "@/lib/badges";
import { drawDonorCard, type DonorCardData } from "@/lib/donor-card-png";
import { donorId, donorLink, memberSince } from "@/lib/donor-id";
import { eligibility } from "@/lib/eligibility";
import { formatDate } from "@/lib/format";
import { profileStrength } from "@/lib/profile-strength";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import type { Me, MyDonation } from "@/lib/types";
import Badges from "./badges";
import CompatibilityGrid from "./compatibility-grid";
import DistrictBand from "./district-band";
import DonationTimeline from "./donation-timeline";
import DonorCard from "./donor-card";
import ImpactRow from "./impact-row";
import StrengthMeter from "./strength-meter";

function cardData(me: Me): DonorCardData {
  const e = eligibility(me.lastDonatedAt, me.nextEligibleAt);
  const chip: DonorCardData["chip"] =
    me.available === false
      ? { tone: "off", label: "Not available" }
      : e.eligible
        ? { tone: "ready", label: "Available now" }
        : { tone: "resting", label: `Available from ${e.next ? format(e.next, "d MMM") : "soon"}` };
  return {
    name: me.name,
    image: me.image,
    bloodGroup: me.bloodGroup,
    donorId: donorId(me),
    memberSince: memberSince(me.memberSince ?? me.createdAt),
    districtId: me.districtId,
    place: [me.upazila, me.district].filter(Boolean).join(", "),
    chip,
    donations: me.donationsCount ?? 0,
    lastDonation: me.lastDonatedAt ? formatDate(me.lastDonatedAt) : "None yet",
    nextEligible: e.eligible ? "Now" : formatDate(me.nextEligibleAt),
    link: donorLink(me, SITE_URL),
  };
}

export default function ProfileView() {
  const me = useMe();
  const donations = useMyDonations();
  if (me.isPending) {
    return (
      <div className="max-w-6xl space-y-5" aria-busy="true" aria-label="Loading your profile">
        <Skeleton className="h-72 rounded-xl" />
        <Skeleton className="h-28 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }
  if (me.isError) return <ErrorState message={errorMessage(me.error)} onRetry={() => me.refetch()} />;
  return <Profile me={me.data} donations={donations.data ?? []} loadingDonations={donations.isPending} />;
}

function Profile({ me, donations, loadingDonations }: { me: Me; donations: MyDonation[]; loadingDonations: boolean }) {
  const [flipped, setFlipped] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const card = cardData(me);
  const count = me.donationsCount ?? 0;
  const since = memberSince(me.memberSince ?? me.createdAt);

  async function download() {
    setDrawing(true);
    try {
      const blob = await drawDonorCard(card, flipped ? "back" : "front");
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = `${SITE_NAME.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-donor-card-${card.donorId.toLowerCase()}.png`;
      a.click();
      URL.revokeObjectURL(href);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not make the card");
    } finally {
      setDrawing(false);
    }
  }

  return (
    <div className="@container max-w-6xl space-y-5">
      {/* the card, and next to it who this is and whether they can give right now */}
      <section aria-label="Donor card" className="grid overflow-hidden rounded-xl border bg-card @3xl:grid-cols-[minmax(0,30rem)_minmax(0,1fr)]">
        <div className="flex flex-col justify-center gap-4 border-b bg-muted/45 p-4 sm:p-7 @3xl:border-r @3xl:border-b-0">
          <DonorCard data={card} flipped={flipped} className="mx-auto max-w-[30rem]" />
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setFlipped((f) => !f)} aria-pressed={flipped}>
              <RotateCw /> {flipped ? "Show front" : "Show back"}
            </Button>
            <Button variant="outline" size="sm" onClick={download} disabled={drawing}>
              {drawing ? <Loader2 className="animate-spin" /> : <Download />} Download card
            </Button>
          </div>
        </div>
        <div className="flex min-w-0 flex-col">
          <div className="p-5 sm:p-7">
            <p className="eyebrow text-[0.75rem]">
              <span className="capitalize">{me.role}</span> <span className="text-primary">/</span> {card.donorId}
            </p>
            <p className="mt-2.5 truncate text-[1.625rem] leading-tight font-semibold tracking-tight">{me.name}</p>
            <p className="mt-1 truncate text-muted-foreground">{me.email}</p>
            <p className="mt-3 inline-flex items-center gap-2 text-sm">
              <span aria-hidden className={me.status === "active" ? "size-1.5 rounded-full bg-success" : "size-1.5 rounded-full bg-destructive"} />
              <span className={me.status === "active" ? undefined : "font-semibold text-destructive"}>
                {me.status === "active" ? "Active account" : "Blocked account"}
              </span>
            </p>
          </div>
          <EligibilityCard me={me} className="border-t p-5 sm:px-7">
            <ReminderActions me={me} className="mt-3" />
          </EligibilityCard>
          <AvailabilitySwitch me={me} className="mt-auto scroll-mt-24 items-center border-t p-5 sm:px-7" />
        </div>
      </section>

      <ImpactRow
        items={[
          { label: "Donations done", value: String(count), hint: count ? "Marked done by the requester" : "Your first one will show here" },
          {
            label: "People helped",
            value: count ? `Up to ${count * LIVES_PER_DONATION}` : "0",
            hint: `Each donation can help up to ${LIVES_PER_DONATION} people`,
          },
          { label: "Requests created", value: String(me.requestsCreated ?? 0), hint: "Posted from your account" },
          { label: "Member since", value: since ?? "-", hint: card.donorId },
        ]}
      />

      <div className="grid items-start gap-5 @3xl:grid-cols-12">
        <div className="grid min-w-0 gap-5 @3xl:col-span-7">
          <ProfileForm me={me} />
          {loadingDonations ? <Skeleton className="h-64 rounded-xl" /> : <DonationTimeline donations={donations} />}
        </div>
        <div className="@container grid min-w-0 gap-5 @3xl:col-span-5">
          <StrengthMeter strength={profileStrength(me)} />
          {me.bloodGroup && <CompatibilityGrid group={me.bloodGroup} />}
          <Badges badges={computeBadges(donations)} />
          <DistrictBand districtId={me.districtId} district={me.district} upazila={me.upazila} />
        </div>
      </div>
    </div>
  );
}
