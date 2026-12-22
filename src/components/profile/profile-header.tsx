"use client";

import type { ReactNode } from "react";
import { Camera, Download, Loader2, Pencil, Trash2 } from "lucide-react";
import { region } from "@/components/home/map/current";
import { makeProjection } from "@/components/home/map/region";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useCoverImage } from "@/hooks/use-cover-image";
import { LIVES_PER_DONATION } from "@/lib/badges";
import { memberSince } from "@/lib/donor-id";
import { initials } from "@/lib/format";
import { openProfileEdit } from "@/lib/profile-edit";
import type { Me } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface HeaderChip {
  tone: "ready" | "resting" | "off";
  label: string;
}

const chipTone: Record<HeaderChip["tone"], string> = {
  ready: "bg-success/12 text-success",
  resting: "bg-warn/12 text-warn",
  off: "bg-muted text-muted-foreground",
};

// the banner when there is no cover photo: a quiet green field with a fine dot grid, and the region's
// dot map on the right, turned so the user's own district sits in the middle with its nearest places in red
function BrandBanner({ districtId }: { districtId: string | null }) {
  const view = makeProjection(region.points);
  const pts = region.points.map((p) => ({ id: p.id, ...view.project(p.lat, p.lon) }));
  const home = pts.find((p) => p.id === districtId) ?? null;
  const near = home
    ? pts
        .filter((p) => p.id !== home.id)
        .map((p) => ({ ...p, d: Math.hypot(p.x - home.x, p.y - home.y) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, 5)
    : [];
  const nearIds = new Set(near.map((p) => p.id));
  // the map is three times as tall as the banner and slides so the home dot is on the middle line
  const centre = (home ? home.y : view.height / 2) / view.height;
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-[color-mix(in_oklab,var(--success)_10%,var(--card))]">
      <svg className="absolute inset-0 size-full text-success/25">
        <defs>
          <pattern id="cover-dots" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#cover-dots)" />
      </svg>
      <svg
        viewBox={`0 0 ${view.width} ${view.height}`}
        className="absolute right-[4%] h-[300%] w-auto @3xl:right-[7%]"
        style={{ top: `${50 - centre * 300}%` }}
      >
        {/* a clear patch so the grid does not run through the map */}
        {home && <circle cx={home.x} cy={home.y} r={92} className="fill-[color-mix(in_oklab,var(--success)_10%,var(--card))]" />}
        {home &&
          near.slice(0, 3).map((p) => <line key={p.id} x1={home.x} y1={home.y} x2={p.x} y2={p.y} strokeWidth={1.5} className="stroke-primary/40" />)}
        {pts.map((p) =>
          p.id === home?.id ? null : (
            <circle key={p.id} cx={p.x} cy={p.y} r={nearIds.has(p.id) ? 6 : 5} className={nearIds.has(p.id) ? "fill-primary/55" : "fill-success/35"} />
          ),
        )}
        {home && (
          <>
            <circle cx={home.x} cy={home.y} r={19} className="fill-[color-mix(in_oklab,var(--success)_10%,var(--card))]" />
            <circle cx={home.x} cy={home.y} r={8.5} className="fill-primary" />
            <circle cx={home.x} cy={home.y} r={17} fill="none" strokeWidth={2.5} className="stroke-primary" />
          </>
        )}
      </svg>
    </div>
  );
}

interface Props {
  me: Me;
  chip: HeaderChip;
  onDownload: () => void;
  downloading?: boolean;
  className?: string;
}

// the top of the profile, the person first: cover, photo, name, where and since when, then what they have given
export default function ProfileHeader({ me, chip, onDownload, downloading, className }: Props) {
  const c = useCoverImage(me);
  const count = me.donationsCount ?? 0;
  const requests = me.requestsCreated ?? 0;
  const since = memberSince(me.memberSince ?? me.createdAt);
  const place = [me.upazila, me.district].filter(Boolean).join(", ");
  const onPhoto = "border-border bg-card text-foreground shadow-sm hover:bg-card hover:text-foreground dark:hover:bg-card";

  return (
    <header className={cn("overflow-hidden rounded-xl border bg-card", className)}>
      <div className="relative h-[7.5rem] border-b @3xl:h-[12.5rem]">
        {c.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.cover} alt="" className={cn("absolute inset-0 size-full object-cover object-center", c.uploading && "opacity-70")} />
        ) : (
          <BrandBanner districtId={me.districtId} />
        )}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 @3xl:top-4 @3xl:right-4">
          {c.hasCover && (
            <Button variant="outline" size="icon-sm" onClick={c.remove} disabled={c.busy} aria-label="Remove cover" title="Remove cover" className={onPhoto}>
              <Trash2 />
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={c.choose} disabled={c.busy} className={onPhoto}>
            {c.busy ? <Loader2 className="animate-spin" /> : <Camera />} Change cover
          </Button>
        </div>
      </div>

      <div className="px-5 pb-6 sm:px-7 @3xl:pb-7">
        <div className="flex items-end justify-between gap-4">
          <div className="relative -mt-12 shrink-0 @3xl:-mt-16">
            <Avatar className="size-24 ring-4 ring-card after:hidden @3xl:size-32">
              <AvatarImage src={me.image ?? undefined} alt={me.name} className="object-cover" />
              <AvatarFallback className="text-[1.75rem] font-semibold @3xl:text-[2.25rem]">{initials(me.name)}</AvatarFallback>
            </Avatar>
            {me.bloodGroup && (
              <span
                aria-label={`Blood group ${me.bloodGroup}`}
                className="absolute right-0 bottom-0 flex h-8 min-w-8 items-center justify-center rounded-full bg-primary px-1.5 text-[0.8125rem] font-bold tracking-tight text-primary-foreground ring-[3px] ring-card @3xl:right-1 @3xl:bottom-1 @3xl:h-9 @3xl:min-w-9 @3xl:text-sm"
              >
                {me.bloodGroup.replace("-", "−")}
              </span>
            )}
          </div>
          {/* beside the photo on wide screens, under the name on phones */}
          <div className="hidden items-center gap-2 pb-1 @3xl:flex">
            <Actions onDownload={onDownload} downloading={downloading} />
          </div>
        </div>

        <h1 className="mt-4 text-[1.75rem] leading-tight font-semibold tracking-tight text-balance @3xl:text-[2.125rem]">{me.name}</h1>
        <DotLine className="mt-1.5 text-muted-foreground">
          <span className="font-medium text-foreground capitalize">{me.role}</span>
          {place && <span>{place}</span>}
          {since && <span>Member since {since}</span>}
        </DotLine>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
          <span className={cn("inline-flex h-7 items-center gap-2 rounded-full px-3 text-[0.8125rem] font-semibold", chipTone[chip.tone])}>
            <span aria-hidden className="size-1.5 rounded-full bg-current" />
            {chip.label}
          </span>
          {me.status === "blocked" && (
            <span className="inline-flex h-7 items-center gap-2 rounded-full bg-destructive/12 px-3 text-[0.8125rem] font-semibold text-destructive">
              <span aria-hidden className="size-1.5 rounded-full bg-current" />
              Blocked account
            </span>
          )}
          <DotLine className="text-[0.9375rem] text-muted-foreground tabular-nums">
            <span>
              <span className="font-semibold text-foreground">{count}</span> {count === 1 ? "donation" : "donations"}
            </span>
            <span>
              up to <span className="font-semibold text-foreground">{count * LIVES_PER_DONATION}</span> people helped
            </span>
            <span>
              <span className="font-semibold text-foreground">{requests}</span> {requests === 1 ? "request" : "requests"}
            </span>
          </DotLine>
        </div>

        <div className="mt-5 grid gap-2 *:w-full @md:flex @md:*:w-auto @3xl:hidden">
          <Actions onDownload={onDownload} downloading={downloading} />
        </div>
      </div>
    </header>
  );
}

function Actions({ onDownload, downloading }: { onDownload: () => void; downloading?: boolean }) {
  return (
    <>
      <Button variant="outline" onClick={openProfileEdit}>
        <Pencil /> Edit profile
      </Button>
      <Button onClick={onDownload} disabled={downloading}>
        {downloading ? <Loader2 className="animate-spin" /> : <Download />} Download card
      </Button>
    </>
  );
}

// each item carries its own leading dot; the row is shifted left by one dot slot and clipped,
// so the dot that starts any line (first or wrapped) is hidden and no line ends with a stray "·"
function DotLine({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("min-w-0 overflow-hidden", className)}>
      <p className="-ml-5 flex flex-wrap items-center gap-y-0.5 *:before:inline-block *:before:w-5 *:before:text-center *:before:content-['·'_/_'']">
        {children}
      </p>
    </div>
  );
}
