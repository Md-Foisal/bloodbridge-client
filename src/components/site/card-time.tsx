"use client";

import { Clock } from "lucide-react";
import { differenceInCalendarDays, format } from "date-fns";
import { useNow } from "@/hooks/use-now";
import { donationMoment } from "@/lib/countdown";
import { formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const DAY = 24 * 60 * 60 * 1000;

// "Today, 6:30 PM" and "Tomorrow, 4:00 PM" when it is close, "in 5 days" when it is not.
// a time that has passed is not shown on an open card
export function cardTimeLabel(date: string, time: string | null | undefined, now: number) {
  const at = donationMoment(date, time);
  if (!at || at.getTime() <= now) return null;
  const days = differenceInCalendarDays(at, now);
  const clock = formatTime(format(at, "HH:mm"));
  if (days === 0) return { text: `Today, ${clock}`, soon: true };
  if (days === 1) return { text: `Tomorrow, ${clock}`, soon: at.getTime() - now < DAY };
  return { text: `in ${days} days`, soon: false };
}

export default function CardTime({ date, time, className }: { date: string; time?: string | null; className?: string }) {
  const now = useNow();
  const label = now === null ? null : cardTimeLabel(date, time, now);
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-sm whitespace-nowrap tabular-nums", label?.soon ? "font-medium text-foreground" : "text-muted-foreground", className)}>
      {label && <Clock className="size-3.5 shrink-0" aria-hidden />}
      {/* keeps the line height while the browser works out the time */}
      <span aria-live="off">{label ? label.text : "\u00a0"}</span>
    </span>
  );
}
