import { SITE_NAME, SITE_URL } from "./site";

const TITLE = "You can donate blood again";
const DETAILS = `Your 90 day rest is over. Open ${SITE_NAME} to see who needs blood near you: ${SITE_URL}/donation-requests`;

// "2027-01-15" -> "20270115", and the next day (all-day events end the day after)
function days(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  const start = new Date(Date.UTC(y, m - 1, d));
  const end = new Date(start.getTime() + 86_400_000);
  const fmt = (x: Date) => x.toISOString().slice(0, 10).replace(/-/g, "");
  return { start: fmt(start), end: fmt(end) };
}

export function googleCalendarUrl(date: string) {
  const { start, end } = days(date);
  const q = new URLSearchParams({ action: "TEMPLATE", text: TITLE, dates: `${start}/${end}`, details: DETAILS });
  return `https://calendar.google.com/calendar/render?${q}`;
}

function icsText(date: string) {
  const { start, end } = days(date);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (s: string) => s.replace(/[\\,;]/g, (c) => `\\${c}`);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${SITE_NAME}//Donation reminder//EN`,
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:eligible-${start}@${SITE_NAME.toLowerCase()}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${start}`,
    `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:${esc(TITLE)}`,
    `DESCRIPTION:${esc(DETAILS)}`,
    "BEGIN:VALARM",
    "TRIGGER:PT9H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(TITLE)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadIcs(date: string) {
  const blob = new Blob([icsText(date)], { type: "text/calendar;charset=utf-8" });
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = `${SITE_NAME.toLowerCase()}-donate-again-${date}.ics`;
  a.click();
  URL.revokeObjectURL(href);
}
