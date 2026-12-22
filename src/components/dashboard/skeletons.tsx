import TableSkeleton from "@/components/shared/table-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// phones: the shape of the row cards (title, badge, menu, chip, one line)
export function CardRowsSkeleton({ rows = 5, avatar = false, className }: { rows?: number; avatar?: boolean; className?: string }) {
  return (
    <ul className={cn("md:hidden", className)} aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <li key={i} className="border-b p-4 last:border-b-0">
          <div className="flex items-start gap-3">
            {avatar && <Skeleton className="size-10 shrink-0 rounded-full" />}
            <div className="min-w-0 flex-1 space-y-2 py-1">
              <Skeleton className={cn("h-4", i % 2 ? "w-36" : "w-44", "max-w-full")} />
              {avatar && <Skeleton className="h-3 w-40 max-w-full" />}
            </div>
            <Skeleton className="h-7 w-11 shrink-0 rounded-full" />
            <Skeleton className="size-7 shrink-0 rounded-full" />
          </div>
          <Skeleton className="mt-2.5 h-6 w-24 rounded-full" />
          <Skeleton className="mt-3 h-3 w-48 max-w-full" />
        </li>
      ))}
    </ul>
  );
}

// a list page while it loads: cards on phones, the table shape from md up
export function ListSkeleton({ rows = 6, cols = 7, avatar = false, framed = false }: { rows?: number; cols?: number; avatar?: boolean; framed?: boolean }) {
  return (
    <>
      <CardRowsSkeleton rows={Math.min(rows, 5)} avatar={avatar} className={framed ? "overflow-hidden rounded-xl border bg-card" : undefined} />
      <div className="hidden md:block">
        <TableSkeleton rows={rows} cols={cols} className={framed ? undefined : "rounded-none border-0"} />
      </div>
    </>
  );
}

const bars = [45, 70, 70, 28, 70, 28, 70, 45, 92, 28, 45, 45, 28, 70];

// the bar chart's place: the same height, bars standing on the axis
export function BarsSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-end gap-[3%] border-b pb-px pl-8", className)} aria-busy="true" aria-label="Loading the chart">
      {bars.map((h, i) => (
        <Skeleton key={i} className="flex-1 rounded-t-sm rounded-b-none" style={{ height: `${h}%` }} />
      ))}
    </div>
  );
}

// the status ring's place
export function RingSkeleton() {
  return <div aria-hidden className="mx-auto size-44 animate-pulse rounded-full border-[1.75rem] border-foreground/10" />;
}

// a number that is still on its way, as tall as the number itself. a span, so it can sit inside a line of text
export function NumberSkeleton({ className }: { className?: string }) {
  return <span data-slot="skeleton" aria-label="Loading" className={cn("inline-block h-[1em] w-[2.5ch] animate-pulse rounded-md bg-foreground/10 align-[-0.1em]", className)} />;
}
