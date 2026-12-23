import { DIVISION_OF } from "./bd-division-of";
import { distanceKm, findPoint, type Region } from "./region";

// a hop this long reads as the map travelling, not a ring stepping to the next town
export const FAR_KM = 120;

// where the hero tour goes next. only places with an open request. it tries, in order:
// another division than this stop and the one before it, and far away; another division than this one, far away;
// just far away; anything. inside the first group that has a place, the one not shown for the longest
// (never shown first) wins, so every open place comes round
export function nextStop(region: Region, open: string[], current: string, history: string[]) {
  const here = findPoint(region, current);
  const stops = open.filter((id) => id !== current && findPoint(region, id));
  if (!stops.length) return null;
  const recent = [current, history[history.length - 1]].filter(Boolean).map((id) => DIVISION_OF[id]);
  const far = (id: string) => !here || distanceKm(here, findPoint(region, id)!) >= FAR_KM;
  const tiers: ((id: string) => boolean)[] = [
    (id) => !recent.includes(DIVISION_OF[id]) && far(id),
    (id) => DIVISION_OF[id] !== DIVISION_OF[current] && far(id),
    far,
    () => true,
  ];
  const shown = (id: string) => history.lastIndexOf(id);
  for (const fits of tiers) {
    const ok = stops.filter(fits);
    if (ok.length) return ok.sort((a, b) => shown(a) - shown(b) || open.indexOf(a) - open.indexOf(b))[0];
  }
  return null;
}
