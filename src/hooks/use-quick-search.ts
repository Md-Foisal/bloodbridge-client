"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useHeroDistrict } from "@/hooks/use-hero-district";

export interface QuickSearchValues {
  bloodGroup: string;
  districtId: string;
  upazilaId: string;
}

// "/search?bloodGroup=O-&districtId=47", empty fields left out
export function searchHref(v: Partial<QuickSearchValues>) {
  const q = new URLSearchParams();
  if (v.bloodGroup) q.set("bloodGroup", v.bloodGroup);
  if (v.districtId) q.set("districtId", v.districtId);
  if (v.districtId && v.upazilaId) q.set("upazilaId", v.upazilaId);
  const s = q.toString();
  return `/search${s ? `?${s}` : ""}`;
}

// the hero's small search: pick a group and a place, land on /search with the results already there
export function useQuickSearch(initial: Partial<QuickSearchValues> = {}) {
  const router = useRouter();
  // inside the hero the district is shared with the map
  const shared = useHeroDistrict();
  const [own, setOwn] = useState<QuickSearchValues>({ bloodGroup: "", districtId: "", upazilaId: "", ...initial });
  // inside the hero the district comes from the shared value; an upazila left over from another district is dropped
  const values: QuickSearchValues = shared
    ? { ...own, districtId: shared.districtId, upazilaId: own.districtId === shared.districtId ? own.upazilaId : "" }
    : own;

  function set(patch: Partial<QuickSearchValues>) {
    const districtChanged = patch.districtId !== undefined && patch.districtId !== values.districtId;
    if (shared && patch.districtId !== undefined) shared.setDistrictId(patch.districtId);
    setOwn((v) => {
      const next = { ...v, ...patch };
      if (shared) next.districtId = patch.districtId ?? values.districtId;
      // a new district means the old upazila no longer fits
      if (districtChanged && patch.upazilaId === undefined) next.upazilaId = "";
      return next;
    });
  }

  const href = searchHref(values);

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    router.push(href);
  }

  return { ...values, set, href, submit };
}
