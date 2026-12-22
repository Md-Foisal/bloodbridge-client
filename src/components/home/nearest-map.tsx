"use client";

import Link from "next/link";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useHeroDistrict } from "@/hooks/use-hero-district";
import { useHeroGroup } from "./hero-group";
import { usePendingRequests } from "./live-data";
import { LINE_DRAW, LINE_GAP, LINE_START, useHydrated } from "./map/motion";
import HeroMap, { COVER_STEPS } from "./map/hero-map";
import { findPoint, nearestTo, type Region } from "./map/region";
import { useMapData } from "./map/use-map-data";

// how long the map stays on one place while it is showing them in turn
const TOUR_MS = 6000;

// the hero map with its small panel. the picked place is the same one the hero search shows:
// a dot picked here fills the search, a place picked in the search moves the map.
// until the visitor picks one, the map moves through the places with an open request.
// the tour waits while the pointer or the keyboard is on the map, while the tab
// is in the background, while the map is scrolled out of view and while it is zoomed in on a division
export default function NearestMap({ region }: { region: Region }) {
  const reduce = useReducedMotion();
  const hydrated = useHydrated();
  const live = hydrated && !reduce;
  const shared = useHeroDistrict();
  // outside the hero there is no shared place, so the map keeps its own
  const [own, setOwn] = useState(region.defaultFocus);
  const districtId = shared ? shared.districtId : own;
  const setDistrictId = shared ? shared.setDistrictId : setOwn;
  // "at" is the last place the tour itself went to. when the place is anything else,
  // the visitor chose it (here or in the search) and the tour is over until they start it again
  const [tour, setTour] = useState({ on: true, at: region.defaultFocus });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { amount: 0.25 });
  const [zoomed, setZoomed] = useState(false);
  const pending = usePendingRequests();
  const group = useHeroGroup()?.group ?? "";
  const data = useMapData(group, districtId || null, region);

  // the request list for the dots has every open request; the short home list stands in until it arrives
  const openCounts: Record<string, number> = {};
  if (data.requestsByDistrict) {
    for (const [id, list] of Object.entries(data.requestsByDistrict)) if (findPoint(region, id)) openCounts[id] = list.length;
  } else {
    for (const r of pending.data?.data ?? []) {
      if (findPoint(region, r.recipientDistrictId)) openCounts[r.recipientDistrictId] = (openCounts[r.recipientDistrictId] ?? 0) + 1;
    }
  }
  const openIds = Object.keys(openCounts);
  const focus = findPoint(region, districtId);
  const openHere = focus ? (openCounts[focus.id] ?? 0) : 0;
  const near = focus ? nearestTo(region, focus.id, 3) : [];

  const tourKey = openIds.join(",");
  const canTour = live && openIds.length > 1;
  const onTour = tour.on && tour.at === districtId && canTour;
  const moving = onTour && inView && !hovered && !focused && !zoomed;

  useEffect(() => {
    if (!moving) return;
    const stops = tourKey.split(",");
    const timer = window.setInterval(() => {
      // wait while the tab is in the background
      if (document.hidden) return;
      const next = stops[(stops.indexOf(districtId) + 1) % stops.length];
      setTour({ on: true, at: next });
      setDistrictId(next);
    }, TOUR_MS);
    return () => window.clearInterval(timer);
  }, [moving, tourKey, districtId, setDistrictId]);

  // any choice by the visitor ends the tour, until they start it again
  function pick(id: string) {
    setTour((t) => ({ ...t, on: false }));
    setDistrictId(id);
  }

  return (
    <div
      ref={box}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      // keyboard focus only: a mouse click on the toggle must not hold the tour back
      onFocus={(e) => e.target.matches(":focus-visible") && setFocused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
    >
      <div className="relative">
        {/* the stats band's "Go to the map" puts the focus on the map: the frame shows where it went */}
        <div className="mx-auto max-w-[26rem] overflow-x-clip rounded-xl outline-ring has-[#map:focus-visible]:outline-2 has-[#map:focus-visible]:-outline-offset-2 xl:mr-0 xl:max-w-[30rem]">
          <HeroMap
            region={region}
            focusId={focus?.id}
            openIds={openIds}
            openCounts={openCounts}
            coverage={data.coverage}
            pins={data.requestsByDistrict}
            ripples={data.ripples}
            drop={data.drop && { local: data.drop.local, fromId: data.drop.from?.id ?? null }}
            moving={inView}
            onPick={pick}
            onZoom={setZoomed}
          />
        </div>
        {/* quiet for screen readers while it moves by itself, polite once the visitor is choosing */}
        <aside
          aria-label={`Nearest ${region.unit.many}`}
          aria-live={onTour ? "off" : "polite"}
          className="mt-2 rounded-xl border bg-card px-4 pt-4 pb-2 text-[0.9375rem] leading-snug xl:absolute xl:bottom-9 xl:left-0 xl:mt-0 xl:w-[13.5rem]"
        >
          <p className="eyebrow text-xs">Nearest to</p>
          <p className="mt-0.5 text-xl font-semibold">{focus ? focus.name : `Any ${region.unit.one}`}</p>
          {/* whose donors are closest: the group in the search, else the group of the open request here.
              two lines are kept free, so the page under the panel does not move while the map goes round */}
          {focus && data.drop && (
            <p data-donor-line className="mt-1 min-h-10 text-sm text-muted-foreground xl:min-h-0">
              {data.drop.label}
            </p>
          )}
          <p className="mt-1 min-h-5 text-sm font-semibold">
            {openHere > 0 && (
              <Link href="/donation-requests" className="inline-flex items-center gap-2 text-primary underline-offset-4 hover:underline">
                <span aria-hidden className="size-[7px] rounded-full bg-primary" />
                {openHere} open {openHere === 1 ? "request" : "requests"} here
              </Link>
            )}
            {focus && openHere === 0 && <span className="font-normal text-muted-foreground">No open requests here</span>}
          </p>
          {focus ? (
            <ol className="mt-2.5">
              {near.map((n, i) => (
                <motion.li
                  key={`${focus.id}-${n.point.id}`}
                  className="reveal flex justify-between gap-3 border-t py-[7px]"
                  initial={live ? { opacity: 0, x: -6 } : false}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: LINE_START + i * LINE_GAP + LINE_DRAW - 0.2, ease: "easeOut" }}
                >
                  <span className="text-muted-foreground">{n.point.name}</span>
                  <span className="font-medium whitespace-nowrap">{Math.round(n.km)} km away</span>
                </motion.li>
              ))}
            </ol>
          ) : (
            <p className="mt-2.5 border-t py-[7px] text-muted-foreground">
              Pick a {region.unit.one} on the map or in the search to see its three nearest.
            </p>
          )}
        </aside>
        <ul className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-muted-foreground xl:absolute xl:bottom-9 xl:left-[15rem] xl:mt-0 xl:w-[12.5rem]">
          <li className="flex items-center gap-2">
            <span aria-hidden className="size-2.5 rounded-full bg-primary" /> Open request
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden className={"size-2.5 rounded-full bg-[var(--map-centre)]"} />{" "}
            {region.unit.one[0].toUpperCase() + region.unit.one.slice(1)} centre
          </li>
          {/* colour by blood group: five steps of green, from few donors to many */}
          {group && data.coverage && (
            <li data-cover-legend className="flex w-max items-center gap-2 whitespace-nowrap">
              <span>{group} donors: few</span>
              <span aria-hidden className="flex overflow-hidden rounded-[3px] border bg-[var(--map-land-a)]">
                {COVER_STEPS.map((o) => (
                  <span key={o} className="h-2.5 w-3 bg-[var(--map-cover)]" style={{ opacity: o }} />
                ))}
              </span>
              <span>many</span>
            </li>
          )}
          {canTour && (
            <li>
              <button
                type="button"
                onClick={() => setTour({ on: !onTour, at: districtId })}
                className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {onTour ? "Stop moving the map" : "Move the map again"}
              </button>
            </li>
          )}
        </ul>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        Straight-line distance between {region.unit.one} centres.
        {" Boundaries: BBS, OCHA ROAP via geoBoundaries (CC BY 3.0 IGO)."}
      </p>
    </div>
  );
}
