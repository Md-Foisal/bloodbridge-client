"use client";

import { useState } from "react";
import { region } from "@/components/home/map/current";
import { nearestDistricts, OUTSIDE_KM, type Nearby } from "@/lib/nearest";

type Status = "idle" | "asking" | "done" | "denied" | "unavailable" | "outside";

// "Use my location": asks the browser once, turns the position into the nearest district and forgets it.
// nothing is stored and nothing leaves the page
export function useMyLocation(onFound?: (district: Nearby) => void) {
  const [status, setStatus] = useState<Status>("idle");
  const [nearby, setNearby] = useState<Nearby[]>([]);

  function locate() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatus("unavailable");
      return;
    }
    setStatus("asking");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const list = nearestDistricts(region, pos.coords.latitude, pos.coords.longitude, 3);
        if (!list.length || list[0].km > OUTSIDE_KM) {
          setNearby([]);
          setStatus("outside");
          return;
        }
        setNearby(list);
        setStatus("done");
        onFound?.(list[0]);
      },
      (err) => setStatus(err.code === err.PERMISSION_DENIED ? "denied" : "unavailable"),
      // a district is wide, so a rough, quick fix is enough
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  }

  const district = status === "done" ? nearby[0] : null;
  const message: Record<Status, string> = {
    idle: "",
    asking: "Finding your district…",
    done: district ? `Showing ${district.name}, the district closest to you` : "",
    denied: "Location is turned off for this site. Pick your district instead.",
    unavailable: "Your location could not be found. Pick your district instead.",
    outside: `You seem to be outside ${region.name}. Pick a district instead.`,
  };
  return { status, locate, district, nearby, message: message[status], busy: status === "asking" };
}
