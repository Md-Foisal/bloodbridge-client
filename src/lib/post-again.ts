import type { DonationRequest } from "./types";

export const postAgainHref = (id: string) => `/dashboard/create-donation-request?from=${encodeURIComponent(id)}`;

// a new request from an old one: same recipient, place, group, bags and message.
// date and time are left empty so they are always picked again
export function postAgainPrefill(r: DonationRequest): DonationRequest {
  return {
    ...r,
    donationDate: "",
    donationTime: "",
    status: "pending",
    urgency: r.urgency ?? "normal",
    unitsNeeded: r.unitsNeeded ?? 1,
    confirmedCount: 0,
  };
}
