"use client";

import { usePendingRequests, usePublicStats } from "@/components/home/live-data";
import { region } from "@/components/home/map/current";
import MiniMap from "@/components/home/map/mini-map";
import { findPoint } from "@/components/home/map/region";
import { BLOOD_GROUPS } from "@/lib/constants";
import type { DashboardStats } from "@/lib/types";

// where the open requests are, on the same dot map as the home page,
// next to the donors counted by blood group
export default function RegionCoverage({ bloodGroups }: { bloodGroups: DashboardStats["bloodGroups"] }) {
  const pending = usePendingRequests();
  const publicStats = usePublicStats();

  // open requests counted per place, busiest first
  const perPlace = new Map<string, number>();
  for (const r of pending.data?.data ?? []) perPlace.set(r.recipientDistrictId, (perPlace.get(r.recipientDistrictId) ?? 0) + 1);
  const busiest = [...perPlace.entries()]
    .map(([id, count]) => ({ place: findPoint(region, id), count }))
    .filter((row) => row.place)
    .sort((a, b) => b.count - a.count);
  const total = region.points.length;
  const covered = publicStats.data?.districtsCovered;

  const groupCount = (g: string) => bloodGroups?.find((b) => b.bloodGroup === g)?.count ?? 0;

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
                  {busiest.length} <span className="text-base font-normal text-muted-foreground">of {total}</span>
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
                {pending.isPending ? "Loading the open requests." : "No open requests to show right now."}
              </p>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="groups-title" className="rounded-xl border bg-card p-5 sm:p-6">
        <h2 id="groups-title" className="text-[1.0625rem] leading-snug font-semibold tracking-tight">
          Donors by blood group
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Registered donors in each of the {BLOOD_GROUPS.length} groups.</p>
        <dl className="mt-6 grid grid-cols-4 gap-2.5">
          {BLOOD_GROUPS.map((g) => (
            <div key={g} className="flex aspect-square flex-col items-center justify-center rounded-lg border tabular-nums">
              <dt className="text-xs font-semibold tracking-[0.04em] text-muted-foreground">{g.replace("-", "−")}</dt>
              <dd className="mt-1 text-xl leading-none font-semibold tracking-tight">{groupCount(g)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
