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
    <div className={cn("flex flex-wrap gap-2", className)}>
      <Button asChild variant="outline" size="sm">
        <a href={googleCalendarUrl(date)} target="_blank" rel="noopener noreferrer">
          <CalendarPlus /> Add to Google Calendar
        </a>
      </Button>
      <Button variant="outline" size="sm" onClick={() => downloadIcs(date)}>
        <Download /> Download .ics
      </Button>
    </div>
  );
}
