import { differenceInCalendarDays, format, isValid } from "date-fns";
import { formatTime } from "./format";

// date "2026-12-25" and time "14:30" as entered, read in the viewer's own time zone
export function donationMoment(date: string, time?: string | null) {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = (time || "00:00").split(":").map(Number);
  const at = new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0);
  return isValid(at) ? at : null;
}

// "in 45m", "in 5h 20m", "Tomorrow 10:30 AM", "in 3 days", "Time passed"
export function countdownLabel(date: string, time: string | null | undefined, now: number) {
  const at = donationMoment(date, time);
  if (!at) return null;
  const ms = at.getTime() - now;
  if (ms <= 0) return { text: "Time passed", soon: false, passed: true };
  const mins = Math.floor(ms / 60_000);
  const days = differenceInCalendarDays(at, now);
  if (mins < 60) return { text: `in ${Math.max(1, mins)}m`, soon: true, passed: false };
  if (days === 0 || mins < 12 * 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return { text: m ? `in ${h}h ${m}m` : `in ${h}h`, soon: true, passed: false };
  }
  if (days === 1) return { text: `Tomorrow ${formatTime(format(at, "HH:mm"))}`, soon: false, passed: false };
  return { text: `in ${days} days`, soon: false, passed: false };
}
