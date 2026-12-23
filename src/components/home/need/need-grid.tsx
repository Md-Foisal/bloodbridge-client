import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { formatCount } from "@/lib/band";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import CompatCard from "./compat-card";
import type { NeedCard } from "./use-need-data";

interface Props {
  cards?: NeedCard[];
  loading?: boolean;
}

const CHIP: Record<NeedCard["level"], string> = {
  // red ink only where blood is short: red means blood is needed. the one red fill on a card is its button
  short: "border-primary/40 bg-primary/10 text-primary dark:bg-transparent",
  tight: "border-warn/45 text-warn",
  covered: "text-muted-foreground",
};

// the level is also a very soft wash over the whole card; a covered card stays plain
const TINT: Record<NeedCard["level"], string> = {
  short: "border-primary/25 bg-[color-mix(in_srgb,var(--primary)_5%,var(--card))]",
  tight: "border-warn/30 bg-[color-mix(in_srgb,var(--warn)_6%,var(--card))]",
  covered: "",
};

const TREND = { up: ArrowUpRight, down: ArrowDownRight, flat: Minus };

const grid = "grid auto-rows-fr grid-cols-2 gap-3 md:grid-cols-4";
// 12px of padding wherever a card can be under 170px wide (phones, and four across from md), 16px elsewhere
const card = "@container flex h-full flex-col rounded-xl border bg-card p-3 sm:p-4 md:p-3 lg:p-4";
const stat = "inline-flex items-baseline gap-1";
const num = "text-base leading-6 font-bold tabular-nums";
const unit = "text-xs text-muted-foreground";
const SLOTS = [0, 1, 2, 3, 4, 5, 6, 7];

// eight cards of one size, one per blood group: the level as a word in a pill and a soft wash, "8 Open" and
// "17 Ready" over one thin bar that splits need against ready, a small arrow against yesterday, and one full-width
// action on the bottom edge. the level never leans on colour alone
export default function NeedGrid({ cards, loading }: Props) {
  if (loading) {
    return (
      <div className={grid} role="status" aria-busy="true" aria-label="Loading blood need">
        {SLOTS.map((i) => (
          <div key={i} className={card}>
            <div className="flex items-center justify-between">
              <Skeleton className="h-7 w-11" />
              <Skeleton className="h-6 w-14 rounded-full" />
            </div>
            <Skeleton className="mt-4 h-4 w-28 max-w-full" />
            <Skeleton className="mt-2.5 h-1 w-full rounded-full" />
            <Skeleton className="mt-4 h-9 w-full rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  // no ready counts from the server: no cards at all, never a level made up from something else
  if (!cards?.length) {
    return (
      <div className="flex h-full min-h-[21rem] flex-col justify-center rounded-xl border border-dashed bg-card px-6 py-10 text-center">
        <p className="heading-card">The need by group is not loading right now</p>
        <p className="mx-auto mt-2 max-w-md text-muted-foreground">
          Please try again in a little while. The full list of{" "}
          <Link href="/donation-requests" className="font-medium text-foreground underline underline-offset-4">
            open requests
          </Link>{" "}
          is still there.
        </p>
      </div>
    );
  }

  return (
    <ul className={grid}>
      {cards.map((g) => {
        const Arrow = g.trend && TREND[g.trend.direction];
        const cls = cn(
          card,
          TINT[g.level],
          "transition-colors duration-150 hover:border-foreground/55 data-[state=open]:border-foreground/55",
        );

        // the arrow needs 140px of room inside the card (two two-digit numbers still fit); on a smaller one the two numbers keep the line to themselves
        const trend = g.trend && Arrow && (
          <>
            <span
              data-need-trend={g.trend.direction}
              title={g.trend.text}
              // grey by default; red only when a short group got busier
              className={cn("hidden self-center @[140px]:inline-flex", g.trend.alert ? "text-primary" : "text-muted-foreground")}
            >
              <Arrow aria-hidden className="size-3.5" strokeWidth={2.25} />
            </span>
            <span className="sr-only">, {g.trend.text}</span>
          </>
        );

        const summary = (
          <>
            <span className="flex items-center justify-between gap-2">
              <span className="text-[1.75rem] leading-none font-bold tracking-tight">
                <span className="sr-only">Blood group </span>
                {g.label}
              </span>
              <span className={cn("inline-flex h-6 items-center rounded-full border px-2 text-xs font-semibold", CHIP[g.level])}>
                <span className="sr-only">, </span>
                {g.levelLabel}
              </span>
            </span>
            {/* every card reads the same way, "0 Open" included, so all eight stay one line and one height */}
            <span data-need-stats className="mt-3.5 flex flex-wrap items-baseline gap-x-2.5 whitespace-nowrap">
              <span data-need-stat className={stat}>
                <span className="sr-only">, </span>
                <span className={num}>{formatCount(g.open)}</span>
                <span className={unit}>Open</span>
                {trend}
              </span>
              <span data-need-stat className={stat}>
                <span className="sr-only">, </span>
                <span className={num}>{formatCount(g.ready)}</span>
                <span className={unit}>Ready</span>
              </span>
            </span>
            {/* the same two numbers as one line: the red part is the need, the green part the donors ready */}
            <span aria-hidden data-need-bar className="mt-2 flex h-1 gap-0.5">
              {g.open > 0 && <span className="min-w-1 rounded-full bg-primary" style={{ flex: `${g.open} 1 0%` }} />}
              {g.ready > 0 && <span className="min-w-1 rounded-full bg-success/45" style={{ flex: `${g.ready} 1 0%` }} />}
              {g.open + g.ready === 0 && <span className="flex-1 rounded-full bg-border" />}
            </span>
          </>
        );

        const action = g.action && (
          <span className="mt-auto block pt-3.5">
            {g.action.kind === "help" ? (
              // solid red only on a short group, so red means "blood is needed here right now";
              // a tight group gets the same button in ink. its full name carries the group
              <Button
                asChild
                size="sm"
                variant={g.level === "short" ? "default" : "outline"}
                className={cn(
                  "h-9 w-full px-2",
                  g.level !== "short" && "border-foreground/70 bg-transparent text-foreground hover:bg-foreground/5 dark:bg-transparent dark:hover:bg-foreground/10",
                )}
              >
                <Link href={g.action.href} aria-label={g.action.label}>
                  I can help
                </Link>
              </Button>
            ) : (
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-9 w-full border-border px-2 font-medium text-muted-foreground hover:border-foreground/55 hover:bg-transparent hover:text-foreground"
              >
                <Link href={g.action.href}>
                  {g.action.label}
                  <span className="sr-only"> for {g.label}</span>
                </Link>
              </Button>
            )}
          </span>
        );

        return (
          <li key={g.bloodGroup} data-need-level={g.level}>
            {g.receiveFrom?.length ? (
              <CompatCard card={g} className={cls} summary={summary}>
                {action}
              </CompatCard>
            ) : (
              <div data-need-card className={cls}>
                <div className="flex flex-col">{summary}</div>
                {action}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
