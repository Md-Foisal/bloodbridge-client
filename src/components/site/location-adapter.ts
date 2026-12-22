"use client";

// STAND-IN for nearestDistricts() from "@/lib/nearest" and useMyLocation() from the hooks, with the same names.
// when those are on main, change the one import in donor-search.tsx and delete this file
import { useState } from "react";
import { region } from "@/components/home/map/current";
import { distanceKm } from "@/components/home/map/region";

export interface NearDistrict {
  id: string;
  name: string;
  km: number;
}

// the n districts whose centre is closest to a point, nearest first
export function nearestDistricts(lat: number, lon: number, n = 3): NearDistrict[] {
  const from = { id: "", name: "", lat, lon };
  return region.points
    .map((p) => ({
      id: p.id,
      name: p.name,
      km: Math.round(distanceKm(from, p)),
    }))
    .sort((a, b) => a.km - b.km)
    .slice(0, n);
}

export type LocationStatus = "idle" | "asking" | "done" | "denied" | "unavailable";

// further than this from every district centre, the visitor is outside the area the site lists
const TOO_FAR_KM = 150;

// asks the browser where the visitor is and names the nearest district. the position is used once, here, in the
// browser: it is not kept and not sent anywhere
export function useMyLocation() {
  const [state, setState] = useState<{
    status: LocationStatus;
    district: NearDistrict | null;
    nearby: NearDistrict[];
    message: string;
  }>({
    status: "idle",
    district: null,
    nearby: [],
    message: "",
  });

  function locate() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setState({
        status: "unavailable",
        district: null,
        nearby: [],
        message: "This browser cannot share a location. Pick a district from the list.",
      });
      return;
    }
    setState((s) => ({
      ...s,
      status: "asking",
      message: "Finding the nearest district…",
    }));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const [first, ...rest] = nearestDistricts(pos.coords.latitude, pos.coords.longitude, 4);
        if (!first || first.km > TOO_FAR_KM) {
          setState({
            status: "unavailable",
            district: null,
            nearby: [],
            message: "You seem to be outside the districts listed here. Pick a district from the list.",
          });
          return;
        }
        setState({
          status: "done",
          district: first,
          nearby: rest,
          message: `Nearest district: ${first.name}. Your location stays in this browser.`,
        });
      },
      (err) => {
        const denied = err.code === err.PERMISSION_DENIED;
        setState({
          status: denied ? "denied" : "unavailable",
          district: null,
          nearby: [],
          message: denied
            ? "Location is turned off for this site. Pick a district from the list instead."
            : "Your location could not be found just now. Pick a district from the list instead.",
        });
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  }

  return { ...state, locate };
}
