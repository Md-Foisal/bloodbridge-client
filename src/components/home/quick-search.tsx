"use client";

import { Search } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BLOOD_GROUPS } from "@/lib/constants";
import { districts } from "@/lib/geo";

export interface QuickSearchProps {
  bloodGroup: string;
  districtId: string;
  upazilaId: string;
  set: (patch: { bloodGroup?: string; districtId?: string; upazilaId?: string }) => void;
  submit: (e?: React.FormEvent) => void;
  unit?: string;
}

const cell = "min-w-0 border-r has-focus-visible:rounded-lg px-2.5 py-1 has-focus-visible:ring-2 has-focus-visible:ring-ring sm:px-3.5 sm:py-1.5";
const label = "eyebrow block text-[0.6875rem] leading-normal";
// the field is drawn as plain text inside its cell; the cell shows the focus ring
const trigger =
  "w-full gap-1 rounded-sm border-0 bg-transparent p-0 text-base font-semibold shadow-none focus-visible:ring-0 data-[size=default]:h-7 dark:bg-transparent dark:hover:bg-transparent";

// the small search in the hero, one row: group and place, then straight to the results.
// the place is the one the map shows, so changing it here moves the map
export default function QuickSearch({ bloodGroup, districtId, set, submit, unit = "District" }: QuickSearchProps) {
  return (
    <form
      onSubmit={submit}
      aria-label="Find donors by blood group and place"
      className="mt-6 grid max-w-[34rem] grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_auto] rounded-[0.875rem] border bg-card p-1.5 sm:mt-7"
    >
      <div className={cell}>
        <Label htmlFor="quick-group" className={label}>
          Blood group
        </Label>
        <Select value={bloodGroup || "all"} onValueChange={(v) => set({ bloodGroup: v === "all" ? "" : v })}>
          <SelectTrigger id="quick-group" className={trigger}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any group</SelectItem>
            {BLOOD_GROUPS.map((g) => (
              <SelectItem key={g} value={g}>
                {g}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className={cell}>
        <Label htmlFor="quick-district" className={label}>
          {unit}
        </Label>
        <Select value={districtId || "all"} onValueChange={(v) => set({ districtId: v === "all" ? "" : v, upazilaId: "" })}>
          <SelectTrigger id="quick-district" className={trigger}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            <SelectItem value="all">Any {unit.toLowerCase()}</SelectItem>
            {districts.map((d) => (
              <SelectItem key={d.id} value={d.id}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <button
        type="submit"
        className="ml-1.5 inline-flex items-center justify-center gap-2 rounded-[0.5625rem] bg-foreground px-3.5 text-[0.9375rem] font-semibold whitespace-nowrap text-background outline-none transition-colors hover:bg-foreground/85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:px-5"
      >
        <Search aria-hidden className="size-4 sm:hidden" />
        <span className="max-sm:sr-only">Find donors</span>
      </button>
    </form>
  );
}
