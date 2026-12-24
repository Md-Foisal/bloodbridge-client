import { formatDate } from "./format";
import { moreNeeded } from "./request-donors";

// the public part of a request: what a share card and the share text may show. never names or contacts
export interface RequestCard {
  id: string;
  bloodGroup: string;
  hospitalName: string;
  recipientDistrict: string;
  recipientUpazila?: string;
  donationDate: string;
  donationTime?: string;
  urgency?: "critical" | "urgent" | "normal";
  status: string;
  datePassed?: boolean;
  // bags (donors) needed and how many have confirmed
  unitsNeeded?: number;
  confirmedCount?: number;
}

export const shareUrl = (siteUrl: string, id: string) => `${siteUrl.replace(/\/$/, "")}/r/${id}`;

const group = (g: string) => g.replace("-", "−");

// "B− blood needed at Dhaka Medical College, Dhaka on 26 Dec 2026. Can you help?"
export function shareText(c: Pick<RequestCard, "bloodGroup" | "hospitalName" | "recipientDistrict" | "donationDate">) {
  return `${group(c.bloodGroup)} blood needed at ${c.hospitalName}, ${c.recipientDistrict} on ${formatDate(c.donationDate)}. Can you help?`;
}

// the line under the hospital on the card and the share page
export function cardState(c: Pick<RequestCard, "status" | "datePassed" | "unitsNeeded" | "confirmedCount">) {
  if (c.status === "done") return "A donor gave blood. Thank you.";
  if (c.status === "inprogress" && cardOpen(c)) return `${c.confirmedCount} of ${c.unitsNeeded} donors confirmed. ${moreNeeded(c)}.`;
  if (c.status === "inprogress") return "A donor is on the way.";
  if (c.datePassed) return "The date has passed.";
  return "Still looking for a donor.";
}

// still taking donors: pending, or in progress with bags left to fill, and the date still ahead
export function cardOpen(c: Pick<RequestCard, "status" | "datePassed" | "unitsNeeded" | "confirmedCount">) {
  if (c.datePassed) return false;
  if (c.status === "pending") return true;
  return c.status === "inprogress" && (c.confirmedCount ?? 1) < (c.unitsNeeded ?? 1);
}
