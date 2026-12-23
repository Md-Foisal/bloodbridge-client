import { cn } from "@/lib/utils";
import type { HeaderChip } from "@/lib/header-chips";

interface Props {
  title: string;
  description?: string;
  // live counts under the title that also filter the list (replace the description)
  chips?: HeaderChip[] | null;
  onChip?: (value: string) => void;
  chipsLabel?: string;
  // small label above the title
  eyebrow?: string;
  // the page's main action, on the right
  action?: React.ReactNode;
}

// the top of every dashboard page: title, a line of live counts (or one line of text), the main action on the right
export default function PageHeader({ title, description, chips, onChip, chipsLabel = "Filter", eyebrow, action }: Props) {
  const showChips = chips !== undefined;
  return (
    <header className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-2 text-[0.75rem]">{eyebrow}</p>}
        <h1 className="heading-section">{title}</h1>
        {showChips ? (
          <div role="group" aria-label={chipsLabel} className="mt-3 flex min-h-8 flex-wrap gap-1.5">
            {chips === null
              ? [0, 1, 2].map((i) => <span key={i} aria-hidden className="h-8 w-20 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />)
              : chips.map((c) => (
                  <button
                    key={c.value || "all"}
                    type="button"
                    aria-pressed={c.pressed}
                    onClick={() => onChip?.(c.value)}
                    className={cn(
                      "h-8 rounded-full border px-3 text-sm tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                      c.pressed ? "border-foreground bg-foreground font-semibold text-background" : "bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                    )}
                  >
                    {c.text}
                  </button>
                ))}
          </div>
        ) : (
          description && <p className="mt-2 max-w-2xl leading-normal text-muted-foreground">{description}</p>
        )}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </header>
  );
}
