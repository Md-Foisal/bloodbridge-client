// a region is just a list of places with coordinates.
// the map, the distances and the small card maps all read from this shape,
// so another country or state can be shown by passing a different file.

export interface RegionPoint {
  id: string;
  name: string;
  lat: number;
  lon: number;
}

export interface LabelOffset {
  dx: number;
  dy: number;
  anchor?: "start" | "end";
}

export interface Region {
  name: string;
  unit: { one: string; many: string };
  defaultFocus: string;
  labels: Record<string, LabelOffset>;
  points: RegionPoint[];
}

export interface Projection {
  width: number;
  height: number;
  bounds: { minLat: number; maxLat: number; minLon: number; maxLon: number };
  project: (lat: number, lon: number) => { x: number; y: number };
  kmToPx: (km: number) => number;
}

const KM_PER_DEGREE = 111.32;

// flat projection worked out from the bounds of the points.
// longitude is squeezed by cos(latitude) so shapes are not stretched sideways
export function makeProjection(points: RegionPoint[], width = 470, pad = 34): Projection {
  const lats = points.map((p) => p.lat);
  const lons = points.map((p) => p.lon);
  const bounds = {
    minLat: Math.min(...lats),
    maxLat: Math.max(...lats),
    minLon: Math.min(...lons),
    maxLon: Math.max(...lons),
  };
  const squeeze = Math.cos((((bounds.minLat + bounds.maxLat) / 2) * Math.PI) / 180);
  const lonSpan = Math.max((bounds.maxLon - bounds.minLon) * squeeze, 0.0001);
  const latSpan = Math.max(bounds.maxLat - bounds.minLat, 0.0001);
  const scale = (width - pad * 2) / lonSpan;
  const height = Math.round(latSpan * scale + pad * 2);

  return {
    width,
    height,
    bounds,
    project: (lat, lon) => ({
      x: round(pad + (lon - bounds.minLon) * squeeze * scale),
      y: round(pad + (bounds.maxLat - lat) * scale),
    }),
    kmToPx: (km) => (km / KM_PER_DEGREE) * scale,
  };
}

// straight-line distance over the earth's surface, in km
export function distanceKm(a: RegionPoint, b: RegionPoint) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export function findPoint(region: Region, id?: string | null) {
  return region.points.find((p) => p.id === id);
}

// the closest places to one place, nearest first
export function nearestTo(region: Region, id: string, count = 3) {
  const from = findPoint(region, id);
  if (!from) return [];
  return region.points
    .filter((p) => p.id !== id)
    .map((point) => ({ point, km: distanceKm(from, point) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, count);
}

// keeps the svg numbers short and the same on server and browser
function round(n: number) {
  return Math.round(n * 10) / 10;
}
