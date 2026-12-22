import { addDays, differenceInCalendarDays, parseISO } from "date-fns";
import { DONATION_GAP_DAYS } from "./constants";

export interface Eligibility {
  eligible: boolean;
  daysLeft: number;
  // 0..1, how much of the 90 day rest is behind the donor
  progress: number;
  next: Date | null;
}

// the server sends nextEligibleAt too, but the day count is worked out here so it matches the viewer's calendar
export function eligibility(lastDonatedAt?: string | null, nextEligibleAt?: string | null, today = new Date()): Eligibility {
  if (!lastDonatedAt) return { eligible: true, daysLeft: 0, progress: 1, next: null };
  const last = parseISO(lastDonatedAt);
  const next = nextEligibleAt ? parseISO(nextEligibleAt) : addDays(last, DONATION_GAP_DAYS);
  const daysLeft = Math.max(0, differenceInCalendarDays(next, today));
  const progress = Math.min(1, Math.max(0, 1 - daysLeft / DONATION_GAP_DAYS));
  return { eligible: daysLeft === 0, daysLeft, progress, next };
}
