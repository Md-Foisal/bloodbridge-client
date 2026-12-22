import { ArrowRight, Check } from "lucide-react";
import Panel from "@/components/shared/panel";
import type { ProfileStrength } from "@/lib/profile-strength";
import { cn } from "@/lib/utils";

// how complete the profile is, with the next missing step as a link
export default function StrengthMeter({ strength, className }: { strength: ProfileStrength; className?: string }) {
  const { percent, steps, next } = strength;
  return (
    <Panel
      title="Profile strength"
      titleId="strength-title"
      className={className}
      action={<p className="text-[1.375rem] leading-none font-semibold tracking-tight tabular-nums">{percent}%</p>}
    >
      <div
        role="progressbar"
        aria-labelledby="strength-title"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="flex gap-1"
      >
        {steps.map((s) => (
          <span key={s.id} className={cn("h-1.5 flex-1 rounded-full", s.done ? "bg-foreground" : "bg-muted")} />
        ))}
      </div>
      <ul className="mt-5 space-y-2.5">
        {steps.map((s) => (
          <li key={s.id} className="flex items-center gap-2.5 text-[0.9375rem]">
            <span
              aria-hidden
              className={cn(
                "flex size-[1.125rem] shrink-0 items-center justify-center rounded-full border",
                s.done ? "border-foreground bg-foreground text-background" : "border-input",
              )}
            >
              {s.done && <Check className="size-3" strokeWidth={3} />}
            </span>
            <span className={s.done ? "text-muted-foreground" : "font-medium"}>{s.label}</span>
            <span className="sr-only">{s.done ? "(done)" : "(to do)"}</span>
          </li>
        ))}
      </ul>
      <p className="mt-5 border-t pt-4 text-sm">
        {next ? (
          <a href={next.href} className="inline-flex items-center gap-1.5 font-semibold underline-offset-4 hover:underline">
            Next: {next.label.toLowerCase()} <ArrowRight className="size-3.5" aria-hidden />
          </a>
        ) : (
          <span className="text-muted-foreground">Everything a requester needs to find you is filled in.</span>
        )}
      </p>
    </Panel>
  );
}
