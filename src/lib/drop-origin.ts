import { distanceKm, type Region, type RegionPoint } from "../components/home/map/region";

// where the blood drop on the map starts: the closest district (by centre distance) that really has
// a donor of the group in play. no network, no react, so it is easy to test

export interface DropOrigin {
  // the chosen district already has a matching donor: show a short pulse there, no journey
  local: boolean;
  // where the drop starts; the chosen district itself when local, null when no district has a match
  from: RegionPoint | null;
  to: RegionPoint;
  // straight line between the two centres, rounded; 0 when local
  km: number;
  group: string | null;
  // "Nearest O- donors: Feni, 54 km", "O- donors in Chattogram", "No O- donors yet"
  label: string;
}

// the hero's group wins, then the group of the request in focus, else any group
export function dropGroup(heroGroup?: string | null, requestGroup?: string | null) {
  return heroGroup || requestGroup || null;
}

export function dropOrigin(
  region: Pick<Region, "points">,
  toId: string | null | undefined,
  donors: Record<string, number>,
  group: string | null,
): DropOrigin | null {
  const to = region.points.find((p) => p.id === toId);
  if (!to) return null;
  const who = group ? `${group} donors` : "donors";

  if ((donors[to.id] ?? 0) > 0) {
    return { local: true, from: to, to, km: 0, group, label: `${capital(who)} in ${to.name}` };
  }

  let best: { point: RegionPoint; km: number } | null = null;
  for (const point of region.points) {
    if (point.id === to.id || !((donors[point.id] ?? 0) > 0)) continue;
    const km = distanceKm(to, point);
    // ties go to the lower id so the answer never depends on list order
    if (!best || km < best.km || (km === best.km && Number(point.id) < Number(best.point.id))) best = { point, km };
  }

  if (!best) return { local: false, from: null, to, km: 0, group, label: `No ${who} yet` };
  const km = Math.round(best.km);
  return { local: false, from: best.point, to, km, group, label: `Nearest ${who}: ${best.point.name}, ${km} km` };
}

// counts per district from the /stats/coverage rows
export function donorsByDistrict(rows: { districtId: string; donors: number }[] | undefined) {
  const out: Record<string, number> = {};
  for (const r of rows ?? []) out[r.districtId] = (out[r.districtId] ?? 0) + r.donors;
  return out;
}

function capital(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
