"use client";

import Link from "next/link";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { usePendingRequests } from "./live-data";
import DotMap, { LINE_DRAW, LINE_GAP, LINE_START, useHydrated } from "./map/dot-map";
import { findPoint, nearestTo, type Region } from "./map/region";

// how long the map stays on one place while it is showing them in turn
const TOUR_MS = 6000;

// the hero map with its small panel: pick a place, see the three nearest ones.
// until the visitor picks one, it moves through the places with an open request.
// the tour waits while the pointer or the keyboard is on the map, while the tab
// is in the background and while the map is scrolled out of view
export default function NearestMap({ region }: { region: Region }) {
  const selectId = useId();
  const reduce = useReducedMotion();
  const hydrated = useHydrated();
  const live = hydrated && !reduce;
  const [focusId, setFocusId] = useState(region.defaultFocus);
  const [touring, setTouring] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { amount: 0.25 });
  const pending = usePendingRequests();

  const requests = pending.data?.data ?? [];
  const openCounts: Record<string, number> = {};
  for (const r of requests) {
    if (findPoint(region, r.recipientDistrictId)) openCounts[r.recipientDistrictId] = (openCounts[r.recipientDistrictId] ?? 0) + 1;
  }
  const openIds = Object.keys(openCounts);
  const openHere = openCounts[focusId] ?? 0;
  const near = nearestTo(region, focusId, 3);
  const sorted = [...region.points].sort((a, b) => a.name.localeCompare(b.name));

  const tourKey = openIds.join(",");
  const canTour = live && openIds.length > 1;
  const onTour = touring && canTour;
  const moving = onTour && inView && !hovered && !focused;

  useEffect(() => {
    if (!moving) return;
    const stops = tourKey.split(",");
    const timer = window.setInterval(() => {
      // wait while the tab is in the background
      if (document.hidden) return;
      setFocusId((now) => stops[(stops.indexOf(now) + 1) % stops.length]);
    }, TOUR_MS);
    return () => window.clearInterval(timer);
  }, [moving, tourKey]);

  // any choice by the visitor ends the tour, until they start it again
  function pick(id: string) {
    setTouring(false);
    setFocusId(id);
  }

  return (
    <div
      ref={box}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
    >
      <div className="mx-auto max-w-[27rem] overflow-x-clip">
        <DotMap region={region} focusId={focusId} openIds={openIds} openCounts={openCounts} moving={inView} onPick={pick} />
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
              onChange={(e) => pick(e.target.value)}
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
        {/* quiet for screen readers while it moves by itself, polite once the visitor is choosing */}
        <ol aria-live={onTour ? "off" : "polite"} className="text-[0.9375rem]">
          {near.map((n, i) => (
            <motion.li
              key={`${focusId}-${n.point.id}`}
              className={`reveal flex justify-between gap-3 py-1.5 ${i ? "border-t" : "sm:pt-0"}`}
              initial={live ? { opacity: 0, x: -6 } : false}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: LINE_START + i * LINE_GAP + LINE_DRAW - 0.2, ease: "easeOut" }}
            >
              <span className="text-muted-foreground">{n.point.name}</span>
              <span className="font-medium">{Math.round(n.km)} km away</span>
            </motion.li>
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
        {canTour && (
          <li>
            <button
              type="button"
              onClick={() => setTouring((on) => !on)}
              className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {touring ? "Stop moving the map" : "Move the map again"}
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}
