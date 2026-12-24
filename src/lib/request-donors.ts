import type { DonationRequest, RequestDonor, WithdrawReason } from "./types";

export const WITHDRAW_REASONS: { value: WithdrawReason; label: string }[] = [
  { value: "schedule", label: "My plans changed" },
  { value: "not_well", label: "I'm not feeling well" },
  { value: "cant_travel", label: "I can't get to the hospital" },
  { value: "other", label: "Something else" },
];

export const withdrawLabel = (reason: WithdrawReason) => WITHDRAW_REASONS.find((r) => r.value === reason)?.label ?? "Something else";

// everyone who confirmed. older requests only carry the single donor
export function donorList(r: Pick<DonationRequest, "donors" | "donor">): RequestDonor[] {
  if (r.donors?.length) return r.donors;
  return r.donor ? [{ ...r.donor, at: "" }] : [];
}

export function isDonorOf(r: Pick<DonationRequest, "donors" | "donor">, userId: string) {
  return donorList(r).some((d) => d.id === userId);
}

// "One more donor is needed" or "2 more donors are needed"
export function moreNeeded(r: { unitsNeeded?: number; confirmedCount?: number }) {
  const left = Math.max(1, (r.unitsNeeded ?? 1) - (r.confirmedCount ?? 0));
  return left === 1 ? "One more donor is needed" : `${left} more donors are needed`;
}

// open for one more donor: pending, or in progress with bags still to fill, and the date still ahead
export function hasRoom(r: Pick<DonationRequest, "status" | "unitsNeeded" | "confirmedCount" | "datePassed" | "donors" | "donor">) {
  if (r.datePassed) return false;
  if (r.status === "pending") return true;
  const units = r.unitsNeeded ?? 1;
  const got = r.confirmedCount ?? donorList(r).length;
  return r.status === "inprogress" && got < units;
}

// "2 of 3 donors confirmed"; nothing for a one-donor request, which looks as it always did
export function unitsLine(r: Pick<DonationRequest, "unitsNeeded" | "confirmedCount">) {
  const units = r.unitsNeeded ?? 1;
  if (units <= 1) return null;
  const got = Math.min(r.confirmedCount ?? 0, units);
  return `${got} of ${units} donors confirmed`;
}

// the side panel's heading once the request is no longer looking for this visitor
export function statusHeading(r: Pick<DonationRequest, "status" | "confirmedCount">) {
  if (r.status === "done") return "This request was completed";
  if (r.status === "canceled") return "This request was canceled";
  if (r.status === "inprogress") return (r.confirmedCount ?? 1) > 1 ? "Donors are on the way" : "A donor is on the way";
  return "Can you give?";
}

// a google maps search for the hospital, in a new tab. no key and no tracking parameters
export function mapsUrl(r: Pick<DonationRequest, "hospitalName" | "recipientUpazila" | "recipientDistrict">) {
  const q = [r.hospitalName, r.recipientUpazila, r.recipientDistrict, "Bangladesh"].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}
