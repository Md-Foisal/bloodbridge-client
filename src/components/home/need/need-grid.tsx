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
  // red ink only where blood is short: red means blood is needed
  short: "border-primary/40 text-primary",
  tight: "border-warn/45 text-warn",
  covered: "text-muted-foreground",
};

const TREND = { up: ArrowUpRight, down: ArrowDownRight, flat: Minus };

const grid = "grid auto-rows-fr grid-cols-2 gap-3 sm:grid-cols-4";
const card = "relative flex h-full min-h-[10.25rem] flex-col rounded-xl border bg-card p-3.5 sm:p-4";
const SLOTS = [0, 1, 2, 3, 4, 5, 6, 7];

// eight cards of one size, one per blood group: the level as a word in a chip, "8 open · 17 ready", a small arrow
// against yesterday, and one way to act. the level never leans on colour alone
export default function NeedGrid({ cards, loading }: Props) {
  if (loading) {
    return (
      <div className={grid} role="status" aria-busy="true" aria-label="Loading blood need">
        {SLOTS.map((i) => (
          <div key={i} className={card}>
            <div className="flex items-center justify-between">
              <Skeleton className="h-7 w-11" />
              <Skeleton className="h-5 w-14 rounded-full" />
            </div>
            <Skeleton className="mt-4 h-3.5 w-28 max-w-full" />
            <Skeleton className="mt-auto h-8 w-32 max-w-full rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  // no ready counts from the server: no cards at all, never a level made up from something else
  if (!cards?.length) {
    return (
      <div className="flex h-full min-h-[22.25rem] flex-col justify-center rounded-xl border border-dashed bg-card px-6 py-10 text-center">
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
        const short = g.level === "short";
        const Arrow = g.trend && TREND[g.trend.direction];
        const cls = cn(
          card,
          "transition-colors duration-150 hover:border-foreground/55 data-[state=open]:border-foreground/55",
          // the thin red edge of a short group, inside the card so the corners stay round
          short && "before:absolute before:inset-y-4 before:left-0 before:w-[3px] before:rounded-r-full before:bg-primary",
        );

        // every card reads the same way, "0 open · 4 ready" included, so all eight stay one line and one height
        const parts = [`${formatCount(g.open)} open`, `${formatCount(g.ready)} ready`];
        const trend = g.trend && Arrow && (
          <span
            data-need-trend={g.trend.direction}
            title={g.trend.text}
            className={cn(
              "ml-1.5 inline-flex align-[-0.125em]",
              // grey by default; red only when a short group got busier
              g.trend.alert ? "text-primary" : "text-muted-foreground",
            )}
          >
            <Arrow aria-hidden className="size-4" strokeWidth={2.25} />
            <span className="sr-only">, {g.trend.text}</span>
          </span>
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
            <span className="mt-3.5 block min-h-[2.625rem] text-[0.9375rem] leading-snug">
              <span className="sr-only">, </span>
              {/* the line breaks only at its dot, and the arrow stays with the last part */}
              {parts.map((part, i) => (
                <span key={part} className={cn(i === parts.length - 1 && "whitespace-nowrap")}>
                  <span className="whitespace-nowrap">
                    {part}
                    {i < parts.length - 1 && " ·"}
                  </span>
                  {i < parts.length - 1 ? " " : trend}
                </span>
              ))}
            </span>
          </>
        );

        const action = g.action && (
          <span className="mt-auto flex min-h-11 items-end pt-3">
            {g.action.kind === "help" ? (
              <Button asChild variant="outline" size="sm" className="w-full px-2 sm:w-auto sm:px-3.5">
                <Link href={g.action.href}>{g.action.label}</Link>
              </Button>
            ) : (
              <Link
                href={g.action.href}
                className="-mx-1 inline-flex h-8 items-center rounded-md px-1 text-[0.8125rem] font-medium text-muted-foreground underline decoration-border underline-offset-4 outline-none transition-colors hover:text-foreground hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                {g.action.label}
                <span className="sr-only"> for {g.label}</span>
              </Link>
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
