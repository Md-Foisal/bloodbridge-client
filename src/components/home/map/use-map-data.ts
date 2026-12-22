"use client";

import { useCallback, useEffect, useState } from "react";
import { useCoverage, useNewRequests, useRequestPins } from "@/hooks/use-map-data";

// the one place where the hero map meets its data. the map itself takes plain props

// one open request as the map's note shows it. public fields only
export interface MapPin {
  id: string;
  bloodGroup: string;
  hospitalName: string;
  when: string;
}

// one ripple to play, from the centre of a district
export interface MapRipple {
  id: string;
  districtId: string;
}

// dev only: lets a screenshot run feed the map without a server. set window.__mapFixture to
// { coverage: { "47": 120, ... } } (donors per district id) and/or { ripple: "47" },
// then run window.dispatchEvent(new Event("mapfixture")). never read in a production build
interface Fixture {
  coverage?: Record<string, number>;
  ripple?: string;
}
const DEV = process.env.NODE_ENV !== "production";

let rippleCount = 0;

// donors per district -> step 1 to 5, scaled to the busiest district, the same way the coverage hook does it
function toSteps(donors: Record<string, number>) {
  const max = Math.max(0, ...Object.values(donors));
  const steps: Record<string, number> = {};
  for (const [id, n] of Object.entries(donors)) if (n > 0 && max > 0) steps[id] = Math.max(1, Math.min(5, Math.ceil((n / max) * 5)));
  return steps;
}

export function useMapData(bloodGroup: string) {
  const cover = useCoverage(bloodGroup);
  const pins = useRequestPins();
  const [ripples, setRipples] = useState<MapRipple[]>([]);
  const [fixture, setFixture] = useState<Record<string, number>>();

  // the last three stay in the list. a ripple that has played is invisible, so nothing has to remove it
  const ripple = useCallback((districtId: string) => {
    setRipples((list) => [...list.slice(-2), { id: `${districtId}-${++rippleCount}`, districtId }]);
  }, []);
  useNewRequests((events) => events.forEach((e) => ripple(e.districtId)));

  useEffect(() => {
    if (!DEV) return;
    const read = () => {
      const f = (window as { __mapFixture?: Fixture }).__mapFixture;
      setFixture(f?.coverage);
      if (f?.ripple) ripple(f.ripple);
    };
    window.addEventListener("mapfixture", read);
    return () => window.removeEventListener("mapfixture", read);
  }, [ripple]);

  // "any group" means no colouring. the hook keeps the old group's numbers while the next load, so the map does not blink
  let coverage: Record<string, number> | undefined;
  if (bloodGroup) {
    if (DEV && fixture) coverage = toSteps(fixture);
    else if (cover.data && cover.data.total > 0) {
      coverage = {};
      for (const id of Object.keys(cover.data.byDistrict)) coverage[id] = cover.data.step(id);
    }
  }

  let requestsByDistrict: Record<string, MapPin[]> | undefined;
  if (pins.data) {
    requestsByDistrict = {};
    for (const p of pins.data) (requestsByDistrict[p.districtId] ??= []).push({ id: p.id, bloodGroup: p.bloodGroup, hospitalName: p.hospitalName, when: p.when });
  }

  return { coverage, ripples, requestsByDistrict };
}
