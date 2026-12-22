import { BLOOD_GROUPS, URGENCIES } from "./constants";
import { districts, upazilasOf } from "./geo";

type Params = { get(name: string): string | null };

// filters from a link like /search?bloodGroup=O-&districtId=47, anything unknown is dropped
export function readFilters(params: Params) {
  const group = params.get("bloodGroup") ?? "";
  const district = params.get("districtId") ?? "";
  const upazila = params.get("upazilaId") ?? "";
  const urgency = params.get("urgency") ?? "";
  const districtId = districts.some((d) => d.id === district) ? district : "";
  return {
    bloodGroup: (BLOOD_GROUPS as readonly string[]).includes(group) ? group : "",
    districtId,
    upazilaId: districtId && upazilasOf(districtId).some((u) => u.id === upazila) ? upazila : "",
    urgency: (URGENCIES as readonly string[]).includes(urgency) ? urgency : "",
  };
}
