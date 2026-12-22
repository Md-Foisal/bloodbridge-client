import { distanceKm, type Region } from "@/components/home/map/region";

// the closest districts to a spot, measured to each district's centre.
// used by "Use my location": the position is only compared here, never sent or stored

export interface Nearby {
  id: string;
  name: string;
  km: number;
}

// a phone more than this far from every district centre is outside the region (abroad, or a wrong fix)
export const OUTSIDE_KM = 120;

export function nearestDistricts(region: Region, lat: number, lon: number, n = 3): Nearby[] {
  const here = { id: "", name: "", lat, lon };
  return region.points
    .map((p) => ({ id: p.id, name: p.name, km: Math.round(distanceKm(here, p)) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, n);
}

// the districts next to one district, for "Also near" chips after a search
export function neighbours(region: Region, districtId: string, n = 3): Nearby[] {
  const from = region.points.find((p) => p.id === districtId);
  if (!from) return [];
  return nearestDistricts(region, from.lat, from.lon, n + 1).filter((d) => d.id !== districtId).slice(0, n);
}

// "Sylhet, Moulvibazar and Sunamganj"
export function listPlaces(names: string[]) {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}
