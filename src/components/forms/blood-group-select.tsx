"use client";

import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BLOOD_GROUPS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface Props {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  id?: string;
  label?: string;
  allowAny?: boolean;
  className?: string;
  labelClassName?: string;
  triggerClassName?: string;
}

export default function BloodGroupSelect({ value, onChange, disabled, id = "bloodGroup", label = "Blood group", allowAny, className, labelClassName, triggerClassName }: Props) {
  return (
    <div className={cn("grid gap-2", className)}>
      <Label htmlFor={id} className={labelClassName}>
        {label}
      </Label>
      <Select value={value || (allowAny ? "all" : "")} onValueChange={(v) => onChange(v === "all" ? "" : v)} disabled={disabled}>
        <SelectTrigger id={id} className={cn("w-full", triggerClassName)}>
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
