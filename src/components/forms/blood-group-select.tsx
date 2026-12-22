"use client";

import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BLOOD_GROUPS } from "@/lib/constants";

interface Props {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  id?: string;
  label?: string;
  allowAny?: boolean;
}

export default function BloodGroupSelect({ value, onChange, disabled, id = "bloodGroup", label = "Blood group", allowAny }: Props) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value || (allowAny ? "all" : "")} onValueChange={(v) => onChange(v === "all" ? "" : v)} disabled={disabled}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder="Select blood group" />
        </SelectTrigger>
        <SelectContent>
          {allowAny && <SelectItem value="all">Any group</SelectItem>}
          {BLOOD_GROUPS.map((g) => (
            <SelectItem key={g} value={g}>
              {g}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
