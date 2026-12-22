"use client";

import { useEffect, useState } from "react";
import { goToStep, useStatsBand } from "@/hooks/use-home-data";
import { usePublicStats } from "../live-data";

// the one place where the stats band meets its data. the band itself takes plain props

type Band = ReturnType<typeof useStatsBand>;
// everything the band prints, exactly as the hook hands it over
export type BandView = NonNullable<Band["view"]>;
export type BandRange = Band["range"];
export type BandStepKey = Parameters<typeof goToStep>[0];

// the four plain totals, for the time the full numbers cannot be read
export interface BandBasics {
  donors: number;
  requests: number;
  donations: number;
  covered: number;
}

export interface BandData {
  view?: BandView;
  basics?: BandBasics;
  loading: boolean;
  // the time switch: it changes the sparklines and the "+N" lines only
  range: BandRange;
  ranges: Band["ranges"];
  setRange: (range: BandRange) => void;
  // a step's click: scrolls to its section on the home page, else the link does the work
  goTo: typeof goToStep;
  // a milestone passed since this browser's last visit, to be played once and then dismissed
  celebrate: Band["celebrate"];
}

// dev only: lets a screenshot run feed the band without a server. set window.__bandFixture to a whole view
// (the shape useStatsBand().view has) or to one view per range, { "7d": view, "6m": view, all: view },
// then run window.dispatchEvent(new Event("bandfixture")). a fixture set before the page loads is read too.
// window.__bandCelebrate = { key: "donors", reached: 100, text: "Milestone reached: 100 donors" } plays a milestone.
// never read in a production build
const DEV = process.env.NODE_ENV !== "production";
type Fixture = BandView | Record<BandRange, BandView>;
type Celebration = Band["celebrate"]["milestone"];
type DevWindow = { __bandFixture?: Fixture; __bandCelebrate?: Celebration };

export function useBandData(): BandData {
  const band = useStatsBand();
  // the older endpoint with only the totals: asked for only after the full one has failed once
  const failed = !band.data && (band.isError || band.failureCount > 0);
  const plain = usePublicStats(failed);
  const [fixture, setFixture] = useState<Fixture>();
  const [cheer, setCheer] = useState<Celebration>(null);

  useEffect(() => {
    if (!DEV) return;
    const read = () => {
      const w = window as DevWindow;
      setFixture(w.__bandFixture);
      setCheer(w.__bandCelebrate ?? null);
    };
    read();
    window.addEventListener("bandfixture", read);
    return () => window.removeEventListener("bandfixture", read);
  }, []);

  const celebrate = DEV && fixture ? { milestone: cheer, dismiss: () => setCheer(null) } : band.celebrate;
  const shared = { range: band.range, ranges: band.ranges, setRange: band.setRange, goTo: goToStep, celebrate };
  const fixed = DEV && fixture ? ("6m" in fixture ? fixture[band.range] : fixture) : undefined;
  const view = fixed ?? band.view;
  if (view) return { ...shared, view, loading: false };

  const p = plain.data;
  const basics = p && { donors: p.donors, requests: p.requests, donations: p.done, covered: p.districtsCovered };
  return { ...shared, basics, loading: !basics && (band.isPending || (failed && plain.isPending)) };
}
