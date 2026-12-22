import { cn } from "@/lib/utils";

// a thin ring that fills up over the 90 days of rest after a donation: the red on a quiet track, green once it is full
export default function EligibilityRing({
  progress,
  label,
  className,
  children,
}: {
  progress: number;
  label: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const done = progress >= 1;
  return (
    <div role="img" aria-label={label} className={cn("relative size-16 shrink-0", className)}>
      <svg viewBox="0 0 64 64" className="size-full -rotate-90" aria-hidden>
        <circle cx="32" cy="32" r={r} fill="none" strokeWidth="5" className="stroke-muted" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - progress)}
          className={cn("transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none", done ? "stroke-success" : "stroke-primary")}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums">{children}</div>
    </div>
  );
}
