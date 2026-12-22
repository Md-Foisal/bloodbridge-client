import { cn } from "@/lib/utils";

interface Props extends Omit<React.ComponentProps<"button">, "type"> {
  // the chosen one is filled with ink, and says so to a screen reader
  on?: boolean;
}

// a small toggle for filters and quick picks. a real button, so Tab, Enter and Space work
export default function Chip({ on = false, className, children, ...props }: Props) {
  return (
    <button
      type="button"
      aria-pressed={on}
      className={cn(
        "inline-flex h-9 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition-colors duration-150 outline-none",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
        on ? "border-foreground bg-foreground text-background" : "border-input bg-card text-foreground hover:bg-muted dark:bg-input/15 dark:hover:bg-input/25",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
