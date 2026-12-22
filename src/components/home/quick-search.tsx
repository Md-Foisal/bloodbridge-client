"use client";

import { Search } from "lucide-react";
import BloodGroupSelect from "@/components/forms/blood-group-select";
import LocationSelect from "@/components/forms/location-select";
import { Button } from "@/components/ui/button";

export interface QuickSearchProps {
  bloodGroup: string;
  districtId: string;
  upazilaId: string;
  set: (patch: { bloodGroup?: string; districtId?: string; upazilaId?: string }) => void;
  submit: (e?: React.FormEvent) => void;
  // "upazila" in the dataset this site ships with
  subUnit?: string;
  unit?: string;
}

const label = "eyebrow text-xs";

// the small search in the hero: group and place, then straight to the results
export default function QuickSearch({ bloodGroup, districtId, upazilaId, set, submit, unit = "District", subUnit = "Upazila" }: QuickSearchProps) {
  return (
    <form onSubmit={submit} aria-labelledby="quick-search-title" className="mt-8 max-w-xl rounded-xl border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p id="quick-search-title" className="text-[1.0625rem] font-semibold">
          Find a donor near you
        </p>
        <p className="text-sm text-muted-foreground">Any field can stay empty.</p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 max-sm:[&>*:nth-child(3)]:col-span-2">
        <BloodGroupSelect
          id="quick-group"
          value={bloodGroup}
          onChange={(v) => set({ bloodGroup: v })}
          allowAny
          labelClassName={label}
          className="min-w-0"
        />
        <LocationSelect
          idPrefix="quick"
          districtId={districtId}
          upazilaId={upazilaId}
          onChange={(v) => set(v)}
          allowAny
          districtLabel={unit}
          upazilaLabel={subUnit}
          labelClassName={label}
          className="min-w-0"
        />
      </div>
      <Button type="submit" variant="outline" className="mt-4 w-full sm:w-auto">
        <Search aria-hidden data-icon="inline-start" />
        Search
      </Button>
    </form>
  );
}
