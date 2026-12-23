"use client";

import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { useCoverage, useDropOrigin, useNewRequests, useRequestPins } from "@/hooks/use-map-data";
import { API_URL } from "@/lib/api";
import { dropOrigin } from "@/lib/drop-origin";
import type { Region } from "./region";

// the one place where the hero map meets its data. the map itself takes plain props

// one open request as the map shows it. public fields only
export interface MapPin {
  id: string;
  bloodGroup: string;
  hospitalName: string;
  when: string;
  // where in the district it is. without it the glow sits on the district centre
  upazilaId?: string | null;
  // its name, for the card
  upazila?: string | null;
  // "critical", "urgent" or "normal"
  urgency?: string;
}

// one ripple to play, from the upazila when it is known, else from the centre of the district
export interface MapRipple {
  id: string;
  districtId: string;
  upazilaId?: string | null;
}

// dev only: lets a screenshot run feed the map without a server. set window.__mapFixture to
// { coverage: { "47": 120, ... } } (donors per district id), { ripple: "47", rippleUpazila: "365" } and/or
// { pins: [{ id, districtId, upazilaId, bloodGroup, hospitalName, when, urgency }] },
// then run window.dispatchEvent(new Event("mapfixture")). never read in a production build
interface Fixture {
  coverage?: Record<string, number>;
  ripple?: string;
  rippleUpazila?: string;
  pins?: (MapPin & { districtId: string })[];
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

export function useMapData(bloodGroup: string, districtId: string | null, region: Region) {
  const cover = useCoverage(bloodGroup);
  const pins = useRequestPins();
  const [ripples, setRipples] = useState<MapRipple[]>([]);
  const [fixture, setFixture] = useState<Fixture>();

  // the last three stay in the list. a ripple that has played is invisible, so nothing has to remove it
  const ripple = useCallback((at: string, upazilaId?: string | null) => {
    setRipples((list) => [...list.slice(-2), { id: `${at}-${++rippleCount}`, districtId: at, upazilaId }]);
  }, []);
  // the feed names the district. it starts from the upazila once the event carries one
  useNewRequests((events) => events.forEach((e) => ripple(e.districtId, (e as { upazilaId?: string | null }).upazilaId)));

  useEffect(() => {
    if (!DEV) return;
    const read = () => {
      const f = (window as { __mapFixture?: Fixture }).__mapFixture;
      setFixture(f);
      if (f?.ripple) ripple(f.ripple, f.rippleUpazila);
    };
    window.addEventListener("mapfixture", read);
    return () => window.removeEventListener("mapfixture", read);
  }, [ripple]);
  const fixed = DEV ? fixture : undefined;

  // "any group" means no colouring. the hook keeps the old group's numbers while the next load, so the map does not blink
  let coverage: Record<string, number> | undefined;
  if (bloodGroup) {
    if (fixed?.coverage) coverage = toSteps(fixed.coverage);
    else if (cover.data && cover.data.total > 0) {
      coverage = {};
      for (const id of Object.keys(cover.data.byDistrict)) coverage[id] = cover.data.step(id);
    }
  }

  let requestsByDistrict: Record<string, MapPin[]> | undefined;
  if (fixed?.pins) {
    requestsByDistrict = {};
    for (const { districtId: at, ...p } of fixed.pins) (requestsByDistrict[at] ??= []).push(p);
  } else if (pins.data) {
    requestsByDistrict = {};
    for (const p of pins.data) {
      (requestsByDistrict[p.districtId] ??= []).push({
        id: p.id,
        bloodGroup: p.bloodGroup,
        hospitalName: p.hospitalName,
        when: p.when,
        upazilaId: p.upazilaId,
        upazila: p.upazila,
        urgency: p.urgency,
      });
    }
  }

  // where the drop of blood starts: the nearest district with a donor of the group in the search, else of the group
  // of the first open request in the chosen district, else of any group. null while it loads
  const requestGroup = districtId ? requestsByDistrict?.[districtId]?.[0]?.bloodGroup : undefined;
  const origin = useDropOrigin({ toId: districtId, heroGroup: bloodGroup, requestGroup, region });
  const drop = fixed?.coverage ? dropOrigin(region, districtId, fixed.coverage, bloodGroup || requestGroup || null) : origin;

  return { coverage, ripples, requestsByDistrict, drop };
}

// districts where a request got a donor in the last 48 hours and still has one (in progress or done): green on the
// hero map. public, district ids and counts only. refreshed every minute like the pins; an empty list, an error or a
// server without it all mean no green
export function useMatchedDistricts() {
  const query = useQuery({
    queryKey: ["stats", "helped", 48],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/stats/helped?hours=48`);
      if (!res.ok) return [] as string[];
      const body = (await res.json()) as { data?: unknown };
      const rows = Array.isArray(body.data) ? (body.data as { districtId?: unknown }[]) : [];
      return [...new Set(rows.map((r) => r?.districtId).filter((id) => id != null && id !== "").map(String))];
    },
    staleTime: 30_000,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
    retry: false,
  });
  return query.data ?? [];
}
