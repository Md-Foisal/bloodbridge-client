import { BLOOD_GROUPS, type BloodGroup } from "./constants";

// ?bloodGroup= from a link (home need cards, the quiz). only the 8 real groups count; anything else means none.
// an unencoded "+" reaches the page as a space ("A " for "A+"), so that one is read back as "+"
export function bloodGroupParam(value: string | string[] | undefined): BloodGroup | "" {
  if (typeof value !== "string") return "";
  const group = value.endsWith(" ") ? `${value.slice(0, -1)}+` : value;
  return (BLOOD_GROUPS as readonly string[]).includes(group) ? (group as BloodGroup) : "";
}
