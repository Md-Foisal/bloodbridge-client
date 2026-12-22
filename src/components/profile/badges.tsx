import { Award, CalendarCheck2, Droplet, Droplets, Lock, Siren, Timer, type LucideIcon } from "lucide-react";
import Panel from "@/components/shared/panel";
import type { Badge, BadgeId } from "@/lib/badges";
import { cn } from "@/lib/utils";

const icons: Record<BadgeId, LucideIcon> = {
  first: Droplet,
  three: Droplets,
  five: Award,
  critical: Siren,
  quick: Timer,
  regular: CalendarCheck2,
};

// earned badges are inked in, locked ones stay as an outline with how to get them
export default function Badges({ badges, className }: { badges: Badge[]; className?: string }) {
  const earned = badges.filter((b) => b.earned).length;
  return (
    <Panel
      title="Badges"
      titleId="badges-title"
      className={className}
      action={
        <p className="text-sm text-muted-foreground tabular-nums">
          <span className="font-semibold text-foreground">{earned}</span> of {badges.length} earned
        </p>
      }
    >
      <ul className="grid gap-x-5 gap-y-4 @md:grid-cols-2">
        {badges.map((b) => {
          const Icon = icons[b.id] ?? Award;
          return (
            <li key={b.id} className="flex items-start gap-3">
              <span
                aria-hidden
                className={cn(
                  "relative flex size-10 shrink-0 items-center justify-center rounded-full",
                  b.earned ? "bg-foreground text-background" : "border border-dashed border-input text-muted-foreground",
                )}
              >
                <Icon className="size-[1.125rem]" strokeWidth={1.75} />
                {!b.earned && (
                  <span className="absolute -right-1 -bottom-1 flex size-[1.125rem] items-center justify-center rounded-full border bg-card">
                    <Lock className="size-2.5" />
                  </span>
                )}
              </span>
              <div className="min-w-0">
                <p className={cn("text-[0.9375rem] leading-snug font-semibold", !b.earned && "text-muted-foreground")}>
                  {b.title}
                  <span className="sr-only">{b.earned ? " (earned)" : " (locked)"}</span>
                </p>
                <p className="mt-0.5 text-sm leading-snug text-muted-foreground">{b.earned ? b.text : b.hint}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
