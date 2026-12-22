import geo from "./data/geo.json";

export interface District {
  id: string;
  name: string;
  bn: string;
}
export interface Upazila {
  id: string;
  districtId: string;
  name: string;
}

// bundled from the bangladesh-geocode data so the selects work without a network call
export const districts: District[] = geo.districts;
const upazilas: Upazila[] = geo.upazilas;

export function upazilasOf(districtId?: string | null): Upazila[] {
  if (!districtId) return [];
  return upazilas.filter((u) => u.districtId === districtId);
}

export function districtName(id?: string | null) {
  return districts.find((d) => d.id === id)?.name ?? "";
}

export function upazilaName(id?: string | null) {
  return upazilas.find((u) => u.id === id)?.name ?? "";
}
