"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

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
  const [values, setValues] = useState<QuickSearchValues>({ bloodGroup: "", districtId: "", upazilaId: "", ...initial });

  function set(patch: Partial<QuickSearchValues>) {
    setValues((v) => {
      const next = { ...v, ...patch };
      // a new district means the old upazila no longer fits
      if (patch.districtId !== undefined && patch.districtId !== v.districtId && patch.upazilaId === undefined) next.upazilaId = "";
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
