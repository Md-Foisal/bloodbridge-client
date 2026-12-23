import { differenceInHours, differenceInCalendarDays, parseISO } from "date-fns";
import { DONATION_GAP_DAYS } from "./constants";
import type { MyDonation } from "./types";

export type BadgeId = "first" | "three" | "five" | "critical" | "quick" | "regular";

export interface Badge {
  id: BadgeId;
  title: string;
  // what it means once earned
  text: string;
  // how to get it while locked
  hint: string;
  earned: boolean;
}

// a donation counts once the requester marks it done
const done = (list: MyDonation[]) => list.filter((d) => d.status === "done");

// two done donations at least 90 days apart = gave in two separate rest windows
function isRegular(list: MyDonation[]) {
  const dates = done(list)
    .map((d) => parseISO(d.donationDate))
    .sort((a, b) => a.getTime() - b.getTime());
  if (dates.length < 2) return false;
  return differenceInCalendarDays(dates[dates.length - 1], dates[0]) >= DONATION_GAP_DAYS;
}

function isQuick(d: MyDonation) {
  if (!d.acceptedAt || !d.requestCreatedAt) return false;
  return differenceInHours(new Date(d.acceptedAt), new Date(d.requestCreatedAt)) < 24;
}

export function computeBadges(list: MyDonation[]): Badge[] {
  const n = done(list).length;
  return [
    { id: "first", title: "First donation", text: "You gave blood through the platform.", hint: "Complete your first donation.", earned: n >= 1 },
    { id: "three", title: "3 donations", text: "Three completed donations.", hint: `${Math.max(0, 3 - n)} more to go.`, earned: n >= 3 },
    { id: "five", title: "5 donations", text: "Five completed donations.", hint: `${Math.max(0, 5 - n)} more to go.`, earned: n >= 5 },
    {
      id: "critical",
      title: "Answered a critical request",
      text: "You gave to a request marked critical.",
      hint: "Donate to a request marked critical.",
      earned: done(list).some((d) => d.urgency === "critical"),
    },
    {
      id: "quick",
      title: "Answered within a day",
      text: "You took a request within a day of it being posted.",
      hint: "Accept a request within 24 hours of it being posted.",
      earned: done(list).some(isQuick),
    },
    {
      id: "regular",
      title: "Regular donor",
      text: "You donated in two separate 90 day windows.",
      hint: `Donate again at least ${DONATION_GAP_DAYS} days after an earlier donation.`,
      earned: isRegular(list),
    },
  ];
}

// each whole blood donation can help up to 3 people (red cells, plasma, platelets)
export const LIVES_PER_DONATION = 3;
