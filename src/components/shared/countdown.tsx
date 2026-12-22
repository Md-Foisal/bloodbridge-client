"use client";

import { Timer } from "lucide-react";
import { useNow } from "@/hooks/use-now";
import { countdownLabel } from "@/lib/countdown";
import { cn } from "@/lib/utils";

// live time left until the donation, in the viewer's local time
export default function Countdown({ date, time, className }: { date: string; time?: string | null; className?: string }) {
  const now = useNow();
  const label = now === null ? null : countdownLabel(date, time, now);
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-sm tabular-nums", label?.passed ? "text-muted-foreground" : "font-medium", className)}>
      <Timer className="size-3.5 shrink-0" aria-hidden />
      {/* keeps the line height while the browser works out the time */}
      <span aria-live="off">{label ? label.text : "\u00a0"}</span>
    </span>
  );
}
