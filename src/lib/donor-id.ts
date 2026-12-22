import { format, parseISO } from "date-fns";
import type { Me } from "./types";

// "BB-3F9A1C", short and stable, made from the account id
export function donorId(me: Pick<Me, "id">) {
  return `BB-${me.id.slice(-6).toUpperCase()}`;
}

// "Member since Mar 2026"
export function memberSince(createdAt?: string | null) {
  if (!createdAt) return null;
  try {
    return format(parseISO(createdAt), "MMM yyyy");
  } catch {
    return null;
  }
}

// where the card's qr code points: a donor search for the same group in the same district
export function donorLink(me: Pick<Me, "bloodGroup" | "districtId">, origin: string) {
  const q = new URLSearchParams();
  if (me.bloodGroup) q.set("bloodGroup", me.bloodGroup);
  if (me.districtId) q.set("districtId", me.districtId);
  const s = q.toString();
  return `${origin.replace(/\/$/, "")}/search${s ? `?${s}` : ""}`;
}
