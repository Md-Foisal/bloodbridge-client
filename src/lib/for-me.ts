import { formatDate } from "./format";
import type { DonationRequest, ForMeMeta } from "./types";

// bags still to fill on an open request
export const bagsLeft = (r: Pick<DonationRequest, "unitsNeeded" | "confirmedCount" | "status">) =>
  Math.max(1, (r.unitsNeeded ?? 1) - (r.status === "pending" ? 0 : (r.confirmedCount ?? 1)));

export const bagsLabel = (n: number) => (n === 1 ? "1 bag needed" : `${n} bags needed`);

// one line when the donor can't take a request right now, null when they can
export function forMeNote(meta?: ForMeMeta) {
  switch (meta?.reason) {
    case "unavailable":
      return "You're set as not available, so no requests are shown. You can change that in your profile.";
    case "not_eligible":
      return meta.nextEligibleAt ? `You can give again from ${formatDate(meta.nextEligibleAt)}. Requests will show here then.` : "You can't give blood again just yet.";
    case "no_group":
      return "Add your blood group in your profile to see requests you can help.";
    default:
      return null;
  }
}
