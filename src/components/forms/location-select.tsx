"use client";

import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { districts, upazilasOf } from "@/lib/geo";

interface Props {
  districtId: string;
  upazilaId: string;
  onChange: (value: { districtId: string; upazilaId: string }) => void;
  disabled?: boolean;
  districtLabel?: string;
  upazilaLabel?: string;
  idPrefix?: string;
  allowAny?: boolean;
}

// picking a district resets the upazila, the upazila list only shows that district's upazilas
export default function LocationSelect({
  districtId,
  upazilaId,
  onChange,
  disabled,
  districtLabel = "District",
  upazilaLabel = "Upazila",
  idPrefix = "loc",
  allowAny,
}: Props) {
  const upazilas = upazilasOf(districtId);
  return (
    <>
      <div className="grid gap-2">
        <Label htmlFor={`${idPrefix}-district`}>{districtLabel}</Label>
        <Select
          value={districtId || (allowAny ? "all" : "")}
          onValueChange={(v) => onChange({ districtId: v === "all" ? "" : v, upazilaId: "" })}
          disabled={disabled}
        >
          <SelectTrigger id={`${idPrefix}-district`} className="w-full">
            <SelectValue placeholder="Select district" />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            {allowAny && <SelectItem value="all">Any district</SelectItem>}
            {districts.map((d) => (
              <SelectItem key={d.id} value={d.id}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${idPrefix}-upazila`}>{upazilaLabel}</Label>
        <Select
          key={districtId || "none"}
          value={upazilaId || (allowAny && districtId ? "all" : "")}
          onValueChange={(v) => onChange({ districtId, upazilaId: v === "all" ? "" : v })}
          disabled={disabled || !districtId}
        >
          <SelectTrigger id={`${idPrefix}-upazila`} className="w-full">
            <SelectValue placeholder={districtId ? "Select upazila" : "Pick a district first"} />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            {allowAny && <SelectItem value="all">Any upazila</SelectItem>}
            {upazilas.map((u) => (
              <SelectItem key={u.id} value={u.id}>
                {u.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  );
}
