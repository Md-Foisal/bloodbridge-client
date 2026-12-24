import { formatDate } from "./format";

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
}

export const shareUrl = (siteUrl: string, id: string) => `${siteUrl.replace(/\/$/, "")}/r/${id}`;

const group = (g: string) => g.replace("-", "−");

// "B− blood needed at Dhaka Medical College, Dhaka on 26 Dec 2026. Can you help?"
export function shareText(c: Pick<RequestCard, "bloodGroup" | "hospitalName" | "recipientDistrict" | "donationDate">) {
  return `${group(c.bloodGroup)} blood needed at ${c.hospitalName}, ${c.recipientDistrict} on ${formatDate(c.donationDate)}. Can you help?`;
}

// the line under the hospital on the card and the share page
export function cardState(c: Pick<RequestCard, "status" | "datePassed">) {
  if (c.status === "done") return "A donor gave blood. Thank you.";
  if (c.status === "inprogress") return "A donor is on the way.";
  if (c.datePassed) return "The date has passed.";
  return "Still looking for a donor.";
}
