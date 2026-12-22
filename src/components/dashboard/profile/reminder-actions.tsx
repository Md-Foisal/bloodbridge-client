"use client";

import { CalendarPlus, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadIcs, googleCalendarUrl } from "@/lib/calendar";
import { eligibility } from "@/lib/eligibility";
import type { Me } from "@/lib/types";
import { cn } from "@/lib/utils";

// only while the 90 day rest is still running
export default function ReminderActions({ me, className }: { me: Me; className?: string }) {
  const e = eligibility(me.lastDonatedAt, me.nextEligibleAt);
  if (e.eligible || !me.nextEligibleAt) return null;
  const date = me.nextEligibleAt;
  return (
    <div className={cn("flex flex-wrap items-center gap-x-1 gap-y-2", className)} role="group" aria-label="Add a reminder for that day">
      <Button asChild variant="outline" size="sm">
        <a href={googleCalendarUrl(date)} target="_blank" rel="noopener noreferrer" aria-label="Add to Google Calendar">
          <CalendarPlus /> Add reminder
        </a>
      </Button>
      <Button variant="ghost" size="sm" onClick={() => downloadIcs(date)} aria-label="Download .ics file">
        <Download /> .ics file
      </Button>
    </div>
  );
}
