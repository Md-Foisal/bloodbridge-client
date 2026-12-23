"use client";

import { usePublicStats } from "@/components/home/live-data";
import { region } from "@/components/home/map/current";
import MiniMap from "@/components/home/map/mini-map";
import { findPoint } from "@/components/home/map/region";
import { useRequestPins } from "@/hooks/use-map-data";
import { BLOOD_GROUPS } from "@/lib/constants";
import { TriangleAlert } from "lucide-react";
import { useBloodNeed } from "@/hooks/use-home-data";
import type { DashboardStats } from "@/lib/types";
import { cn } from "@/lib/utils";
import { NumberSkeleton } from "./skeletons";

// where the open requests are, on the same dot map as the home page,
// next to the donors counted by blood group
// bloodGroups is undefined while the numbers load: the cards and their words are drawn at once.
// openByGroup: open requests per group, read from the public need numbers when it is not passed
// lowest: the hook's lowestGroup(bloodGroups). warn is true when the group has less than half of an average group
export default function RegionCoverage({
  bloodGroups,
  lowest,
  openByGroup,
}: {
  bloodGroups?: DashboardStats["bloodGroups"];
  lowest?: { bloodGroup: string; label: string; count: number; warn: boolean; text: string } | null;
  openByGroup?: Record<string, number>;
}) {
  const need = useBloodNeed();
  // the requests still open now, the same list the home page map uses, so both agree
  const pins = useRequestPins();
  const publicStats = usePublicStats();

  // open requests counted per place, busiest first
  const busiest = Object.entries(pins.byDistrict)
    .map(([id, rows]) => ({ place: findPoint(region, id), count: rows.length }))
    .filter((row) => row.place)
    .sort((a, b) => b.count - a.count);
  const total = region.points.length;
  const covered = publicStats.data?.districtsCovered;

  const groupCount = (g: string) => bloodGroups?.find((b) => b.bloodGroup === g)?.count ?? 0;

  // red ink only when the hook says so (warn: far below the other groups).
  // the open requests for that group only change the quiet line under it
  const low = lowest ?? null;
  const open = low ? (openByGroup?.[low.bloodGroup] ?? need.data?.find((n) => n.bloodGroup === low.bloodGroup)?.openCount) : undefined;
  const pressed = Boolean(low && open !== undefined && open > 0 && open >= low.count);
  const short = Boolean(low?.warn);
  const lowName = low?.label;

  return (
    <div className="grid gap-5 xl:grid-cols-3">
      <section aria-labelledby="coverage-title" className="rounded-xl border bg-card p-5 sm:p-6 xl:col-span-2">
        <h2 id="coverage-title" className="text-[1.0625rem] leading-snug font-semibold tracking-tight">
          Where the open requests are
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Each dot is one {region.unit.one}. Red means someone there is waiting for a donor.
        </p>
        <div className="mt-6 grid items-center gap-8 sm:grid-cols-[minmax(0,13rem)_1fr]">
          <MiniMap region={region} hits={busiest.map((b) => b.place!.id)} dot={7} className="mx-auto w-full max-w-52" />
          <div>
            <dl className="grid grid-cols-2 border-y">
              <div className="py-3 pr-3">
                <dt className="eyebrow text-[0.75rem]">With an open request</dt>
                <dd className="mt-1 text-2xl leading-none font-semibold tracking-tight">
                  {pins.data ? busiest.length : "–"} <span className="text-base font-normal text-muted-foreground">of {total}</span>
                </dd>
              </div>
              <div className="border-l py-3 pl-4">
                <dt className="eyebrow text-[0.75rem]">With donors</dt>
                <dd className="mt-1 text-2xl leading-none font-semibold tracking-tight">
                  {covered ?? "–"} <span className="text-base font-normal text-muted-foreground">of {total}</span>
                </dd>
              </div>
            </dl>
            {busiest.length > 0 ? (
              <ol className="mt-1">
                {busiest.slice(0, 4).map((row) => (
                  <li key={row.place!.id} className="flex justify-between gap-3 border-b py-2 last:border-b-0">
                    <span className="text-muted-foreground">{row.place!.name}</span>
                    <span className="font-semibold tabular-nums">
                      {row.count} open {row.count === 1 ? "request" : "requests"}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 text-muted-foreground">
                {pins.isError ? (
                  <>
                    The open requests couldn&apos;t be loaded.{" "}
                    <button type="button" onClick={() => pins.refetch()} className="font-medium text-foreground underline underline-offset-4">
                      Try again
                    </button>
                  </>
                ) : pins.data ? (
                  "No open requests to show right now."
                ) : (
                  "Loading the open requests."
                )}
              </p>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="groups-title" className="flex flex-col rounded-xl border bg-card p-5 sm:p-6">
        <h2 id="groups-title" className="text-[1.0625rem] leading-snug font-semibold tracking-tight">
          Donors by blood group
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Registered donors in each of the {BLOOD_GROUPS.length} groups.</p>
        <dl className="mt-6 grid grid-cols-4 gap-2.5">
          {BLOOD_GROUPS.map((g) => (
            <div
              key={g}
              className={cn(
                "flex aspect-square flex-col items-center justify-center rounded-lg border tabular-nums",
                low?.bloodGroup === g && (short ? "border-destructive/60 bg-destructive/8" : "border-foreground/45"),
              )}
            >
              <dt className="text-xs font-semibold tracking-[0.04em] text-muted-foreground">{g.replace("-", "−")}</dt>
              <dd className="mt-1 text-xl leading-none font-semibold tracking-tight">{bloodGroups ? groupCount(g) : <NumberSkeleton className="w-[2ch]" />}</dd>
            </div>
          ))}
        </dl>
        {low && (
          <div className="mt-auto pt-5">
            <div className="border-t pt-4" data-lowest-group>
              <p className={cn("flex items-start gap-2 leading-snug font-semibold", short && "text-destructive")}>
                {short && <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />}
                {low.text}
              </p>
              <p className="mt-1 text-sm leading-snug text-muted-foreground">
                {low.count === 0
                  ? `A request for ${lowName} has nobody to ask.`
                  : pressed
                    ? `${open} open ${open === 1 ? "request needs" : "requests need"} ${lowName} right now. Ask ${lowName} donors to join.`
                    : low.warn
                      ? `Less than half of an average group. Ask ${lowName} donors to join.`
                      : open
                        ? `Not short: ${open} open ${open === 1 ? "request" : "requests"} for ${low.count} donors.`
                        : "Not short: close to the other groups."}
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
