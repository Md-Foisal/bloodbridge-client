"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { usePendingRequests } from "./live-data";
import DotMap from "./map/dot-map";
import { findPoint, nearestTo, type Region } from "./map/region";

// the hero map with its small panel: pick a place, see the three nearest ones
export default function NearestMap({ region }: { region: Region }) {
  const selectId = useId();
  const [focusId, setFocusId] = useState(region.defaultFocus);
  const pending = usePendingRequests();

  const requests = pending.data?.data ?? [];
  const openIds = [...new Set(requests.map((r) => r.recipientDistrictId))].filter((id) => findPoint(region, id));
  const openHere = requests.filter((r) => r.recipientDistrictId === focusId).length;
  const near = nearestTo(region, focusId, 3);
  const sorted = [...region.points].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div>
      <div className="mx-auto max-w-[27rem] overflow-x-clip">
        <DotMap region={region} focusId={focusId} openIds={openIds} onPick={setFocusId} />
      </div>
      <div className="mt-4 grid gap-x-6 gap-y-3 rounded-xl border bg-card p-4 sm:grid-cols-[13rem_1fr] sm:items-start sm:p-5">
        <div>
          <label htmlFor={selectId} className="eyebrow block">
            Nearest to
          </label>
          <div className="relative mt-2">
            <select
              id={selectId}
              value={focusId}
              onChange={(e) => setFocusId(e.target.value)}
              className="h-10 w-full appearance-none rounded-lg border border-input bg-card pr-9 pl-3 text-base font-semibold outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              {sorted.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute top-3 right-3 size-4 text-muted-foreground" />
          </div>
          {openHere > 0 && (
            <p className="mt-2.5 text-sm">
              <Link href="/donation-requests" className="font-semibold text-primary underline-offset-4 hover:underline">
                {openHere} open {openHere === 1 ? "request" : "requests"} here
              </Link>
            </p>
          )}
        </div>
        <ol aria-live="polite" className="text-[0.9375rem]">
          {near.map((n, i) => (
            <li key={n.point.id} className={`flex justify-between gap-3 py-1.5 ${i ? "border-t" : "sm:pt-0"}`}>
              <span className="text-muted-foreground">{n.point.name}</span>
              <span className="font-medium">{Math.round(n.km)} km away</span>
            </li>
          ))}
        </ol>
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
        <li className="flex items-center gap-2">
          <span aria-hidden className="size-2.5 rounded-full bg-primary" /> Open request
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="size-2.5 rounded-full bg-foreground" /> One {region.unit.one}
        </li>
        <li>Straight-line distance between {region.unit.one} centres.</li>
      </ul>
    </div>
  );
}
