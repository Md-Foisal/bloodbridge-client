import { Check, X } from "lucide-react";
import { requestProgress, stepTime } from "@/lib/progress";
import type { DonationRequest } from "@/lib/types";
import { cn } from "@/lib/utils";

// Posted → Donor confirmed → Donated → Thanked, in a row on wide screens and stacked on phones
export function RequestProgress({ r, className }: { r: DonationRequest; className?: string }) {
  const steps = requestProgress(r);
  return (
    <section aria-label="Request progress" className={cn("rounded-xl border bg-card px-5 py-4 sm:px-7", className)}>
      <ol className="flex flex-col gap-3 sm:flex-row sm:gap-0">
        {steps.map((s, i) => {
          const time = stepTime(s.at);
          return (
            <li key={s.key} aria-current={s.state === "current" ? "step" : undefined} className="relative flex items-start gap-3 sm:flex-1 sm:flex-col sm:gap-2">
              {/* the line to the next step */}
              {i < steps.length - 1 && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-7 left-[0.8125rem] h-[calc(100%-1rem)] w-px sm:top-[0.8125rem] sm:left-7 sm:h-px sm:w-[calc(100%-2rem)]",
                    steps[i + 1].state === "done" ? "bg-foreground/40" : "bg-border",
                  )}
                />
              )}
              <span
                aria-hidden
                className={cn(
                  "relative flex size-[1.625rem] shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                  s.state === "done" && "border-foreground bg-foreground text-background",
                  s.state === "current" && "border-foreground bg-card text-foreground",
                  s.state === "todo" && "bg-card text-muted-foreground",
                  s.state === "canceled" && "border-muted-foreground/40 bg-muted text-muted-foreground",
                )}
              >
                {s.state === "done" ? <Check className="size-3.5" /> : s.state === "canceled" ? <X className="size-3.5" /> : i + 1}
              </span>
              <span className="min-w-0 sm:pr-3">
                <span className={cn("block text-[0.9375rem] leading-snug font-medium", s.state !== "done" && s.state !== "current" && "text-muted-foreground")}>
                  {s.label}
                  <span className="sr-only">{s.state === "done" ? " (done)" : s.state === "current" ? " (next)" : s.state === "canceled" ? "" : " (not yet)"}</span>
                </span>
                {time && <span className="block text-sm text-muted-foreground tabular-nums">{time}</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
