import { BLOOD_GROUPS, type BloodGroup } from "./constants";

// red cell compatibility, the general rule only. the blood bank cross-matches every unit
const GIVES_TO: Record<BloodGroup, BloodGroup[]> = {
  "O-": [...BLOOD_GROUPS],
  "O+": ["O+", "A+", "B+", "AB+"],
  "A-": ["A-", "A+", "AB-", "AB+"],
  "A+": ["A+", "AB+"],
  "B-": ["B-", "B+", "AB-", "AB+"],
  "B+": ["B+", "AB+"],
  "AB-": ["AB-", "AB+"],
  "AB+": ["AB+"],
};

export function canGiveTo(group: BloodGroup): BloodGroup[] {
  return GIVES_TO[group] ?? [];
}

export function canReceiveFrom(group: BloodGroup): BloodGroup[] {
  return BLOOD_GROUPS.filter((g) => GIVES_TO[g].includes(group));
}

export const COMPATIBILITY_NOTE = "General guide for red cells. The blood bank decides.";
