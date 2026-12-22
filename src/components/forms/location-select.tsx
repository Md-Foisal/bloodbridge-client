"use client";

import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { districts, upazilasOf } from "@/lib/geo";
import { cn } from "@/lib/utils";

interface Props {
  districtId: string;
  upazilaId: string;
  onChange: (value: { districtId: string; upazilaId: string }) => void;
  disabled?: boolean;
  districtLabel?: string;
  upazilaLabel?: string;
  idPrefix?: string;
  allowAny?: boolean;
  className?: string;
  labelClassName?: string;
  triggerClassName?: string;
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
  className,
  labelClassName,
  triggerClassName,
}: Props) {
  const upazilas = upazilasOf(districtId);
  return (
    <>
      <div className={cn("grid gap-2", className)}>
        <Label htmlFor={`${idPrefix}-district`} className={labelClassName}>
          {districtLabel}
        </Label>
        <Select
          value={districtId || (allowAny ? "all" : "")}
          onValueChange={(v) => onChange({ districtId: v === "all" ? "" : v, upazilaId: "" })}
          disabled={disabled}
        >
          <SelectTrigger id={`${idPrefix}-district`} className={cn("w-full", triggerClassName)}>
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
      <div className={cn("grid gap-2", className)}>
        <Label htmlFor={`${idPrefix}-upazila`} className={labelClassName}>
          {upazilaLabel}
        </Label>
        <Select
          key={districtId || "none"}
          value={upazilaId || (allowAny && districtId ? "all" : "")}
          onValueChange={(v) => onChange({ districtId, upazilaId: v === "all" ? "" : v })}
          disabled={disabled || !districtId}
        >
          <SelectTrigger id={`${idPrefix}-upazila`} className={cn("w-full", triggerClassName)}>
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
