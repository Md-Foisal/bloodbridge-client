"use client";

import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useHeroDistrict } from "@/hooks/use-hero-district";
import { useHeroGroup } from "./hero-group";
import { usePendingRequests } from "./live-data";
import { LINE_DRAW, LINE_GAP, LINE_START, useHydrated } from "./map/motion";
import HeroMap, { COVER_STEPS } from "./map/hero-map";
import { findPoint, nearestTo, type Region } from "./map/region";
import { nextStop } from "./map/tour-order";
import { useMapData, useMatchedDistricts } from "./map/use-map-data";

// how long the map stays on one place while it is showing them in turn; the first move comes sooner
const TOUR_MS = 6000;
const FIRST_MS = 3000;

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
  const [hiddenTab, setHiddenTab] = useState(false);
  // the stops shown so far (for far, fresh jumps) and how many hops this run has made
  const history = useRef<string[]>([]);
  const [hops, setHops] = useState(0);
  // districts where a request got a donor lately: green on the map
  const matched = useMatchedDistricts();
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

  const canTour = live && openIds.length > 1;
  const onTour = tour.on && tour.at === districtId && canTour;
  const moving = onTour && inView && !hovered && !focused && !zoomed && !hiddenTab;

  useEffect(() => {
    const read = () => setHiddenTab(document.hidden);
    document.addEventListener("visibilitychange", read);
    return () => document.removeEventListener("visibilitychange", read);
  }, []);

  // the progress line under the caption is the clock: when it is full the map moves on. it pauses with the tour,
  // so a pause on hover picks up where it stopped. the next stop is far away and in another division (tour-order.ts)
  function advance() {
    const next = nextStop(region, openIds, districtId, history.current);
    if (!next) return;
    history.current = [...history.current, districtId].slice(-64);
    setTour({ on: true, at: next });
    setDistrictId(next);
    setHops((h) => h + 1);
  }

  // any choice by the visitor ends the tour, until they start it again
  function pick(id: string) {
    setTour((t) => ({ ...t, on: false }));
    setDistrictId(id);
  }

  function toggleTour() {
    if (onTour) {
      setTour({ on: false, at: districtId });
    } else {
      setTour({ on: true, at: districtId });
      setHops(0);
    }
  }

  // "Now: Rangpur · 2 open requests · nearest donor 18 km", from the same numbers as the panel
  const donorPart = !data.drop
    ? null
    : data.drop.local
      ? "donors here"
      : data.drop.from
        ? `donor from ${data.drop.from.name}, ${data.drop.km} km`
        : null;
  // the tour's flight: from the district of the nearest donor of this stop's group to the patient's district.
  // no such donor (or donors right here): no flight, the stop still shows
  const flightFrom = onTour && data.drop && !data.drop.local ? (data.drop.from?.id ?? null) : null;
  const captionLine = [
    openHere > 0 ? `${openHere} open ${openHere === 1 ? "request" : "requests"}` : null,
    donorPart,
  ].filter(Boolean);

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
            flightFrom={flightFrom}
            matchedIds={matched}
            moving={inView}
            onPick={pick}
            onZoom={setZoomed}
          />
        </div>
        {/* the tour's caption and its one control: where the map is now, a thin line for the time left there, and
            pause / play. phones: under the map; wider: in the empty top right corner of the map */}
        {canTour && (
          <div
            data-tour-caption
            className="relative mx-auto mt-2 flex max-w-[26rem] items-start gap-3 overflow-hidden rounded-xl border bg-card/95 px-3.5 pt-2.5 pb-3 text-sm sm:absolute sm:top-1 sm:right-0 sm:mt-0 sm:w-[14.5rem] sm:backdrop-blur-sm xl:right-0"
          >
            <div className="min-w-0 flex-1" aria-live={onTour ? "off" : "polite"}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={onTour ? `on-${districtId}` : "off"}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                >
                  {onTour ? (
                    <>
                      <p className="truncate font-semibold">Now: {focus?.name}</p>
                      <p className="min-h-5 text-muted-foreground sm:min-h-10">{captionLine.join(" · ")}</p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold">Map stopped</p>
                      <p className="text-muted-foreground">Play to tour the open requests</p>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
            <button
              type="button"
              onClick={toggleTour}
              aria-label={onTour ? "Stop moving the map" : "Move the map again"}
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-input text-foreground outline-none hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              {onTour ? <Pause aria-hidden className="size-3.5" /> : <Play aria-hidden className="size-3.5" />}
            </button>
            {onTour && (
              <span
                key={`${districtId}-${hops}`}
                aria-hidden
                data-tour-progress={moving ? "running" : "paused"}
                className="tour-progress absolute inset-x-0 bottom-0 h-[2px] origin-left bg-foreground/70"
                style={{ animationDuration: `${hops ? TOUR_MS : FIRST_MS}ms`, animationPlayState: moving ? "running" : "paused" }}
                onAnimationEnd={advance}
              />
            )}
          </div>
        )}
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
          {matched.some((id) => !openIds.includes(id)) && !(group && data.coverage) && (
            <li data-matched-legend className="flex items-center gap-2">
              <span aria-hidden className="size-2.5 rounded-[3px] border border-success/60 bg-success/20" /> Donor found, last 48h
            </li>
          )}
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
        </ul>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        Straight-line distance between {region.unit.one} centres.
        {" Boundaries: BBS, OCHA ROAP via geoBoundaries (CC BY 3.0 IGO)."}
      </p>
    </div>
  );
}
