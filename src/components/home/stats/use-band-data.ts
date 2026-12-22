"use client";

import { useEffect, useState } from "react";
import { useStatsBand } from "@/hooks/use-home-data";
import { usePublicStats } from "../live-data";

// the one place where the stats band meets its data. the band itself takes plain props

// everything the band prints, exactly as the hook hands it over
export type BandView = NonNullable<ReturnType<typeof useStatsBand>["view"]>;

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
}

// dev only: lets a screenshot run feed the band without a server. set window.__bandFixture to a whole view
// (the shape useStatsBand().view has), then run window.dispatchEvent(new Event("bandfixture")).
// a fixture set before the page loads is read too. never read in a production build
const DEV = process.env.NODE_ENV !== "production";

export function useBandData(): BandData {
  const band = useStatsBand();
  // the older endpoint with only the totals: asked for only after the full one has failed once
  const failed = !band.data && (band.isError || band.failureCount > 0);
  const plain = usePublicStats(failed);
  const [fixture, setFixture] = useState<BandView>();

  useEffect(() => {
    if (!DEV) return;
    const read = () => setFixture((window as { __bandFixture?: BandView }).__bandFixture);
    read();
    window.addEventListener("bandfixture", read);
    return () => window.removeEventListener("bandfixture", read);
  }, []);

  const view = (DEV ? fixture : undefined) ?? band.view;
  if (view) return { view, loading: false };

  const p = plain.data;
  const basics = p && { donors: p.donors, requests: p.requests, donations: p.done, covered: p.districtsCovered };
  return { basics, loading: !basics && (band.isPending || (failed && plain.isPending)) };
}
